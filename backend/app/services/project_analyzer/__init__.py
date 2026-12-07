"""Project Analyzer static & structural analysis engine."""

from app.services.project_analyzer.engine import analyze_github_project, analyze_zip_project

__all__ = ["analyze_github_project", "analyze_zip_project"]
