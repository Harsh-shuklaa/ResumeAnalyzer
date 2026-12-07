"""Orchestrator for the Phase 1 Project Analyzer pipeline."""

from datetime import datetime, timezone
import time
from typing import Any

from app.services.project_analyzer.code_quality_analyzer import analyze_code_quality
from app.services.project_analyzer.dependency_analyzer import analyze_dependencies
from app.services.project_analyzer.ingestion import fetch_github_repo, inspect_zip_bytes
from app.services.project_analyzer.models import IssueItem, ProjectSnapshot
from app.services.project_analyzer.readme_analyzer import analyze_readme
from app.services.project_analyzer.structure_detector import detect_structure
from app.services.project_analyzer.tech_detector import detect_technologies


def _run_stage(name: str, fn, *args) -> tuple[Any, dict[str, Any]]:
    t0 = time.perf_counter()
    result = fn(*args)
    elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)
    return result, {"stage": name, "status": "completed", "durationMs": elapsed_ms}


def _build_report(snapshot: ProjectSnapshot, ingestion_ms: float) -> dict[str, Any]:
    started_at = datetime.now(timezone.utc).isoformat()
    stages = [
        {
            "stage": "Repository fetching" if snapshot.source_type == "github" else "ZIP archive extraction",
            "status": "completed",
            "durationMs": ingestion_ms,
        }
    ]

    structure, st_stage = _run_stage("File structure detection", detect_structure, snapshot)
    stages.append(st_stage)

    tech, tech_stage = _run_stage("Language & framework identification", detect_technologies, snapshot)
    stages.append(tech_stage)

    (readme_data, readme_issues), doc_stage = _run_stage("README & documentation analysis", analyze_readme, snapshot)
    stages.append(doc_stage)

    (cq_data, cq_issues), cq_stage = _run_stage("Static code quality analysis", analyze_code_quality, snapshot)
    stages.append(cq_stage)

    (dep_data, dep_issues), dep_stage = _run_stage("Dependency inspection", analyze_dependencies, snapshot)
    stages.append(dep_stage)

    t_report = time.perf_counter()
    all_issues: list[IssueItem] = cq_issues + readme_issues + dep_issues

    # Explainable Category Scoring (Phase 1 evaluated + Phase 2 marked Not Evaluated)
    category_scores = [
        {
            "category": "Code Quality",
            "weight": 20,
            "score": cq_data["score"],
            "status": "evaluated" if cq_data["score"] is not None else "not_evaluated",
            "summary": (
                f"Analyzed {cq_data['analyzedSourceFiles']} source files ({cq_data['totalFunctions']} functions)."
                if cq_data["score"] is not None
                else "No Python or JS/TS source files found for AST/structural analysis."
            ),
        },
        {
            "category": "Documentation",
            "weight": 10,
            "score": readme_data["score"],
            "status": "evaluated",
            "summary": (
                f"README ({readme_data['wordCount']} words, {readme_data['headingCount']} headings)."
                if readme_data["hasReadme"]
                else "No README.md found."
            ),
        },
        {
            "category": "Dependency Health",
            "weight": 5,
            "score": dep_data["score"],
            "status": "evaluated",
            "summary": (
                f"{dep_data['totalDependencies']} dependencies across {len(dep_data['manifests'])} manifest(s)."
                if dep_data["manifests"]
                else "No dependency manifest found."
            ),
        },
        {
            "category": "Architecture",
            "weight": 20,
            "score": None,
            "status": "not_evaluated",
            "summary": "Not Evaluated in Phase 1 (scheduled for Phase 2 deep architecture analysis).",
        },
        {
            "category": "Security",
            "weight": 20,
            "score": None,
            "status": "not_evaluated",
            "summary": "Not Evaluated in Phase 1 (scheduled for Phase 2 security audit).",
        },
        {
            "category": "Performance",
            "weight": 15,
            "score": None,
            "status": "not_evaluated",
            "summary": "Not Evaluated in Phase 1 (scheduled for Phase 2 performance analysis).",
        },
        {
            "category": "Testing",
            "weight": 10,
            "score": None,
            "status": "not_evaluated",
            "summary": "Not Evaluated in Phase 1 (scheduled for Phase 2 testing analysis).",
        },
    ]

    evaluated = [c for c in category_scores if c["status"] == "evaluated" and c["score"] is not None]
    total_eval_weight = sum(c["weight"] for c in evaluated) or 1
    overall_score = round(sum(c["score"] * c["weight"] for c in evaluated) / total_eval_weight)

    # Evidence-based Strengths, Weaknesses & Recommendations
    strengths: list[str] = []
    weaknesses: list[str] = []
    recommendations: list[str] = []

    if structure["hasModularStructure"]:
        strengths.append(
            f"Modular folder organization detected ({', '.join(structure['modularDirectories'][:5])})."
        )
    else:
        weaknesses.append("Flat project layout without clear modular directories (src/routes/services/components).")
        recommendations.append("Organize source code into clear modular directories by responsibility.")

    if readme_data["hasReadme"] and readme_data["score"] >= 70:
        strengths.append(f"Strong README documentation ({readme_data['wordCount']} words).")
    elif not readme_data["hasReadme"]:
        weaknesses.append("Missing README.md documentation.")
        recommendations.append("Add a comprehensive README.md with setup, architecture, and environment docs.")
    else:
        weaknesses.append("README documentation is incomplete (missing setup, usage, or env variable details).")
        recommendations.append("Expand README.md with installation steps, usage examples, and `.env` documentation.")

    if cq_data["score"] is not None:
        if cq_data["score"] >= 80:
            strengths.append(
                f"Clean static code quality ({cq_data['score']}/100 across {cq_data['analyzedSourceFiles']} files)."
            )
        if cq_data["longFunctions"] > 0:
            weaknesses.append(f"{cq_data['longFunctions']} long function(s) (>60 lines) reduce readability.")
            recommendations.append("Refactor long functions into smaller, single-responsibility helpers.")
        if cq_data["highComplexityFunctions"] > 0:
            weaknesses.append(
                f"{cq_data['highComplexityFunctions']} function(s) have high cyclomatic complexity (>12)."
            )
            recommendations.append("Reduce branching depth using early returns and helper functions.")
        if cq_data["duplicatedBlocks"] > 0:
            weaknesses.append(f"Detected {cq_data['duplicatedBlocks']} duplicated multi-line code block(s).")
            recommendations.append("Extract repeated logic into shared utilities.")

    if dep_data["manifests"]:
        if dep_data["hasLockfile"]:
            strengths.append("Reproducible dependency lockfile present.")
        else:
            weaknesses.append("Missing dependency lockfile (e.g. package-lock.json).")
            recommendations.append("Commit a dependency lockfile for deterministic builds.")
        if dep_data["unpinnedPackages"]:
            weaknesses.append(f"{len(dep_data['unpinnedPackages'])} unpinned dependency version(s).")
            recommendations.append("Pin dependency versions in your manifest.")

    if structure["hasTests"]:
        strengths.append("Test files/directories detected (coverage evaluation in Phase 2).")
    else:
        weaknesses.append("No test files or test directories detected.")
        recommendations.append("Add unit and integration tests for critical modules.")

    if structure["hasEnvExample"]:
        strengths.append("`.env.example` template provided for safe environment configuration.")

    stages.append(
        {
            "stage": "Report generation",
            "status": "completed",
            "durationMs": round((time.perf_counter() - t_report) * 1000, 1),
        }
    )

    completed_at = datetime.now(timezone.utc).isoformat()
    critical_count = sum(1 for i in all_issues if i.severity == "Critical")
    high_count = sum(1 for i in all_issues if i.severity == "High")

    project_status = "Healthy"
    if critical_count > 0 or overall_score < 55:
        project_status = "Critical"
    elif high_count > 0 or overall_score < 75:
        project_status = "Needs Improvement"

    summary = (
        f"Phase 1 static analysis inspected {structure['totalFiles']} files "
        f"({structure['totalLinesOfCode']} LOC) in {tech['primaryLanguage']}. "
        f"Evaluated score is {overall_score}/100 across Code Quality, Documentation, and Dependency Health "
        f"with {len(all_issues)} concrete finding(s)."
    )

    return {
        "project": {
            "name": snapshot.name,
            "description": snapshot.description,
            "sourceType": snapshot.source_type,
            "repositoryUrl": snapshot.repository_url,
            "owner": snapshot.owner,
            "repoName": snapshot.repo_name,
            "branch": snapshot.branch,
            "availableBranches": snapshot.available_branches,
            "visibility": snapshot.visibility,
            "stars": snapshot.stars,
            "forks": snapshot.forks,
            "primaryLanguage": tech["primaryLanguage"],
            "programmingLanguages": tech["languageNames"],
            "technologies": tech["frameworks"],
        },
        "overallScore": overall_score,
        "projectStatus": project_status,
        "analysisStatus": "completed",
        "analysisSummary": summary,
        "categoryScores": category_scores,
        "structure": structure,
        "technologies": tech,
        "readmeAnalysis": readme_data,
        "codeQualityMetrics": cq_data,
        "dependencyAnalysis": dep_data,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "recommendations": recommendations,
        "issues": [i.to_dict() for i in all_issues],
        "stages": stages,
        "startedAt": started_at,
        "completedAt": completed_at,
    }


async def analyze_github_project(repo_url: str, branch: str | None = None) -> dict[str, Any]:
    t0 = time.perf_counter()
    snapshot = await fetch_github_repo(repo_url, branch=branch)
    ingestion_ms = round((time.perf_counter() - t0) * 1000, 1)
    return _build_report(snapshot, ingestion_ms)


def analyze_zip_project(zip_bytes: bytes, filename: str) -> dict[str, Any]:
    t0 = time.perf_counter()
    snapshot = inspect_zip_bytes(zip_bytes, project_name=filename, strip_root_dir=False)
    ingestion_ms = round((time.perf_counter() - t0) * 1000, 1)
    return _build_report(snapshot, ingestion_ms)
