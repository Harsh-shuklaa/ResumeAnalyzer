"""Static code quality analyzer (Python AST + JS/TS structural + duplication detection)."""

import ast
import hashlib
import posixpath
import re
from collections import defaultdict
from typing import Any

from app.services.project_analyzer.models import IssueItem, ProjectFile, ProjectSnapshot

MAX_FILE_LINES = 400
MAX_FUNCTION_LINES = 60
HIGH_COMPLEXITY_THRESHOLD = 12


def _is_test_file(path: str) -> bool:
    lower = path.lower()
    base = posixpath.basename(lower)
    return (
        "/test" in lower
        or lower.startswith("test")
        or ".test." in base
        or ".spec." in base
        or base.startswith("test_")
    )


def _python_complexity(node: ast.AST) -> int:
    complexity = 1
    for child in ast.walk(node):
        if isinstance(child, (ast.If, ast.For, ast.AsyncFor, ast.While, ast.With, ast.AsyncWith, ast.ExceptHandler, ast.IfExp)):
            complexity += 1
        elif isinstance(child, ast.BoolOp):
            complexity += max(1, len(child.values) - 1)
    return complexity


def _analyze_python_file(f: ProjectFile, issues: list[IssueItem]) -> dict[str, Any]:
    content = f.content or ""
    metrics = {
        "functions": 0,
        "longFunctions": 0,
        "highComplexityFunctions": 0,
        "missingDocstrings": 0,
        "bareExcepts": 0,
        "debugPrints": 0,
        "maxComplexity": 1,
    }
    try:
        tree = ast.parse(content, filename=f.path)
    except SyntaxError as exc:
        issues.append(
            IssueItem(
                title="Python Syntax Error",
                category="Code Quality",
                severity="Critical",
                file_path=f.path,
                line_number=exc.lineno or 1,
                description=f"Python AST parser failed with SyntaxError: {exc.msg}.",
                why_it_matters="Files with syntax errors cannot be imported or executed.",
                recommendation="Fix the syntax error at the indicated line.",
                confidence="High",
                detection_method="Python AST parser",
            )
        )
        return metrics

    is_test = _is_test_file(f.path)

    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            metrics["functions"] += 1
            end_line = getattr(node, "end_lineno", node.lineno) or node.lineno
            fn_lines = end_line - node.lineno + 1
            comp = _python_complexity(node)
            metrics["maxComplexity"] = max(metrics["maxComplexity"], comp)

            if fn_lines > MAX_FUNCTION_LINES:
                metrics["longFunctions"] += 1
                issues.append(
                    IssueItem(
                        title=f"Long Function: {node.name} ({fn_lines} lines)",
                        category="Code Quality",
                        severity="Medium",
                        file_path=f.path,
                        line_number=node.lineno,
                        description=f"Function `{node.name}` spans {fn_lines} lines (recommended <= {MAX_FUNCTION_LINES}).",
                        why_it_matters="Long functions mix multiple responsibilities and are harder to test and maintain.",
                        recommendation="Extract cohesive helper functions with single responsibilities.",
                        confidence="High",
                        detection_method="Python AST analysis",
                    )
                )

            if comp > HIGH_COMPLEXITY_THRESHOLD:
                metrics["highComplexityFunctions"] += 1
                issues.append(
                    IssueItem(
                        title=f"High Cyclomatic Complexity: {node.name} (complexity {comp})",
                        category="Code Quality",
                        severity="High" if comp >= 18 else "Medium",
                        file_path=f.path,
                        line_number=node.lineno,
                        description=f"Function `{node.name}` has an estimated cyclomatic complexity of {comp}.",
                        why_it_matters="High branching complexity increases bug risk and makes edge cases hard to cover.",
                        recommendation="Simplify nested conditionals with early returns or decompose into smaller functions.",
                        confidence="High",
                        detection_method="Python AST cyclomatic complexity",
                    )
                )

            if not ast.get_docstring(node) and not is_test and not node.name.startswith("_"):
                metrics["missingDocstrings"] += 1

        elif isinstance(node, ast.ExceptHandler):
            if node.type is None:
                metrics["bareExcepts"] += 1
                issues.append(
                    IssueItem(
                        title="Bare `except:` Clause",
                        category="Code Quality",
                        severity="High",
                        file_path=f.path,
                        line_number=node.lineno,
                        description="A bare `except:` catches all exceptions including SystemExit and KeyboardInterrupt.",
                        why_it_matters="Swallowing unexpected exceptions hides real bugs and makes debugging difficult.",
                        recommendation="Catch specific exception types (e.g. `except ValueError as exc:`) and log or handle them explicitly.",
                        confidence="High",
                        detection_method="Python AST analysis",
                    )
                )

        elif isinstance(node, ast.Call) and not is_test:
            if isinstance(node.func, ast.Name) and node.func.id == "print":
                metrics["debugPrints"] += 1

    return metrics


def _analyze_js_ts_file(f: ProjectFile, issues: list[IssueItem]) -> dict[str, Any]:
    content = f.content or ""
    lines = content.splitlines()
    is_test = _is_test_file(f.path)

    fn_matches = list(
        re.finditer(
            r"(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)|(?:const|let)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>",
            content,
        )
    )
    console_logs = len(re.findall(r"\bconsole\.log\s*\(", content)) if not is_test else 0
    var_decls = len(re.findall(r"^\s*var\s+", content, flags=re.MULTILINE))
    loose_eq = len(re.findall(r"[^=!<>]==[^=]", content))
    empty_catch = list(re.finditer(r"catch\s*(?:\([^)]*\))?\s*\{\s*\}", content))

    for m in empty_catch[:3]:
        line_no = content[: m.start()].count("\n") + 1
        issues.append(
            IssueItem(
                title="Empty `catch` Block Swallows Errors",
                category="Code Quality",
                severity="High",
                file_path=f.path,
                line_number=line_no,
                description="An empty `catch {}` block silently discards runtime errors.",
                why_it_matters="Silent failures make production bugs invisible and corrupt application state.",
                recommendation="Log the error, return a meaningful error response, or rethrow with context.",
                confidence="High",
                detection_method="JS/TS pattern analysis",
            )
        )

    if var_decls > 0:
        issues.append(
            IssueItem(
                title=f"Legacy `var` Declarations ({var_decls} occurrences)",
                category="Code Quality",
                severity="Low",
                file_path=f.path,
                line_number=None,
                description=f"Found {var_decls} uses of function-scoped `var` instead of `const` or `let`.",
                why_it_matters="`var` hoisting and function scoping can cause subtle variable-shadowing bugs.",
                recommendation="Replace `var` with `const` (preferred) or `let`.",
                confidence="High",
                detection_method="JS/TS pattern analysis",
            )
        )

    # Estimate long functions by brace counting
    long_fns = 0
    for m in fn_matches:
        start_idx = content.find("{", m.end())
        if start_idx == -1:
            continue
        depth = 0
        end_idx = start_idx
        for i in range(start_idx, min(len(content), start_idx + 12000)):
            if content[i] == "{":
                depth += 1
            elif content[i] == "}":
                depth -= 1
                if depth == 0:
                    end_idx = i
                    break
        fn_lines = content[start_idx:end_idx].count("\n") + 1
        if fn_lines > MAX_FUNCTION_LINES:
            long_fns += 1
            fn_name = m.group(1) or m.group(2) or "anonymous"
            line_no = content[: m.start()].count("\n") + 1
            issues.append(
                IssueItem(
                    title=f"Long Function/Component: {fn_name} ({fn_lines} lines)",
                    category="Code Quality",
                    severity="Medium",
                    file_path=f.path,
                    line_number=line_no,
                    description=f"`{fn_name}` spans ~{fn_lines} lines.",
                    why_it_matters="Large functions or React components are harder to reason about, test, and reuse.",
                    recommendation="Split into smaller focused functions or sub-components.",
                    confidence="Medium",
                    detection_method="JS/TS brace-depth analysis",
                )
            )

    return {
        "functions": len(fn_matches),
        "longFunctions": long_fns,
        "consoleLogs": console_logs,
        "varDecls": var_decls,
        "looseEquality": loose_eq,
        "emptyCatches": len(empty_catch),
        "lines": len(lines),
    }


def _detect_duplication(code_files: list[ProjectFile]) -> tuple[int, list[dict[str, Any]]]:
    """Detect duplicated 6-line normalized code blocks across files."""
    seen: dict[str, list[tuple[str, int]]] = defaultdict(list)
    window = 6

    for f in code_files:
        if not f.content or _is_test_file(f.path):
            continue
        raw_lines = f.content.splitlines()
        cleaned: list[tuple[int, str]] = []
        for idx, line in enumerate(raw_lines, start=1):
            stripped = re.sub(r"\s+", " ", line.strip())
            if not stripped or stripped.startswith(("#", "//", "/*", "*", "import ", "from ")):
                continue
            if len(stripped) < 12:
                continue
            cleaned.append((idx, stripped))

        if len(cleaned) < window:
            continue

        for i in range(len(cleaned) - window + 1):
            block = "\n".join(item[1] for item in cleaned[i : i + window])
            digest = hashlib.sha1(block.encode("utf-8")).hexdigest()
            seen[digest].append((f.path, cleaned[i][0]))

    duplicates = []
    for locs in seen.values():
        unique_files = {loc[0] for loc in locs}
        if len(locs) >= 2 and (len(unique_files) >= 2 or locs[1][1] - locs[0][1] > window):
            duplicates.append(
                {
                    "occurrences": len(locs),
                    "locations": [{"filePath": p, "lineNumber": ln} for p, ln in locs[:4]],
                }
            )

    # Deduplicate overlapping windows roughly by keeping first 10 distinct groups
    return len(duplicates), duplicates[:10]


def analyze_code_quality(snapshot: ProjectSnapshot) -> tuple[dict[str, Any], list[IssueItem]]:
    issues: list[IssueItem] = []
    py_files = [f for f in snapshot.files if f.extension == ".py" and f.content is not None]
    js_files = [
        f
        for f in snapshot.files
        if f.extension in {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"} and f.content is not None
    ]

    total_functions = 0
    long_functions = 0
    high_complexity = 0
    long_files = 0
    todo_count = 0
    error_handling_issues = 0
    debug_statements = 0

    for f in py_files + js_files:
        if f.lines > MAX_FILE_LINES and not _is_test_file(f.path):
            long_files += 1
            issues.append(
                IssueItem(
                    title=f"Oversized Source File ({f.lines} lines)",
                    category="Code Quality",
                    severity="Medium",
                    file_path=f.path,
                    line_number=1,
                    description=f"`{f.path}` has {f.lines} lines (threshold: {MAX_FILE_LINES}).",
                    why_it_matters="Large monolithic files often violate separation of concerns and slow down code reviews.",
                    recommendation="Break this module into smaller, single-purpose files.",
                    confidence="High",
                    detection_method="Line count analysis",
                )
            )
        if f.content:
            todo_count += len(re.findall(r"\b(?:TODO|FIXME|HACK)\b", f.content))

    for f in py_files:
        m = _analyze_python_file(f, issues)
        total_functions += m["functions"]
        long_functions += m["longFunctions"]
        high_complexity += m["highComplexityFunctions"]
        error_handling_issues += m["bareExcepts"]
        debug_statements += m["debugPrints"]

    for f in js_files:
        m = _analyze_js_ts_file(f, issues)
        total_functions += m["functions"]
        long_functions += m["longFunctions"]
        error_handling_issues += m["emptyCatches"]
        debug_statements += m["consoleLogs"]

    dup_count, dup_samples = _detect_duplication(py_files + js_files)
    if dup_count > 0:
        first_loc = dup_samples[0]["locations"][0]
        issues.append(
            IssueItem(
                title=f"Code Duplication Detected ({dup_count} repeated block(s))",
                category="Code Quality",
                severity="Medium" if dup_count >= 3 else "Low",
                file_path=first_loc["filePath"],
                line_number=first_loc["lineNumber"],
                description=f"Detected {dup_count} repeated multi-line code block(s) across the codebase.",
                why_it_matters="Duplicated logic increases maintenance effort and risks inconsistent bug fixes.",
                recommendation="Extract repeated logic into shared utility functions or reusable components.",
                confidence="Medium",
                detection_method="Normalized line-window hashing",
            )
        )

    # Cap issues to keep report readable while preserving all Critical/High issues
    severity_order = {"Critical": 0, "High": 1, "Medium": 2, "Low": 3}
    issues.sort(key=lambda x: severity_order.get(x.severity, 4))
    capped_issues = issues[:50]

    # Compute Code Quality Score (0 - 100)
    analyzed_count = len(py_files) + len(js_files)
    if analyzed_count == 0:
        score = None  # Not evaluated if no JS/TS/Python files
    else:
        penalty = (
            long_files * 4
            + long_functions * 3
            + high_complexity * 5
            + error_handling_issues * 7
            + min(15, dup_count * 2)
            + min(10, debug_statements // 5)
        )
        score = max(15, min(100, 96 - penalty))

    return {
        "score": score,
        "analyzedSourceFiles": analyzed_count,
        "pythonFiles": len(py_files),
        "jsTsFiles": len(js_files),
        "totalFunctions": total_functions,
        "longFunctions": long_functions,
        "highComplexityFunctions": high_complexity,
        "oversizedFiles": long_files,
        "errorHandlingIssues": error_handling_issues,
        "debugStatements": debug_statements,
        "todoComments": todo_count,
        "duplicatedBlocks": dup_count,
        "duplicationSamples": dup_samples[:5],
    }, capped_issues
