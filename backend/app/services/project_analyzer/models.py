"""Data models for the Project Analyzer pipeline."""

from dataclasses import dataclass, field
from typing import Any


@dataclass
class ProjectFile:
    path: str
    size: int
    extension: str
    content: str | None = None
    lines: int = 0


@dataclass
class ProjectSnapshot:
    name: str
    source_type: str  # "github" | "zip"
    files: list[ProjectFile] = field(default_factory=list)
    ignored_file_count: int = 0
    total_size_bytes: int = 0
    repository_url: str = ""
    owner: str = ""
    repo_name: str = ""
    branch: str = ""
    available_branches: list[str] = field(default_factory=list)
    visibility: str = "zip"  # "public" | "private" | "zip"
    description: str = ""
    stars: int = 0
    forks: int = 0
    github_languages: dict[str, int] = field(default_factory=dict)


@dataclass
class IssueItem:
    title: str
    category: str
    severity: str  # "Critical" | "High" | "Medium" | "Low"
    file_path: str
    line_number: int | None
    description: str
    why_it_matters: str
    recommendation: str
    confidence: str  # "High" | "Medium" | "Low"
    detection_method: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "category": self.category,
            "severity": self.severity,
            "filePath": self.file_path,
            "lineNumber": self.line_number,
            "description": self.description,
            "whyItMatters": self.why_it_matters,
            "recommendation": self.recommendation,
            "confidence": self.confidence,
            "detectionMethod": self.detection_method,
        }
