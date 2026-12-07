"""Programming language and framework/technology detector."""

import json
import posixpath
from collections import Counter
from typing import Any

from app.services.project_analyzer.models import ProjectSnapshot

EXT_TO_LANGUAGE = {
    ".py": "Python",
    ".js": "JavaScript",
    ".mjs": "JavaScript",
    ".cjs": "JavaScript",
    ".jsx": "JavaScript",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".java": "Java",
    ".go": "Go",
    ".rs": "Rust",
    ".rb": "Ruby",
    ".php": "PHP",
    ".cs": "C#",
    ".cpp": "C++",
    ".c": "C",
    ".html": "HTML",
    ".htm": "HTML",
    ".css": "CSS",
    ".scss": "SCSS",
    ".sql": "SQL",
    ".sh": "Shell",
    ".ps1": "PowerShell",
}

NPM_FRAMEWORK_MAP = {
    "react": "React",
    "react-dom": "React",
    "next": "Next.js",
    "vue": "Vue.js",
    "nuxt": "Nuxt",
    "@angular/core": "Angular",
    "svelte": "Svelte",
    "tailwindcss": "Tailwind CSS",
    "vite": "Vite",
    "express": "Express.js",
    "@nestjs/core": "NestJS",
    "fastify": "Fastify",
    "mongoose": "MongoDB / Mongoose",
    "mongodb": "MongoDB",
    "prisma": "Prisma",
    "@prisma/client": "Prisma",
    "sequelize": "Sequelize",
    "typeorm": "TypeORM",
    "pg": "PostgreSQL",
    "mysql2": "MySQL",
    "redux": "Redux",
    "@reduxjs/toolkit": "Redux Toolkit",
    "recharts": "Recharts",
    "axios": "Axios",
    "zod": "Zod",
    "joi": "Joi",
    "jsonwebtoken": "JWT",
    "jest": "Jest",
    "vitest": "Vitest",
    "playwright": "Playwright",
    "cypress": "Cypress",
    "eslint": "ESLint",
}

PYTHON_FRAMEWORK_MAP = {
    "fastapi": "FastAPI",
    "django": "Django",
    "flask": "Flask",
    "uvicorn": "Uvicorn",
    "sqlalchemy": "SQLAlchemy",
    "pydantic": "Pydantic",
    "scikit-learn": "Scikit-learn",
    "pandas": "Pandas",
    "numpy": "NumPy",
    "torch": "PyTorch",
    "tensorflow": "TensorFlow",
    "transformers": "HuggingFace Transformers",
    "pytest": "Pytest",
    "celery": "Celery",
    "httpx": "HTTPX",
    "pymongo": "MongoDB / PyMongo",
    "ruff": "Ruff",
    "bandit": "Bandit",
}


def detect_technologies(snapshot: ProjectSnapshot) -> dict[str, Any]:
    lang_counts: Counter[str] = Counter()
    lang_loc: Counter[str] = Counter()
    frameworks: set[str] = set()

    for f in snapshot.files:
        lang = EXT_TO_LANGUAGE.get(f.extension)
        if lang:
            lang_counts[lang] += 1
            lang_loc[lang] += f.lines

        fname = posixpath.basename(f.path).lower()
        if fname == "package.json" and f.content:
            try:
                pkg = json.loads(f.content)
                all_deps = {}
                all_deps.update(pkg.get("dependencies") or {})
                all_deps.update(pkg.get("devDependencies") or {})
                for dep in all_deps:
                    mapped = NPM_FRAMEWORK_MAP.get(dep.lower())
                    if mapped:
                        frameworks.add(mapped)
            except Exception:
                pass
        elif fname == "requirements.txt" and f.content:
            lower_req = f.content.lower()
            for key, label in PYTHON_FRAMEWORK_MAP.items():
                if key in lower_req:
                    frameworks.add(label)
        elif fname == "pyproject.toml" and f.content:
            lower_toml = f.content.lower()
            for key, label in PYTHON_FRAMEWORK_MAP.items():
                if key in lower_toml:
                    frameworks.add(label)
        elif fname in ("dockerfile", "docker-compose.yml", "docker-compose.yaml"):
            frameworks.add("Docker")
        elif ".github/workflows/" in f.path.lower():
            frameworks.add("GitHub Actions")
        elif fname.startswith("vite.config."):
            frameworks.add("Vite")
        elif fname.startswith("next.config."):
            frameworks.add("Next.js")
        elif fname == "tsconfig.json":
            frameworks.add("TypeScript")

    total_code_loc = sum(lang_loc.values()) or 1
    languages_summary = [
        {
            "name": lang,
            "files": lang_counts[lang],
            "lines": lang_loc[lang],
            "percentage": round((lang_loc[lang] / total_code_loc) * 100, 1),
        }
        for lang, _ in lang_loc.most_common()
    ]

    primary_language = languages_summary[0]["name"] if languages_summary else "Unknown"
    if primary_language == "Unknown" and snapshot.github_languages:
        primary_language = next(iter(snapshot.github_languages.keys()), "Unknown")

    return {
        "primaryLanguage": primary_language,
        "languages": languages_summary,
        "languageNames": [l["name"] for l in languages_summary],
        "frameworks": sorted(frameworks),
    }
