"""Safe project ingestion for ZIP archives and public GitHub repositories."""

import io
import os
import posixpath
import re
import stat
import zipfile
from typing import Tuple

import httpx

from app.services.project_analyzer.models import ProjectFile, ProjectSnapshot

MAX_ZIP_BYTES = 25 * 1024 * 1024  # 25 MB compressed
MAX_UNCOMPRESSED_BYTES = 100 * 1024 * 1024  # 100 MB uncompressed (ZIP bomb guard)
MAX_RELEVANT_FILES = 1500
MAX_FILE_READ_BYTES = 256 * 1024  # 256 KB per text file

IGNORED_DIRS = {
    "node_modules",
    ".git",
    "build",
    "dist",
    "vendor",
    "__pycache__",
    ".venv",
    "venv",
    "env",
    ".next",
    ".nuxt",
    "coverage",
    "target",
    ".idea",
    ".vscode",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
    "out",
}

TEXT_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs",
    ".java", ".go", ".rs", ".rb", ".php", ".cs", ".cpp", ".c", ".h", ".hpp",
    ".html", ".htm", ".css", ".scss", ".sass", ".less",
    ".json", ".yaml", ".yml", ".toml", ".ini", ".cfg", ".conf", ".xml",
    ".md", ".mdx", ".txt", ".rst", ".sql", ".sh", ".bash", ".ps1",
    ".env.example", ".gitignore", ".dockerignore",
}

SPECIAL_TEXT_FILENAMES = {
    "readme", "readme.md", "readme.txt", "license", "dockerfile",
    "makefile", "procfile", ".env.example", ".gitignore", "requirements.txt",
    "pyproject.toml", "package.json", "package-lock.json", "go.mod", "pom.xml",
    "cargo.toml", "gemfile", "composer.json",
}


class IngestionError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _is_ignored_path(rel_path: str) -> bool:
    parts = [p.lower() for p in rel_path.split("/") if p]
    return any(part in IGNORED_DIRS for part in parts[:-1]) or (
        len(parts) > 0 and parts[0] in IGNORED_DIRS
    )


def _is_safe_member_path(raw_name: str) -> str | None:
    """Validate ZIP member path against path traversal. Returns normalized posix path or None."""
    if not raw_name or raw_name.startswith("/") or raw_name.startswith("\\"):
        return None
    if ":" in raw_name.split("/")[0]:
        return None
    normalized = posixpath.normpath(raw_name.replace("\\", "/"))
    if normalized in ("", ".") or normalized.startswith("..") or "/../" in normalized:
        return None
    return normalized


def _should_read_content(filename: str, ext: str, size: int) -> bool:
    if size <= 0 or size > MAX_FILE_READ_BYTES:
        return False
    lower_name = filename.lower()
    if lower_name in SPECIAL_TEXT_FILENAMES:
        return True
    return ext.lower() in TEXT_EXTENSIONS


def inspect_zip_bytes(
    zip_bytes: bytes,
    project_name: str = "uploaded-project",
    strip_root_dir: bool = False,
) -> ProjectSnapshot:
    """Safely inspect a ZIP archive in memory without executing or writing untrusted files."""
    if not zip_bytes:
        raise IngestionError("Uploaded ZIP archive is empty.", 400)
    if len(zip_bytes) > MAX_ZIP_BYTES:
        raise IngestionError("ZIP archive exceeds the 25 MB size limit.", 413)

    try:
        zf = zipfile.ZipFile(io.BytesIO(zip_bytes), "r")
    except zipfile.BadZipFile as exc:
        raise IngestionError("Invalid or corrupted ZIP archive.", 400) from exc

    files: list[ProjectFile] = []
    ignored_count = 0
    total_uncompressed = 0

    with zf:
        infos = zf.infolist()
        for info in infos:
            if info.is_dir():
                continue

            # Reject symlinks inside ZIP archives
            unix_mode = (info.external_attr >> 16) & 0o170000
            if unix_mode == stat.S_IFLNK:
                continue

            safe_path = _is_safe_member_path(info.filename)
            if not safe_path:
                raise IngestionError(
                    f"Unsafe file path detected in archive: {info.filename}", 400
                )

            if strip_root_dir and "/" in safe_path:
                safe_path = safe_path.split("/", 1)[1]
                if not safe_path:
                    continue

            if _is_ignored_path(safe_path):
                ignored_count += 1
                continue

            total_uncompressed += info.file_size
            if total_uncompressed > MAX_UNCOMPRESSED_BYTES:
                raise IngestionError(
                    "Archive uncompressed size exceeds the 100 MB safety limit.", 413
                )

            if len(files) >= MAX_RELEVANT_FILES:
                raise IngestionError(
                    f"Project exceeds the maximum limit of {MAX_RELEVANT_FILES} relevant files.",
                    413,
                )

            basename = posixpath.basename(safe_path)
            _, ext = os.path.splitext(basename)
            ext = ext.lower()

            content = None
            lines = 0
            if _should_read_content(basename, ext, info.file_size):
                try:
                    raw = zf.read(info.filename)
                    if b"\x00" not in raw[:1024]:  # Skip binary files disguised with text ext
                        content = raw.decode("utf-8", errors="replace")
                        lines = content.count("\n") + (1 if content else 0)
                except Exception:
                    content = None

            files.append(
                ProjectFile(
                    path=safe_path,
                    size=info.file_size,
                    extension=ext,
                    content=content,
                    lines=lines,
                )
            )

    if not files:
        raise IngestionError("No analyzable source files found in the archive.", 400)

    clean_name = re.sub(r"\.zip$", "", project_name, flags=re.IGNORECASE).strip() or "uploaded-project"
    return ProjectSnapshot(
        name=clean_name,
        source_type="zip",
        files=files,
        ignored_file_count=ignored_count,
        total_size_bytes=sum(f.size for f in files),
        visibility="zip",
    )


def parse_github_url(url: str) -> Tuple[str, str, str]:
    cleaned = (url or "").strip().replace(".git", "").rstrip("/")
    match = re.match(
        r"^https?://(?:www\.)?github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)(?:/tree/([^/]+))?",
        cleaned,
        re.IGNORECASE,
    )
    if not match:
        raise IngestionError(
            "Please provide a valid public GitHub repository URL (e.g. https://github.com/owner/repo).",
            400,
        )
    owner, repo = match.group(1), match.group(2)
    return owner, repo, f"https://github.com/{owner}/{repo}"


async def fetch_github_repo(repo_url: str, branch: str | None = None) -> ProjectSnapshot:
    """Fetch public GitHub repository metadata and archive safely via GitHub REST API."""
    owner, repo, clean_url = parse_github_url(repo_url)
    headers = {
        "User-Agent": "SmartHire-AI-ProjectAnalyzer",
        "Accept": "application/vnd.github+json",
    }
    api_base = f"https://api.github.com/repos/{owner}/{repo}"

    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
        try:
            meta_res = await client.get(api_base, headers=headers)
        except httpx.RequestError as exc:
            raise IngestionError(f"Could not connect to GitHub API: {exc}", 502) from exc

        if meta_res.status_code == 404:
            raise IngestionError("GitHub repository not found or is private.", 404)
        if meta_res.status_code == 403:
            raise IngestionError("GitHub API rate limit exceeded. Please try again later.", 429)
        if meta_res.status_code >= 400:
            raise IngestionError("Failed to fetch repository metadata from GitHub.", 502)

        meta = meta_res.json()
        target_branch = (branch or "").strip() or meta.get("default_branch") or "main"

        lang_res, branch_res = await _gather_meta(client, api_base, headers)
        languages = lang_res if isinstance(lang_res, dict) else {}
        branches = [b["name"] for b in branch_res] if isinstance(branch_res, list) else [target_branch]

        zip_url = f"{api_base}/zipball/{target_branch}"
        try:
            zip_res = await client.get(zip_url, headers=headers, timeout=30.0)
        except httpx.RequestError as exc:
            raise IngestionError(f"Failed to download repository archive: {exc}", 502) from exc

        if zip_res.status_code == 404:
            raise IngestionError(f"Branch '{target_branch}' not found in repository.", 404)
        if zip_res.status_code >= 400:
            raise IngestionError("Failed to download repository archive from GitHub.", 502)

        if len(zip_res.content) > MAX_ZIP_BYTES:
            raise IngestionError(
                "Repository archive exceeds the 25 MB analysis size limit.", 413
            )

    snapshot = inspect_zip_bytes(
        zip_res.content,
        project_name=meta.get("name") or repo,
        strip_root_dir=True,
    )
    snapshot.source_type = "github"
    snapshot.repository_url = clean_url
    snapshot.owner = owner
    snapshot.repo_name = meta.get("name") or repo
    snapshot.branch = target_branch
    snapshot.available_branches = branches[:20]
    snapshot.visibility = "private" if meta.get("private") else "public"
    snapshot.description = meta.get("description") or ""
    snapshot.stars = int(meta.get("stargazers_count") or 0)
    snapshot.forks = int(meta.get("forks_count") or 0)
    snapshot.github_languages = languages
    return snapshot


async def _gather_meta(client: httpx.AsyncClient, api_base: str, headers: dict):
    import asyncio

    async def safe_get(url: str):
        try:
            r = await client.get(url, headers=headers, timeout=8.0)
            return r.json() if r.status_code == 200 else None
        except Exception:
            return None

    return await asyncio.gather(
        safe_get(f"{api_base}/languages"),
        safe_get(f"{api_base}/branches?per_page=20"),
    )
