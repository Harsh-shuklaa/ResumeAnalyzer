"""README and project documentation analyzer."""

import posixpath
import re
from typing import Any

from app.services.project_analyzer.models import IssueItem, ProjectSnapshot


def analyze_readme(snapshot: ProjectSnapshot) -> tuple[dict[str, Any], list[IssueItem]]:
    readme_file = None
    for f in snapshot.files:
        fname = posixpath.basename(f.path).lower()
        if fname in ("readme.md", "readme.txt", "readme", "readme.rst"):
            # Prefer root-level README
            if "/" not in f.path:
                readme_file = f
                break
            if readme_file is None:
                readme_file = f

    issues: list[IssueItem] = []

    if not readme_file or not (readme_file.content or "").strip():
        issues.append(
            IssueItem(
                title="Missing README Documentation",
                category="Documentation",
                severity="High",
                file_path="README.md",
                line_number=None,
                description="No README.md file with project documentation was found in the repository.",
                why_it_matters="Developers and reviewers cannot understand what the project does, how to install it, or how to run it.",
                recommendation="Create a root README.md with a project overview, prerequisites, installation steps, environment variables, and usage examples.",
                confidence="High",
                detection_method="File tree & README inspection",
            )
        )
        return {
            "hasReadme": False,
            "filePath": None,
            "charCount": 0,
            "wordCount": 0,
            "headingCount": 0,
            "score": 0,
            "checks": {
                "hasOverview": False,
                "hasInstallation": False,
                "hasUsage": False,
                "hasEnvDocs": False,
                "hasApiDocs": False,
                "hasScreenshots": False,
                "hasContributing": False,
            },
        }, issues

    text = readme_file.content or ""
    lower = text.lower()
    char_count = len(text)
    word_count = len(text.split())
    headings = re.findall(r"^#{1,4}\s+.+$", text, flags=re.MULTILINE)

    has_overview = word_count >= 30
    has_installation = any(
        kw in lower for kw in ("install", "setup", "getting started", "npm install", "pip install", "clone")
    )
    has_usage = any(kw in lower for kw in ("usage", "run", "npm start", "npm run", "uvicorn", "docker"))
    has_env_docs = any(kw in lower for kw in (".env", "environment variable", "env_var", "config"))
    has_api_docs = any(kw in lower for kw in ("api", "endpoint", "routes", "swagger", "/api/"))
    has_screenshots = bool(re.search(r"!\[.*\]\(.*\)|<img\s+", text, re.IGNORECASE))
    has_contributing = "contribut" in lower

    score = 20  # Base for having a README
    if has_overview:
        score += 15
    if word_count >= 120:
        score += 15
    if has_installation:
        score += 15
    if has_usage:
        score += 10
    if has_env_docs:
        score += 10
    if has_api_docs:
        score += 5
    if has_screenshots:
        score += 5
    if has_contributing:
        score += 5
    score = min(100, score)

    if word_count < 60:
        issues.append(
            IssueItem(
                title="Minimal README Documentation",
                category="Documentation",
                severity="Medium",
                file_path=readme_file.path,
                line_number=1,
                description=f"The README file contains only {word_count} words, which is too brief for a developer project.",
                why_it_matters="A sparse README makes onboarding difficult and hides key architectural or setup details.",
                recommendation="Expand the README with architecture overview, setup commands, and example usage.",
                confidence="High",
                detection_method="README content analysis",
            )
        )
    if not has_installation:
        issues.append(
            IssueItem(
                title="Missing Installation Instructions in README",
                category="Documentation",
                severity="Medium",
                file_path=readme_file.path,
                line_number=1,
                description="No clear installation or setup instructions were detected in the README.",
                why_it_matters="Other developers cannot reliably reproduce or run the project locally.",
                recommendation="Add a 'Getting Started' or 'Installation' section with exact dependency and startup commands.",
                confidence="Medium",
                detection_method="README section keyword scan",
            )
        )
    if not has_env_docs:
        issues.append(
            IssueItem(
                title="Environment Variables Not Documented in README",
                category="Documentation",
                severity="Low",
                file_path=readme_file.path,
                line_number=1,
                description="No mention of environment variables or `.env` configuration was found in the README.",
                why_it_matters="Projects with APIs or databases fail at startup if required environment variables are undocumented.",
                recommendation="Document required environment variables (without real secrets) and include a `.env.example` file.",
                confidence="Medium",
                detection_method="README section keyword scan",
            )
        )

    return {
        "hasReadme": True,
        "filePath": readme_file.path,
        "charCount": char_count,
        "wordCount": word_count,
        "headingCount": len(headings),
        "score": score,
        "checks": {
            "hasOverview": has_overview,
            "hasInstallation": has_installation,
            "hasUsage": has_usage,
            "hasEnvDocs": has_env_docs,
            "hasApiDocs": has_api_docs,
            "hasScreenshots": has_screenshots,
            "hasContributing": has_contributing,
        },
    }, issues
