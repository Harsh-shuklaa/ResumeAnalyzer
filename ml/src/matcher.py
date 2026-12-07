"""
Phase 7 (Part 2): Resume–JD Matcher, Missing Skills & Insights Engine
Uses the trained TF-IDF + Logistic Regression pipeline for role prediction,
computes Cosine Similarity between Resume and Job Description vectors,
detects missing skills, and generates actionable resume insights.
"""

import re
from pathlib import Path
import joblib
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from sklearn.metrics.pairwise import cosine_similarity

from career_coach import (
    build_career_profile,
    build_career_roadmap,
    compute_ats_breakdown,
    generate_interview_questions,
    recommend_job_roles,
)
from clean_data import clean_resume_text
from nlp_pipeline import ensure_nltk_resources, get_resume_stopwords, preprocess_nlp
from parser import (
    extract_candidate_name,
    extract_certifications,
    extract_contact_entities,
    extract_education_degrees,
    extract_experience_years,
    extract_jd_skill_tiers,
    extract_sections,
    extract_skills,
    load_skills_taxonomy,
)

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "artifacts" / "resume_classifier.joblib"
LSA_PATH = BASE_DIR / "artifacts" / "lsa_svd.joblib"

SKILL_BULLET_TEMPLATES = {
    "docker": "Containerized backend services using Docker and Docker Compose to standardize local and production deployments.",
    "kubernetes": "Orchestrated containerized microservices on Kubernetes with automated health checks and rolling updates.",
    "aws": "Deployed and monitored cloud workloads on AWS (EC2, S3) with automated backup and IAM security policies.",
    "pytorch": "Trained and evaluated deep learning models in PyTorch, tracking validation loss and inference latency.",
    "tensorflow": "Built and fine-tuned neural network pipelines using TensorFlow/Keras with reproducible evaluation scripts.",
    "python": "Automated data processing and backend workflows in Python, reducing manual effort and execution time.",
    "sql": "Wrote optimized SQL queries, joins, and window functions to extract and aggregate analytics datasets.",
    "react": "Built responsive, component-driven user interfaces in React with reusable hooks and clean state management.",
    "node.js": "Developed scalable RESTful backend services in Node.js and Express with structured error handling.",
    "fastapi": "Engineered high-performance REST APIs with FastAPI, Pydantic validation, and automated OpenAPI docs.",
    "scikit-learn": "Trained and cross-validated ML pipelines in Scikit-learn using TF-IDF, Logistic Regression, and F1 evaluation.",
    "nlp": "Implemented NLP preprocessing pipelines (tokenization, lemmatization, TF-IDF) for text classification and matching.",
    "ci/cd": "Configured automated CI/CD pipelines to run unit tests and lint checks on every pull request.",
    "git": "Collaborated via Git feature branches, pull requests, and structured code reviews.",
    "testing": "Wrote automated unit and integration tests covering edge cases and API contracts.",
}


class ResumeIntelligenceEngine:
    """End-to-end ML & NLP engine for resume analysis and job matching."""

    def __init__(self, model_path: Path = MODEL_PATH, lsa_path: Path = LSA_PATH) -> None:
        ensure_nltk_resources()
        self.pipeline = joblib.load(model_path)
        self.vectorizer = self.pipeline.named_steps["tfidf"]
        self.lsa = joblib.load(lsa_path) if lsa_path.exists() else None
        self._sbert = None
        self._sbert_attempted = False
        self.taxonomy = load_skills_taxonomy()
        self.stop_words = get_resume_stopwords()
        self.lemmatizer = WordNetLemmatizer()

    def _get_sbert(self):
        """Lazy-load all-MiniLM-L6-v2 SentenceTransformer from local cache if available."""
        if not self._sbert_attempted:
            self._sbert_attempted = True
            try:
                from sentence_transformers import SentenceTransformer

                self._sbert = SentenceTransformer("all-MiniLM-L6-v2", local_files_only=True)
            except Exception:
                self._sbert = None
        return self._sbert

    def get_semantic_engine_name(self) -> str:
        """Return the active semantic similarity backend name."""
        return "all-MiniLM-L6-v2" if self._get_sbert() is not None else "lsa-svd"

    def _preprocess(self, raw_text: str) -> str:
        """Apply the exact same cleaning + NLP steps used during model training."""
        cleaned = clean_resume_text(raw_text)
        return preprocess_nlp(cleaned, self.stop_words, self.lemmatizer)

    def predict_job_category(self, nlp_text: str, top_k: int = 3) -> list[dict]:
        """Predict top-k most likely job categories and their probabilities."""
        probs = self.pipeline.predict_proba([nlp_text])[0]
        top_indices = probs.argsort()[::-1][:top_k]
        return [
            {
                "category": str(self.pipeline.classes_[idx]),
                "confidence": round(float(probs[idx]) * 100, 1),
            }
            for idx in top_indices
        ]

    def compute_cosine_similarity(self, resume_nlp: str, jd_nlp: str) -> float:
        """Compute TF-IDF Cosine Similarity (0–100%) between Resume and JD."""
        vectors = self.vectorizer.transform([resume_nlp, jd_nlp])
        sim = cosine_similarity(vectors[0:1], vectors[1:2])[0][0]
        return round(float(sim) * 100, 1)

    def compute_semantic_similarity(
        self, resume_nlp: str, jd_nlp: str, raw_resume: str = "", raw_jd: str = ""
    ) -> tuple[float, str]:
        """Compute dense semantic similarity via all-MiniLM-L6-v2, falling back to LSA SVD."""
        sbert = self._get_sbert()
        if sbert is not None and raw_resume and raw_jd:
            try:
                emb = sbert.encode([raw_resume[:3000], raw_jd[:3000]], normalize_embeddings=True)
                sim = float(emb[0] @ emb[1])
                return round(max(0.0, sim) * 100, 1), "all-MiniLM-L6-v2"
            except Exception:
                pass

        if self.lsa is None:
            return self.compute_cosine_similarity(resume_nlp, jd_nlp), "tfidf-cosine"
        vectors = self.vectorizer.transform([resume_nlp, jd_nlp])
        topic_vecs = self.lsa.transform(vectors)
        sim = cosine_similarity(topic_vecs[0:1], topic_vecs[1:2])[0][0]
        return round(max(0.0, float(sim)) * 100, 1), "lsa-svd"

    def get_top_matching_terms(
        self, resume_nlp: str, jd_nlp: str, top_k: int = 8
    ) -> list[dict]:
        """Return the top TF-IDF terms contributing to the Cosine Similarity dot product."""
        vectors = self.vectorizer.transform([resume_nlp, jd_nlp])
        # Since TF-IDF vectors are L2-normalized, element-wise product = contribution to cosine sim
        contributions = vectors[0].multiply(vectors[1]).toarray().flatten()
        feature_names = self.vectorizer.get_feature_names_out()
        top_indices = contributions.argsort()[::-1][:top_k]
        return [
            {
                "term": str(feature_names[idx]),
                "contribution": round(float(contributions[idx]) * 100, 2),
            }
            for idx in top_indices
            if contributions[idx] > 0
        ]

    def generate_insights(
        self,
        raw_resume: str,
        sections: dict[str, str],
        cosine_score: float,
        skill_match_pct: float,
        matched_skills: list[str],
        missing_skills: list[str],
        predicted_role: str,
    ) -> dict[str, list[str]]:
        """Generate structured strengths, weaknesses, and improvement suggestions."""
        strengths: list[str] = []
        weaknesses: list[str] = []
        suggestions: list[str] = []

        # Strengths
        if matched_skills:
            strengths.append(
                f"Strong alignment on {len(matched_skills)} required skill(s): "
                f"{', '.join(matched_skills[:6])}."
            )
        if cosine_score >= 40:
            strengths.append(
                f"High overall vocabulary alignment ({cosine_score}% TF-IDF Cosine Similarity) with the job description."
            )
        if "projects" in sections and "experience" in sections:
            strengths.append("Well-structured resume with both Experience and Projects sections.")
        if re.search(r"\b\d+%|\b\d+\+?\s*(years?|yrs?)\b", raw_resume.lower()):
            strengths.append("Includes quantified metrics or years of experience.")

        # Weaknesses
        if missing_skills:
            weaknesses.append(
                f"Missing {len(missing_skills)} skill(s) requested in the job description: "
                f"{', '.join(missing_skills[:6])}."
            )
        if cosine_score < 25:
            weaknesses.append(
                f"Low TF-IDF Cosine Similarity ({cosine_score}%): resume phrasing differs significantly from the JD."
            )
        for required_sec in ("education", "experience", "projects", "skills"):
            if required_sec not in sections:
                weaknesses.append(f"No clear '{required_sec.title()}' section header detected.")

        # Suggestions
        if missing_skills:
            suggestions.append(
                f"If you have hands-on experience with {', '.join(missing_skills[:4])}, "
                "add them explicitly to your Skills and Project bullet points."
            )
        if skill_match_pct < 70:
            suggestions.append(
                "Mirror key domain terminology from the job description naturally in your summary and experience bullets."
            )
        if not re.search(r"\d+%", raw_resume):
            suggestions.append(
                "Quantify your impact where possible (e.g., 'Improved API latency by 35%' or 'Built 3 production modules')."
            )
        if not suggestions:
            suggestions.append(
                f"Your resume is well-tailored for {predicted_role}. Double-check project links and measurable outcomes."
            )

        return {
            "strengths": strengths,
            "weaknesses": weaknesses,
            "suggestions": suggestions,
        }

    def audit_resume_sentences(self, raw_resume: str, jd_nlp: str) -> dict[str, list[dict]]:
        """Score individual resume lines/bullets against the JD using TF-IDF Cosine Similarity."""
        jd_vec = self.vectorizer.transform([jd_nlp])
        scored_lines: list[dict] = []

        for raw_line in raw_resume.splitlines():
            line = raw_line.strip(" -•*\t")
            if len(line) < 25 or len(line.split()) < 4:
                continue
            line_nlp = self._preprocess(line)
            if not line_nlp:
                continue
            line_vec = self.vectorizer.transform([line_nlp])
            sim = float(cosine_similarity(line_vec, jd_vec)[0][0]) * 100
            scored_lines.append({"text": line[:180], "score": round(sim, 1)})

        strongest = sorted(
            [item for item in scored_lines if item["score"] > 0],
            key=lambda x: x["score"],
            reverse=True,
        )[:3]
        weak = [item for item in scored_lines if item["score"] == 0.0][:3]
        return {"strongest_lines": strongest, "weak_lines": weak}

    def build_action_plan(
        self,
        missing_required: list[str],
        missing_preferred: list[str],
        sections: dict[str, str],
        experience_met: bool,
        resume_years: float | None,
        jd_min_years: float | None,
        raw_resume: str,
    ) -> list[dict]:
        """Build concrete 'Where & How to Fix' steps with copyable bullet examples."""
        plan: list[dict] = []

        if missing_required:
            plan.append({
                "priority": "Critical",
                "target_section": "Technical Skills",
                "title": f"Add {len(missing_required)} missing required skill(s)",
                "missing_items": missing_required,
                "instruction": (
                    "Place these directly in your Skills section so ATS keyword filters detect them immediately "
                    "(only include tools you can speak about in an interview)."
                ),
                "example_text": f"Core Skills: {', '.join(s.title() for s in missing_required[:6])}",
            })

            # Pick the top missing skill that has a concrete bullet template
            sample_skill = next(
                (s for s in missing_required if s in SKILL_BULLET_TEMPLATES),
                missing_required[0],
            )
            example_bullet = SKILL_BULLET_TEMPLATES.get(
                sample_skill,
                f"Applied {sample_skill.title()} in a production/academic project to deliver measurable improvements.",
            )
            target_proj = "Projects or Experience"
            plan.append({
                "priority": "Critical",
                "target_section": target_proj,
                "title": f"Prove '{sample_skill}' with an action bullet",
                "missing_items": [sample_skill],
                "instruction": (
                    f"Listing '{sample_skill}' only in Skills isn't enough—recruiters look for proof inside your "
                    "Experience or Projects bullets. Add a quantified bullet like this:"
                ),
                "example_text": example_bullet,
            })

        for sec in ("projects", "experience", "summary"):
            if sec not in sections:
                plan.append({
                    "priority": "High",
                    "target_section": f"Add '{sec.title()}' Section",
                    "title": f"Missing '{sec.title()}' section header",
                    "missing_items": [],
                    "instruction": (
                        f"Add a clear '{sec.title()}' heading near the top/middle of your resume so both ATS parsers "
                        "and recruiters can scan your background quickly."
                    ),
                    "example_text": (
                        "PROJECTS\n• Smart Resume Screener — Built with Python, Scikit-learn, and FastAPI; achieved 90% role classification accuracy."
                        if sec == "projects"
                        else f"{sec.upper()}\n• Highlight 2–3 key outcomes matching the target job description."
                    ),
                })

        if not experience_met and jd_min_years is not None:
            plan.append({
                "priority": "High",
                "target_section": "Summary & Experience",
                "title": f"Bridge experience gap ({resume_years or 0} yrs vs {jd_min_years}+ yrs JD)",
                "missing_items": [],
                "instruction": (
                    "Your resume states fewer years than the JD requests. Highlight internships, freelance work, "
                    "open-source contributions, and production-grade projects right in your Summary."
                ),
                "example_text": "Delivered production-ready APIs and ML pipelines across internships and end-to-end deployed projects.",
            })

        if missing_preferred:
            plan.append({
                "priority": "Recommended",
                "target_section": "Skills / Projects (Bonus)",
                "title": f"Optional nice-to-have skills ({len(missing_preferred)})",
                "missing_items": missing_preferred,
                "instruction": "If you have familiarity with any of these bonus skills, add them to stand out from other applicants.",
                "example_text": f"Additional Tools: {', '.join(s.title() for s in missing_preferred[:5])}",
            })

        if not re.search(r"\d+%", raw_resume):
            plan.append({
                "priority": "Recommended",
                "target_section": "Experience / Projects Bullets",
                "title": "Add quantified metrics (% / numbers)",
                "missing_items": [],
                "instruction": "Resumes with measurable numbers (latency reduced by 30%, 5k+ users, 90% accuracy) rank higher with recruiters.",
                "example_text": "Optimized database queries and API caching, reducing average response time by 35%.",
            })

        return plan

    def compute_shortlist_verdict(
        self,
        overall_match: float,
        raw_resume: str,
        raw_jd: str,
        missing_required: list[str],
        missing_skills: list[str],
        experience_met: bool,
        jd_all: set[str],
        req_set: set[str],
        pref_set: set[str],
        resume_all: set[str],
    ) -> dict:
        """Compute selection chance tier and simulate score if missing skills are added."""
        chance = overall_match
        if not experience_met:
            chance = max(10.0, chance - 12.0)
        chance = round(min(98.0, max(5.0, chance)), 1)

        def _tier(score: float) -> str:
            if score >= 80:
                return "Strong Fit"
            if score >= 65:
                return "Competitive"
            if score >= 40:
                return "Borderline"
            return "Low"

        # Counterfactual What-If simulation: add missing required skills (or top 4 missing)
        skills_to_add = missing_required if missing_required else missing_skills[:4]
        if skills_to_add:
            sim_resume = f"{raw_resume}\nSkills: {' '.join(skills_to_add)}"
            sim_resume_nlp = self._preprocess(sim_resume)
            jd_nlp = self._preprocess(raw_jd)
            sim_cos = self.compute_cosine_similarity(sim_resume_nlp, jd_nlp)
            sim_sem, _ = self.compute_semantic_similarity(sim_resume_nlp, jd_nlp)
            sim_resume_all = resume_all | set(skills_to_add)
            total_w = len(req_set) * 1.0 + len(pref_set) * 0.5
            matched_w = len(sim_resume_all & req_set) * 1.0 + len(sim_resume_all & pref_set) * 0.5
            sim_skill_pct = round((matched_w / total_w) * 100, 1) if total_w > 0 else 0.0
            potential_score = round(
                0.30 * sim_cos + 0.20 * sim_sem + 0.50 * sim_skill_pct, 1
            ) if jd_all else round(0.60 * sim_cos + 0.40 * sim_sem, 1)
        else:
            potential_score = overall_match

        blockers: list[str] = []
        if missing_required:
            blockers.append(f"{len(missing_required)} required skill(s) missing: {', '.join(missing_required[:5])}")
        if not experience_met:
            blockers.append("Resume years of experience is below the JD target.")
        if overall_match < 45:
            blockers.append("Low keyword & topic alignment with the job description.")

        return {
            "selection_chance_pct": chance,
            "tier": _tier(chance),
            "potential_score_pct": round(max(overall_match, potential_score), 1),
            "potential_tier": _tier(max(overall_match, potential_score)),
            "simulated_skills_added": skills_to_add[:6],
            "top_blockers": blockers,
        }

    def analyze(self, raw_resume: str, raw_jd: str) -> dict:
        """Run full analysis: parsing, skill extraction, role prediction, matching, and insights."""
        sections = extract_sections(raw_resume)
        resume_skills = extract_skills(raw_resume, self.taxonomy)
        jd_skills = extract_skills(raw_jd, self.taxonomy)
        jd_tiers = extract_jd_skill_tiers(raw_jd, self.taxonomy)

        resume_all = set(resume_skills["technical_skills"] + resume_skills["soft_skills"])
        req_set = set(jd_tiers["required_skills"])
        pref_set = set(jd_tiers["preferred_skills"])
        jd_all = req_set | pref_set

        matched_skills = sorted(resume_all & jd_all)
        missing_required = sorted(req_set - resume_all)
        missing_preferred = sorted(pref_set - resume_all)
        missing_skills = sorted(jd_all - resume_all)

        # Weighted Skill Match: Required skills = 1.0 weight, Preferred skills = 0.5 weight
        total_weight = len(req_set) * 1.0 + len(pref_set) * 0.5
        matched_weight = len(resume_all & req_set) * 1.0 + len(resume_all & pref_set) * 0.5
        skill_match_pct = (
            round((matched_weight / total_weight) * 100, 1) if total_weight > 0 else 0.0
        )

        resume_nlp = self._preprocess(raw_resume)
        jd_nlp = self._preprocess(raw_jd)

        predictions = self.predict_job_category(resume_nlp, top_k=3)
        cosine_score = self.compute_cosine_similarity(resume_nlp, jd_nlp)
        semantic_score, semantic_method = self.compute_semantic_similarity(
            resume_nlp, jd_nlp, raw_resume=raw_resume, raw_jd=raw_jd
        )
        top_matching_keywords = self.get_top_matching_terms(resume_nlp, jd_nlp, top_k=8)

        # Weighted overall match: combine exact TF-IDF + LSA Semantic + Skill Overlap
        overall_match = (
            round(0.30 * cosine_score + 0.20 * semantic_score + 0.50 * skill_match_pct, 1)
            if jd_all
            else round(0.60 * cosine_score + 0.40 * semantic_score, 1)
        )

        insights = self.generate_insights(
            raw_resume=raw_resume,
            sections=sections,
            cosine_score=cosine_score,
            skill_match_pct=skill_match_pct,
            matched_skills=matched_skills,
            missing_skills=missing_skills,
            predicted_role=predictions[0]["category"],
        )

        resume_years = extract_experience_years(raw_resume)
        jd_min_years = extract_experience_years(raw_jd)
        experience_met = (
            True
            if jd_min_years is None
            else (resume_years is not None and resume_years >= jd_min_years)
        )
        resume_degrees = extract_education_degrees(raw_resume)
        jd_degrees = extract_education_degrees(raw_jd)

        shortlist_verdict = self.compute_shortlist_verdict(
            overall_match=overall_match,
            raw_resume=raw_resume,
            raw_jd=raw_jd,
            missing_required=missing_required,
            missing_skills=missing_skills,
            experience_met=experience_met,
            jd_all=jd_all,
            req_set=req_set,
            pref_set=pref_set,
            resume_all=resume_all,
        )
        action_plan = self.build_action_plan(
            missing_required=missing_required,
            missing_preferred=missing_preferred,
            sections=sections,
            experience_met=experience_met,
            resume_years=resume_years,
            jd_min_years=jd_min_years,
            raw_resume=raw_resume,
        )
        sentence_audit = self.audit_resume_sentences(raw_resume, jd_nlp)
        ats_breakdown = compute_ats_breakdown(
            raw_resume=raw_resume,
            sections=sections,
            skill_match_pct=skill_match_pct,
            cosine_score=cosine_score,
            experience_met=experience_met,
            resume_years=resume_years,
            resume_degrees=resume_degrees,
        )
        job_recommendations = recommend_job_roles(resume_all, predictions)
        career_roadmap = build_career_roadmap(missing_required, missing_preferred)
        interview_prep = generate_interview_questions(resume_all)
        career_profile = build_career_profile(
            resume_years=resume_years,
            job_recommendations=job_recommendations,
            predicted_roles=predictions,
            resume_skills_count=len(resume_all),
        )

        return {
            "overall_match_score": overall_match,
            "cosine_similarity_score": cosine_score,
            "semantic_similarity_score": semantic_score,
            "semantic_method": semantic_method,
            "skill_match_score": skill_match_pct,
            "candidate_name": extract_candidate_name(raw_resume),
            "certifications": extract_certifications(sections, raw_resume),
            "career_profile": career_profile,
            "ats_breakdown": ats_breakdown,
            "job_recommendations": job_recommendations,
            "career_roadmap": career_roadmap,
            "interview_prep": interview_prep,
            "shortlist_verdict": shortlist_verdict,
            "action_plan": action_plan,
            "sentence_audit": sentence_audit,
            "predicted_roles": predictions,
            "resume_skills": resume_skills,
            "jd_skills": jd_skills,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "missing_required_skills": missing_required,
            "missing_preferred_skills": missing_preferred,
            "top_matching_keywords": top_matching_keywords,
            "eligibility": {
                "resume_years": resume_years,
                "jd_min_years": jd_min_years,
                "experience_met": experience_met,
                "resume_degrees": resume_degrees,
                "jd_degrees": jd_degrees,
            },
            "entities": extract_contact_entities(raw_resume),
            "sections_found": list(sections.keys()),
            "insights": insights,
        }


if __name__ == "__main__":
    sample_resume = """
    John Doe
    Summary
    Python & Machine Learning Engineer with 2 years of experience building NLP pipelines.

    Technical Skills
    Python, Pandas, NumPy, Scikit-learn, SQL, Git, Docker, FastAPI, Communication

    Experience
    Data Analyst at Acme Corp
    - Built customer churn classification models using Logistic Regression and Random Forest.
    - Improved reporting speed by 40% using SQL and Python automation.

    Projects
    Smart Resume Screener: Implemented TF-IDF and Cosine Similarity for job matching.

    Education
    B.Tech in Computer Science
    """

    sample_jd = """
    We are hiring a Data Scientist / ML Engineer.
    Required Skills:
    - Strong proficiency in Python, Pandas, Scikit-learn, SQL, and NLP.
    - Experience with TensorFlow or PyTorch, Docker, AWS, and Kubernetes.
    - Good communication and problem solving skills.
    """

    engine = ResumeIntelligenceEngine()
    report = engine.analyze(sample_resume, sample_jd)

    print("=== SMART RESUME INTELLIGENCE REPORT ===")
    print(f"Overall Match Score:     {report['overall_match_score']}%")
    print(f"TF-IDF Cosine Sim:       {report['cosine_similarity_score']}%")
    print(f"Skill Overlap Score:     {report['skill_match_score']}%")
    print(f"Predicted Top Roles:     {report['predicted_roles']}")
    print(f"Sections Detected:       {report['sections_found']}")
    print(f"Matched Skills:          {report['matched_skills']}")
    print(f"Missing Skills:          {report['missing_skills']}")
    print("\nInsights:")
    for k, items in report["insights"].items():
        print(f"  {k.upper()}:")
        for item in items:
            print(f"    - {item}")
