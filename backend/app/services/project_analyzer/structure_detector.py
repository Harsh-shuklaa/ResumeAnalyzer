"""Repository structure and modularity detector."""

import posixpath
from collections import Counter
from typing import Any

from app.services.project_analyzer.models import ProjectSnapshot

MODULAR_DIRS = {
    "src", "app", "lib", "core", "modules", "features",
    "routes", "controllers", "services", "models", "middleware",
    "components", "pages", "hooks", "utils", "helpers", "api",
    "schemas", "repositories", "tests", "test", "__tests__",
}


def detect_structure(snapshot: ProjectSnapshot) -> dict[str, Any]:
    top_dirs: Counter[str] = Counter()
    all_dirs: set[str] = set()
    max_depth = 0
    total_loc = 0
    code_files = 0
    largest_files: list[dict[str, Any]] = []

    code_exts = {
        ".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".go",
        ".rs", ".rb", ".php", ".cs", ".cpp", ".c",
    }

    for f in snapshot.files:
        parts = [p for p in f.path.split("/") if p]
        depth = max(0, len(parts) - 1)
        max_depth = max(max_depth, depth)
        if len(parts) > 1:
            top_dirs[parts[0]] += 1
            for i in range(1, len(parts)):
                all_dirs.add("/".join(parts[:i]))
        else:
            top_dirs["(root)"] += 1

        total_loc += f.lines
        if f.extension in code_exts:
            code_files += 1
            largest_files.append({"path": f.path, "lines": f.lines, "size": f.size})

    largest_files.sort(key=lambda x: x["lines"], reverse=True)

    lower_dirs = {posixpath.basename(d).lower() for d in all_dirs}
    matched_modular = sorted(lower_dirs & MODULAR_DIRS)

    has_src = any(d in lower_dirs for d in ("src", "app", "server", "backend", "frontend", "client"))
    has_tests = any(
        d in lower_dirs for d in ("tests", "test", "__tests__", "spec")
    ) or any(
        ".test." in f.path.lower() or ".spec." in f.path.lower() or posixpath.basename(f.path).lower().startswith("test_")
        for f in snapshot.files
    )
    has_ci = any(".github/workflows" in f.path.lower() for f in snapshot.files)
    has_docker = any(
        posixpath.basename(f.path).lower() in ("dockerfile", "docker-compose.yml", "docker-compose.yaml")
        for f in snapshot.files
    )
    has_env_example = any(".env.example" in f.path.lower() for f in snapshot.files)

    # Build a compact directory summary for UI display
    top_folders = [
        {"name": name, "fileCount": count}
        for name, count in top_dirs.most_common(12)
    ]

    return {
        "totalFiles": len(snapshot.files),
        "ignoredFiles": snapshot.ignored_file_count,
        "codeFiles": code_files,
        "totalLinesOfCode": total_loc,
        "totalSizeBytes": snapshot.total_size_bytes,
        "maxDepth": max_depth,
        "topFolders": top_folders,
        "modularDirectories": matched_modular,
        "hasModularStructure": len(matched_modular) >= 2 or has_src,
        "hasTests": has_tests,
        "hasCiCd": has_ci,
        "hasDocker": has_docker,
        "hasEnvExample": has_env_example,
        "largestFiles": largest_files[:8],
    }
