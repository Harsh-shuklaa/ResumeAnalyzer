"""Dependency manifest analyzer for npm, Python, and other ecosystems."""

import json
import posixpath
import re
from collections import Counter
from typing import Any

from app.services.project_analyzer.models import IssueItem, ProjectSnapshot

DEPRECATED_OR_HEAVY_NPM = {
    "request": "Deprecated HTTP client; prefer `axios` or native `fetch`.",
    "moment": "Large legacy date library; prefer `date-fns` or `dayjs` for smaller bundles.",
    "lodash": "Full `lodash` adds bundle weight; prefer native ES methods or `lodash-es`.",
}


def analyze_dependencies(snapshot: ProjectSnapshot) -> tuple[dict[str, Any], list[IssueItem]]:
    issues: list[IssueItem] = []
    manifests_found: list[str] = []
    npm_deps: dict[str, str] = {}
    npm_dev_deps: dict[str, str] = {}
    python_deps: list[str] = []
    unpinned_packages: list[str] = []
    duplicate_packages: list[str] = []
    unused_candidates: list[str] = []
    has_lockfile = False

    js_corpus = "\n".join(
        f.content or ""
        for f in snapshot.files
        if f.extension in {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"} and f.content
    )

    for f in snapshot.files:
        fname = posixpath.basename(f.path).lower()
        if fname in ("package-lock.json", "yarn.lock", "pnpm-lock.yaml", "poetry.lock", "uv.lock"):
            has_lockfile = True

        if fname == "package.json" and f.content:
            manifests_found.append(f.path)
            try:
                pkg = json.loads(f.content)
                deps = pkg.get("dependencies") or {}
                dev_deps = pkg.get("devDependencies") or {}
                npm_deps.update(deps)
                npm_dev_deps.update(dev_deps)

                for name, ver in {**deps, **dev_deps}.items():
                    ver_str = str(ver).strip()
                    if ver_str in ("*", "latest", ""):
                        unpinned_packages.append(f"{name} ({ver_str or 'empty'})")
                        issues.append(
                            IssueItem(
                                title=f"Unpinned Dependency Version: {name}",
                                category="Dependency Health",
                                severity="Medium",
                                file_path=f.path,
                                line_number=None,
                                description=f"Package `{name}` uses `{ver_str}` instead of a constrained semver range.",
                                why_it_matters="Unpinned versions can pull breaking or compromised releases on fresh installs.",
                                recommendation=f"Pin `{name}` to a specific semver range (e.g. `^1.2.3`) and commit a lockfile.",
                                confidence="High",
                                detection_method="package.json manifest inspection",
                            )
                        )
                    if name.lower() in DEPRECATED_OR_HEAVY_NPM:
                        issues.append(
                            IssueItem(
                                title=f"Suboptimal Package Detected: {name}",
                                category="Dependency Health",
                                severity="Low",
                                file_path=f.path,
                                line_number=None,
                                description=DEPRECATED_OR_HEAVY_NPM[name.lower()],
                                why_it_matters="Deprecated or heavy packages increase bundle size and maintenance risk.",
                                recommendation=DEPRECATED_OR_HEAVY_NPM[name.lower()],
                                confidence="High",
                                detection_method="package.json manifest inspection",
                            )
                        )

                # Check unused production dependencies via import/require scan
                if js_corpus:
                    for dep_name in deps:
                        if dep_name.startswith("@types/"):
                            continue
                        escaped = re.escape(dep_name)
                        if not re.search(rf"""['"]{escaped}(?:/[^'"]*)?['"]""", js_corpus):
                            unused_candidates.append(dep_name)
            except Exception:
                issues.append(
                    IssueItem(
                        title="Invalid JSON in package.json",
                        category="Dependency Health",
                        severity="High",
                        file_path=f.path,
                        line_number=1,
                        description=f"Failed to parse `{f.path}` as valid JSON.",
                        why_it_matters="Malformed `package.json` breaks `npm install` and CI pipelines.",
                        recommendation="Validate and fix JSON syntax in `package.json`.",
                        confidence="High",
                        detection_method="JSON parser",
                    )
                )

        elif fname == "requirements.txt" and f.content:
            manifests_found.append(f.path)
            seen_py: Counter[str] = Counter()
            for idx, raw_line in enumerate(f.content.splitlines(), start=1):
                line = raw_line.strip()
                if not line or line.startswith("#") or line.startswith("-"):
                    continue
                pkg_name = re.split(r"[=<>!~\[]", line, maxsplit=1)[0].strip().lower()
                if not pkg_name:
                    continue
                python_deps.append(pkg_name)
                seen_py[pkg_name] += 1
                if "==" not in line and ">=" not in line and "~=" not in line:
                    unpinned_packages.append(pkg_name)
            for pkg_name, count in seen_py.items():
                if count > 1:
                    duplicate_packages.append(pkg_name)
                    issues.append(
                        IssueItem(
                            title=f"Duplicate Python Dependency: {pkg_name}",
                            category="Dependency Health",
                            severity="Low",
                            file_path=f.path,
                            line_number=None,
                            description=f"`{pkg_name}` appears {count} times in `{f.path}`.",
                            why_it_matters="Duplicate entries can cause conflicting version resolution.",
                            recommendation=f"Keep a single pinned entry for `{pkg_name}`.",
                            confidence="High",
                            detection_method="requirements.txt inspection",
                        )
                    )

        elif fname in ("pyproject.toml", "go.mod", "pom.xml", "cargo.toml", "gemfile", "composer.json"):
            manifests_found.append(f.path)

    if not manifests_found:
        issues.append(
            IssueItem(
                title="Missing Dependency Manifest",
                category="Dependency Health",
                severity="Medium",
                file_path="(root)",
                line_number=None,
                description="No dependency manifest (`package.json`, `requirements.txt`, `pyproject.toml`, etc.) was found.",
                why_it_matters="Without a manifest, dependencies are undocumented and builds are not reproducible.",
                recommendation="Add a standard dependency manifest for your language ecosystem.",
                confidence="High",
                detection_method="Repository file tree scan",
            )
        )
        return {
            "manifests": [],
            "hasLockfile": False,
            "totalDependencies": 0,
            "npmDependencies": 0,
            "npmDevDependencies": 0,
            "pythonDependencies": 0,
            "unpinnedPackages": [],
            "duplicatePackages": [],
            "unusedCandidates": [],
            "score": 30,
        }, issues

    if npm_deps and not has_lockfile:
        issues.append(
            IssueItem(
                title="Missing Package Lockfile",
                category="Dependency Health",
                severity="Medium",
                file_path="package-lock.json",
                line_number=None,
                description="Found `package.json` without a lockfile (`package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`).",
                why_it_matters="Without a lockfile, installs may resolve different transitive versions across environments.",
                recommendation="Commit `package-lock.json` (or your package manager's lockfile) to version control.",
                confidence="High",
                detection_method="File tree inspection",
            )
        )

    if unused_candidates:
        issues.append(
            IssueItem(
                title=f"Potentially Unused Dependencies ({len(unused_candidates)})",
                category="Dependency Health",
                severity="Low",
                file_path="package.json",
                line_number=None,
                description=f"No direct import/require references found for: {', '.join(unused_candidates[:8])}.",
                why_it_matters="Unused dependencies bloat install size and expand the security attack surface.",
                recommendation="Verify if these packages are used by build/CLI scripts; remove any that are unused.",
                confidence="Medium",
                detection_method="Static import/require cross-reference",
            )
        )

    total_deps = len(npm_deps) + len(npm_dev_deps) + len(python_deps)
    score = 92
    if not has_lockfile and npm_deps:
        score -= 12
    score -= min(20, len(unpinned_packages) * 3)
    score -= min(10, len(duplicate_packages) * 5)
    score -= min(10, len(unused_candidates) * 2)
    score = max(25, min(100, score))

    return {
        "manifests": manifests_found,
        "hasLockfile": has_lockfile,
        "totalDependencies": total_deps,
        "npmDependencies": len(npm_deps),
        "npmDevDependencies": len(npm_dev_deps),
        "pythonDependencies": len(python_deps),
        "unpinnedPackages": unpinned_packages[:15],
        "duplicatePackages": duplicate_packages[:10],
        "unusedCandidates": unused_candidates[:15],
        "score": score,
    }, issues
