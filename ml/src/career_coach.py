"""
Career Coach Module (Zero-LLM, Deterministic + ML-Backed)
Provides:
1. 6-Parameter Custom ATS Score Breakdown
2. Job Role Recommendation Engine
3. Skill-Gap Career Learning Roadmap
4. Resume-Driven Technical Interview Preparation Questions
"""

import re

ROLE_SKILL_PROFILES = {
    "MERN Stack Developer": {
        "core": ["react", "node.js", "express.js", "nosql", "javascript", "html", "css", "rest api"],
        "bonus": ["typescript", "tailwind css", "next.js", "docker", "git"],
        "ml_label": "MERN Developer",
    },
    "Frontend Developer": {
        "core": ["react", "javascript", "html", "css", "tailwind css", "typescript"],
        "bonus": ["next.js", "angular", "vue.js", "testing", "git"],
        "ml_label": "Web Designing",
    },
    "Backend Developer": {
        "core": ["python", "node.js", "java", "sql", "rest api", "docker"],
        "bonus": ["fastapi", "django", "spring boot", "nosql", "ci/cd", "aws"],
        "ml_label": "Python Developer",
    },
    "Data Scientist / ML Engineer": {
        "core": ["python", "machine learning", "scikit-learn", "pandas", "numpy", "nlp", "sql"],
        "bonus": ["tensorflow", "pytorch", "deep learning", "docker", "matplotlib"],
        "ml_label": "Data Science",
    },
    "Data Analyst": {
        "core": ["sql", "python", "pandas", "excel", "power bi", "tableau"],
        "bonus": ["numpy", "matplotlib", "communication", "problem solving"],
        "ml_label": "Data Analyst",
    },
    "Java Developer": {
        "core": ["java", "spring boot", "sql", "rest api", "git"],
        "bonus": ["docker", "kubernetes", "ci/cd", "testing", "aws"],
        "ml_label": "Java Developer",
    },
    "DevOps Engineer": {
        "core": ["docker", "kubernetes", "aws", "ci/cd", "linux", "git"],
        "bonus": ["python", "azure", "gcp", "terraform"],
        "ml_label": "DevOps Engineer",
    },
}

ROADMAP_LIBRARY = {
    "docker": {
        "days": "4–5 days",
        "topics": ["Dockerfile & multi-stage builds", "Docker Compose for backend + DB", "Container networking & volumes"],
        "mini_project": "Containerize your existing API + database with a single `docker compose up`.",
    },
    "kubernetes": {
        "days": "5–7 days",
        "topics": ["Pods, Deployments & Services", "ConfigMaps, Secrets & health probes", "Scaling with Minikube/Kind"],
        "mini_project": "Deploy your Dockerized web service to a local Minikube cluster with 2 replicas.",
    },
    "aws": {
        "days": "6–8 days",
        "topics": ["IAM roles & security groups", "EC2 hosting & S3 object storage", "Serverless basics (AWS Lambda)"],
        "mini_project": "Host a static React build on S3 and deploy a FastAPI/Node backend on EC2.",
    },
    "pytorch": {
        "days": "7–10 days",
        "topics": ["Tensors & Autograd", "nn.Module & training loops", "Fine-tuning text/vision models"],
        "mini_project": "Build and evaluate a text classifier in PyTorch with train/val loss tracking.",
    },
    "tensorflow": {
        "days": "7–10 days",
        "topics": ["Keras Sequential & Functional API", "Callbacks & EarlyStopping", "Model export & serving"],
        "mini_project": "Train a binary classifier with Keras and export SavedModel metrics.",
    },
    "spring boot": {
        "days": "7–10 days",
        "topics": ["Spring Web REST controllers", "Spring Data JPA & Hibernate", "Validation & exception handling"],
        "mini_project": "Build a CRUD REST API with Spring Boot + MySQL + Swagger docs.",
    },
    "react": {
        "days": "6–8 days",
        "topics": ["Components, Props & State", "useEffect, Custom Hooks & Context", "API integration & routing"],
        "mini_project": "Build a filterable job tracker dashboard using React + Tailwind CSS.",
    },
    "node.js": {
        "days": "5–7 days",
        "topics": ["Express routing & middleware", "JWT auth & password hashing", "Async error handling"],
        "mini_project": "Create an authenticated REST API with Express + MongoDB/SQLite.",
    },
    "sql": {
        "days": "4–5 days",
        "topics": ["JOINs & GROUP BY aggregations", "Window functions (RANK, ROW_NUMBER)", "Indexing & query optimization"],
        "mini_project": "Analyze a 10k-row e-commerce dataset using SQL window functions.",
    },
    "fastapi": {
        "days": "3–4 days",
        "topics": ["Pydantic request/response schemas", "File uploads & dependency injection", "OpenAPI docs & Pytest"],
        "mini_project": "Wrap a Scikit-learn model in a FastAPI endpoint with validation.",
    },
    "ci/cd": {
        "days": "2–3 days",
        "topics": ["GitHub Actions workflows", "Automated test & build jobs", "Environment secrets"],
        "mini_project": "Add a `.github/workflows/ci.yml` that runs tests and builds on every push.",
    },
}

INTERVIEW_BANK = {
    "react": [
        {
            "q": "What is the Virtual DOM and how does React reconciliation work?",
            "hint": "Explain the lightweight in-memory tree diffing algorithm and why keys matter in lists.",
        },
        {
            "q": "When would you use useMemo or useCallback vs. normal rendering?",
            "hint": "Mention referential equality for child props and avoiding premature optimization.",
        },
    ],
    "node.js": [
        {
            "q": "How does Node.js handle concurrent requests on a single thread?",
            "hint": "Explain the Event Loop, libuv thread pool for I/O, and non-blocking callbacks/promises.",
        },
        {
            "q": "What is middleware in Express.js and how does error-handling middleware work?",
            "hint": "Mention `(req, res, next)` chain and the 4-argument `(err, req, res, next)` signature.",
        },
    ],
    "nosql": [
        {
            "q": "When would you choose MongoDB (NoSQL) over PostgreSQL/MySQL (SQL)?",
            "hint": "Compare flexible document schemas & horizontal scaling vs. ACID joins and strict relations.",
        },
    ],
    "python": [
        {
            "q": "Explain list comprehensions, generators, and when to use `yield`.",
            "hint": "Highlight lazy evaluation and O(1) memory for large streams vs. eager lists.",
        },
        {
            "q": "What is the GIL (Global Interpreter Lock) and how does it affect CPU vs. I/O tasks?",
            "hint": "One thread executes Python bytecode at a time; use multiprocessing for CPU, asyncio/threads for I/O.",
        },
    ],
    "machine learning": [
        {
            "q": "Why do we split data and fit TF-IDF/scalers inside a Pipeline instead of before CV?",
            "hint": "Prevents test-set data leakage (IDF/mean/std must be learned only from training folds).",
        },
        {
            "q": "When is F1-Score a better metric than Accuracy?",
            "hint": "On imbalanced classes where predicting only the majority class gives high accuracy but poor recall.",
        },
    ],
    "nlp": [
        {
            "q": "Why is Cosine Similarity preferred over Euclidean Distance for comparing TF-IDF vectors?",
            "hint": "Cosine measures the angle (topic direction) and is invariant to document length.",
        },
    ],
    "scikit-learn": [
        {
            "q": "Why did Logistic Regression outperform Random Forest on sparse TF-IDF text?",
            "hint": "Linear models combine weights across thousands of sparse features cleanly; trees split one feature at a time.",
        },
    ],
    "sql": [
        {
            "q": "What is the difference between WHERE and HAVING, and how do window functions differ from GROUP BY?",
            "hint": "WHERE filters rows before grouping; HAVING filters groups. Window functions keep row-level detail.",
        },
    ],
    "java": [
        {
            "q": "Explain Dependency Injection in Spring Boot and the difference between @Component, @Service, and @Repository.",
            "hint": "IoC container manages beans; stereotypes add semantic layer & persistence exception translation.",
        },
    ],
    "docker": [
        {
            "q": "What is the difference between a Docker Image and a Container, and how do multi-stage builds reduce size?",
            "hint": "Image is immutable template layers; container is a running instance. Multi-stage drops build tools.",
        },
    ],
    "fastapi": [
        {
            "q": "Why is FastAPI faster than Flask for many APIs, and how does Pydantic help?",
            "hint": "Built on ASGI/Starlette for async I/O + automatic type validation and OpenAPI generation.",
        },
    ],
}


def compute_ats_breakdown(
    raw_resume: str,
    sections: dict[str, str],
    skill_match_pct: float,
    cosine_score: float,
    experience_met: bool,
    resume_years: float | None,
    resume_degrees: list[str],
) -> dict:
    """Compute a 6-parameter custom ATS compatibility score (0–100)."""
    skills_score = round(skill_match_pct)
    keywords_score = round(min(100.0, cosine_score * 1.45))  # calibrated for sparse TF-IDF

    # Formatting / Section completeness (summary, skills, experience, projects, education)
    expected = ("summary", "skills", "experience", "projects", "education")
    found_count = sum(1 for s in expected if s in sections)
    formatting_score = round((found_count / len(expected)) * 100)

    # Projects quality (presence + metrics/links)
    proj_text = sections.get("projects", "")
    if proj_text:
        has_metrics = bool(re.search(r"\b\d+%|\b\d+\+", proj_text))
        projects_score = 90 if has_metrics else 75
    else:
        projects_score = 35

    # Experience score
    if experience_met and resume_years is not None:
        experience_score = 90
    elif experience_met:
        experience_score = 75
    else:
        experience_score = 50

    # Education score
    education_score = 90 if resume_degrees else (70 if "education" in sections else 40)

    final_score = round(
        0.25 * skills_score
        + 0.20 * keywords_score
        + 0.15 * formatting_score
        + 0.15 * projects_score
        + 0.15 * experience_score
        + 0.10 * education_score
    )

    return {
        "final_ats_score": final_score,
        "disclaimer": "Custom ML/NLP ATS compatibility estimate (not affiliated with any external ATS vendor).",
        "parameters": [
            {"name": "Skills Matching", "score": skills_score},
            {"name": "Keywords Alignment", "score": keywords_score},
            {"name": "Formatting & Sections", "score": formatting_score},
            {"name": "Projects Quality", "score": projects_score},
            {"name": "Experience Fit", "score": experience_score},
            {"name": "Education Clarity", "score": education_score},
        ],
    }


def recommend_job_roles(
    resume_skills_all: set[str], predicted_roles: list[dict]
) -> list[dict]:
    """Recommend top matching job roles by combining skill overlap + ML classifier confidence."""
    ml_map = {item["category"]: item["confidence"] for item in predicted_roles}
    recs = []

    for role_name, profile in ROLE_SKILL_PROFILES.items():
        core = set(profile["core"])
        bonus = set(profile["bonus"])
        core_hit = len(resume_skills_all & core) / len(core) if core else 0.0
        bonus_hit = len(resume_skills_all & bonus) / len(bonus) if bonus else 0.0
        ml_boost = min(ml_map.get(profile["ml_label"], 0.0) / 100.0, 0.4)

        score = round(min(98.0, (0.72 * core_hit + 0.18 * bonus_hit + 0.25 * ml_boost) * 100), 1)
        recs.append({
            "role": role_name,
            "match_pct": score,
            "matched_core": sorted(resume_skills_all & core),
            "missing_core": sorted(core - resume_skills_all),
        })

    recs.sort(key=lambda r: r["match_pct"], reverse=True)
    return recs[:6]


def build_career_roadmap(missing_required: list[str], missing_preferred: list[str]) -> list[dict]:
    """Generate a structured learning roadmap for missing skills."""
    ordered = missing_required + [s for s in missing_preferred if s not in missing_required]
    roadmap = []
    for skill in ordered[:5]:
        info = ROADMAP_LIBRARY.get(
            skill,
            {
                "days": "3–5 days",
                "topics": [f"Core fundamentals of {skill.title()}", f"Best practices & common patterns in {skill.title()}"],
                "mini_project": f"Build a small portfolio demo integrating {skill.title()} and document it on GitHub.",
            },
        )
        roadmap.append({
            "skill": skill,
            "priority": "Required" if skill in missing_required else "Bonus",
            "estimated_time": info["days"],
            "topics": info["topics"],
            "mini_project": info["mini_project"],
        })
    return roadmap


def generate_interview_questions(resume_skills_all: set[str], max_questions: int = 8) -> list[dict]:
    """Generate targeted technical interview questions based on skills detected in the resume."""
    questions = []
    for skill in sorted(resume_skills_all):
        for qa in INTERVIEW_BANK.get(skill, []):
            questions.append({
                "skill": skill,
                "question": qa["q"],
                "answer_hint": qa["hint"],
            })
            if len(questions) >= max_questions:
                return questions
    return questions


def build_career_profile(
    resume_years: float | None,
    job_recommendations: list[dict],
    predicted_roles: list[dict],
    resume_skills_count: int,
) -> dict:
    """Summarize 'Where Do I Stand?' career level, strongest domain, and best role."""
    if resume_years is None or resume_years < 2:
        level = "Entry Level / Fresher"
    elif resume_years < 5:
        level = "Mid-Level"
    else:
        level = "Senior"

    best_rec = job_recommendations[0] if job_recommendations else None
    best_role = best_rec["role"] if best_rec else (predicted_roles[0]["category"] if predicted_roles else "General")
    est_match = best_rec["match_pct"] if best_rec else (predicted_roles[0]["confidence"] if predicted_roles else 0.0)
    strongest_domain = predicted_roles[0]["category"] if predicted_roles else best_role

    return {
        "current_level": level,
        "strongest_domain": strongest_domain,
        "best_matching_role": best_role,
        "estimated_job_match": est_match,
        "skills_identified": resume_skills_count,
    }
    return questions


def build_career_profile(
    resume_years: float | None,
    job_recommendations: list[dict],
    predicted_roles: list[dict],
    resume_skills_count: int,
) -> dict:
    """Summarize 'Where Do I Stand?' career level, strongest domain, and best role."""
    if resume_years is None or resume_years < 2:
        level = "Entry Level / Fresher"
    elif resume_years < 5:
        level = "Mid-Level"
    else:
        level = "Senior"

    best_rec = job_recommendations[0] if job_recommendations else None
    best_role = best_rec["role"] if best_rec else (predicted_roles[0]["category"] if predicted_roles else "General")
    est_match = best_rec["match_pct"] if best_rec else (predicted_roles[0]["confidence"] if predicted_roles else 0.0)
    strongest_domain = predicted_roles[0]["category"] if predicted_roles else best_role

    return {
        "current_level": level,
        "strongest_domain": strongest_domain,
        "best_matching_role": best_role,
        "estimated_job_match": est_match,
        "skills_identified": resume_skills_count,
    }
