import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Briefcase,
  Code2,
  Target,
  Clock,
  FolderGit2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Plus,
  X,
} from "lucide-react";
import {
  fetchCareerProfile,
  generateCareerRoadmap,
  saveCareerProfile,
} from "../services/api";

const EDUCATION_LEVELS = ["10th", "12th", "Diploma", "BCA", "B.Tech", "MCA", "Other"];
const CAREER_STATUSES = [
  "Student",
  "Fresher",
  "Intern",
  "Working Professional",
  "Career Switcher",
];

const SKILL_CATALOG = {
  Programming: ["Java", "Python", "JavaScript", "C++"],
  Frontend: ["HTML", "CSS", "React", "TypeScript"],
  Backend: ["Node.js", "Express", "REST APIs"],
  Database: ["MongoDB", "MySQL", "PostgreSQL"],
  "Computer Science": ["DSA", "DBMS", "Operating Systems", "Computer Networks", "OOP"],
  Tools: ["Git", "GitHub", "Docker", "Postman"],
};

const TARGET_ROLES = [
  "Software Development Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "MERN Stack Developer",
  "Java Developer",
  "Python Developer",
  "Data Analyst",
  "Data Scientist",
  "Machine Learning Engineer",
  "AI Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Cybersecurity Engineer",
  "Mobile App Developer",
  "QA Automation Engineer",
];

const PREFERRED_LANGUAGES = ["Java", "Python", "JavaScript", "C++"];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LEARNING_STYLES = ["Hands-on Projects", "Video & Guided", "Reading & Docs", "Mixed"];
const DIFFICULTIES = ["Beginner-Friendly", "Balanced", "Challenging"];

const STEPS = [
  { id: 1, label: "Background", icon: GraduationCap },
  { id: 2, label: "Skills", icon: Code2 },
  { id: 3, label: "Career Goal", icon: Target },
  { id: 4, label: "Preferences", icon: Clock },
  { id: 5, label: "Experience", icon: FolderGit2 },
];

export default function CareerSetupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState("");
  const [detectedSkills, setDetectedSkills] = useState([]);
  const [resumes, setResumes] = useState([]);

  // Form state
  const [education, setEducation] = useState({
    level: "B.Tech",
    field: "Computer Science",
    institution: "",
    graduationYear: "",
  });
  const [careerStatus, setCareerStatus] = useState("Student");
  const [selectedSkills, setSelectedSkills] = useState([]); // [{ skillName, category, selfLevel }]
  const [targetRole, setTargetRole] = useState("MERN Stack Developer");
  const [customTargetRole, setCustomTargetRole] = useState("");
  const [useCustomRole, setUseCustomRole] = useState(false);
  const [learningPreferences, setLearningPreferences] = useState({
    dailyHours: 2,
    preferredDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    targetMonths: 3,
    preferredLanguage: "Java",
    learningStyle: "Mixed",
    preferredDifficulty: "Balanced",
  });
  const [careerPreferences, setCareerPreferences] = useState({
    targetIndustry: "Product Tech",
    targetCompanies: [],
    preferredStack: [],
    careerObjectives: "",
  });
  const [companyInput, setCompanyInput] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState({
    existingProjects: [],
    internshipExperience: "",
    certifications: [],
    githubUrl: "",
    portfolioUrl: "",
    resumeId: "",
  });
  const [projectInput, setProjectInput] = useState("");
  const [certInput, setCertInput] = useState("");

  useEffect(() => {
    fetchCareerProfile()
      .then((res) => {
        setDetectedSkills(res.detectedResumeSkills || []);
        setResumes(res.resumes || []);
        const p = res.profile;
        if (p) {
          if (p.education?.level) setEducation((prev) => ({ ...prev, ...p.education }));
          if (p.careerStatus) setCareerStatus(p.careerStatus);
          if (p.selfAssessedSkills?.length) setSelectedSkills(p.selfAssessedSkills);
          if (p.customTargetRole) {
            setUseCustomRole(true);
            setCustomTargetRole(p.customTargetRole);
          } else if (p.targetRole) {
            setTargetRole(p.targetRole);
          }
          if (p.learningPreferences?.dailyHours) {
            setLearningPreferences((prev) => ({ ...prev, ...p.learningPreferences }));
          }
          if (p.careerPreferences) {
            setCareerPreferences((prev) => ({ ...prev, ...p.careerPreferences }));
          }
          if (p.additionalInfo) {
            setAdditionalInfo((prev) => ({
              ...prev,
              ...p.additionalInfo,
              resumeId: p.additionalInfo.resumeId || "",
            }));
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleSkill = (skillName, category) => {
    setSelectedSkills((prev) => {
      const exists = prev.find((s) => s.skillName === skillName);
      if (exists) return prev.filter((s) => s.skillName !== skillName);
      return [...prev, { skillName, category, selfLevel: "Beginner" }];
    });
  };

  const setSkillLevel = (skillName, selfLevel) => {
    setSelectedSkills((prev) =>
      prev.map((s) => (s.skillName === skillName ? { ...s, selfLevel } : s))
    );
  };

  const importResumeSkills = () => {
    const existingNames = new Set(selectedSkills.map((s) => s.skillName.toLowerCase()));
    const additions = [];
    for (const raw of detectedSkills) {
      if (!existingNames.has(raw.toLowerCase())) {
        additions.push({ skillName: raw, category: "From Resume", selfLevel: "Intermediate" });
      }
    }
    if (additions.length > 0) {
      setSelectedSkills((prev) => [...prev, ...additions]);
    }
  };

  const toggleDay = (day) => {
    setLearningPreferences((prev) => {
      const has = prev.preferredDays.includes(day);
      const nextDays = has
        ? prev.preferredDays.filter((d) => d !== day)
        : [...prev.preferredDays, day];
      return { ...prev, preferredDays: nextDays.length ? nextDays : [day] };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await saveCareerProfile({
        education,
        careerStatus,
        targetRole: useCustomRole ? customTargetRole || "Software Engineer" : targetRole,
        customTargetRole: useCustomRole ? customTargetRole : "",
        selfAssessedSkills: selectedSkills,
        learningPreferences,
        careerPreferences,
        additionalInfo: {
          ...additionalInfo,
          resumeId: additionalInfo.resumeId || null,
        },
      });
      setSavedSuccess(true);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to save Career Profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateNow = async () => {
    setSaving(true);
    setError("");
    try {
      await generateCareerRoadmap(
        useCustomRole ? customTargetRole || "Software Engineer" : targetRole
      );
      navigate("/roadmap");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to generate roadmap.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-16 rounded-2xl bg-white border border-[#E7E7F5] animate-pulse" />
        <div className="h-96 rounded-2xl bg-white border border-[#E7E7F5] animate-pulse" />
      </div>
    );
  }

  if (savedSuccess) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-[#E7E7F5] bg-white p-8 shadow-[0_4px_20px_rgba(17,21,47,0.03)] text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#15162B]">Career Profile Saved!</h2>
          <p className="text-sm text-[#85869B] mt-1">
            Next, take a quick role-specific Readiness Assessment so we can verify your skill levels and tailor your roadmap accurately.
          </p>
        </div>
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/assessments")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461BC9] transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Take Initial Skill Assessment (Recommended)
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleGenerateNow}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E7E7F5] bg-white px-5 py-2.5 text-xs font-semibold text-[#15162B] hover:border-[#5525E8]/40 transition cursor-pointer disabled:opacity-60"
          >
            {saving ? "Generating..." : "Skip & Generate Roadmap"}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#15162B]">Career Profile Setup</h1>
          <p className="text-xs sm:text-sm text-[#85869B] mt-1">
            Tell us about your background, skills, and goals to build a personalized Career Roadmap.
          </p>
        </div>
        <span className="rounded-full bg-[#EFEFFF] border border-[#E7E7F5] px-3 py-1 text-xs font-semibold text-[#5525E8]">
          Step {step} of {STEPS.length}
        </span>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map(({ id, label, icon: Icon }) => {
          const active = step === id;
          const done = step > id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setStep(id)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "border-[#5525E8] bg-[#5525E8] text-white"
                  : done
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-[#E7E7F5] bg-white text-[#85869B] hover:text-[#15162B]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Card Body */}
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-6 shadow-[0_4px_20px_rgba(17,21,47,0.03)] space-y-6">
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#15162B] mb-3">A. Educational Background</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {EDUCATION_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEducation((p) => ({ ...p, level: lvl }))}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      education.level === lvl
                        ? "border-[#5525E8] bg-[#EFEFFF] text-[#5525E8]"
                        : "border-[#E7E7F5] text-[#15162B] hover:border-[#5525E8]/40"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                <input
                  type="text"
                  placeholder="Field / Stream (e.g. Computer Science)"
                  value={education.field}
                  onChange={(e) => setEducation((p) => ({ ...p, field: e.target.value }))}
                  className="rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
                />
                <input
                  type="text"
                  placeholder="College / School Name"
                  value={education.institution}
                  onChange={(e) => setEducation((p) => ({ ...p, institution: e.target.value }))}
                  className="rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
                />
                <input
                  type="text"
                  placeholder="Graduation Year (e.g. 2026)"
                  value={education.graduationYear}
                  onChange={(e) => setEducation((p) => ({ ...p, graduationYear: e.target.value }))}
                  className="rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
                />
              </div>
            </div>

            <div>
              <h2 className="text-base font-bold text-[#15162B] mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#5525E8]" />
                B. Current Career Status
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CAREER_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setCareerStatus(st)}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      careerStatus === st
                        ? "border-[#5525E8] bg-[#EFEFFF] text-[#5525E8]"
                        : "border-[#E7E7F5] text-[#15162B] hover:border-[#5525E8]/40"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#15162B]">C. Current Technical Skills</h2>
                <p className="text-xs text-[#85869B]">
                  Select skills you know and assign your self-assessed level. We will verify these in the assessment.
                </p>
              </div>
              {detectedSkills.length > 0 && (
                <button
                  type="button"
                  onClick={importResumeSkills}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#5525E8]/30 bg-[#EFEFFF] px-3 py-1.5 text-xs font-semibold text-[#5525E8] hover:bg-[#5525E8] hover:text-white transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Import {detectedSkills.length} Resume Skills
                </button>
              )}
            </div>

            <div className="space-y-4">
              {Object.entries(SKILL_CATALOG).map(([category, items]) => (
                <div key={category} className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#85869B]">
                    {category}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {items.map((skill) => {
                      const found = selectedSkills.find((s) => s.skillName === skill);
                      return (
                        <div
                          key={skill}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            found
                              ? "border-[#5525E8] bg-[#EFEFFF] text-[#5525E8]"
                              : "border-[#E7E7F5] bg-white text-[#15162B]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleSkill(skill, category)}
                            className="cursor-pointer"
                          >
                            {skill}
                          </button>
                          {found && (
                            <select
                              value={found.selfLevel}
                              onChange={(e) => setSkillLevel(skill, e.target.value)}
                              className="ml-1 rounded-lg bg-white border border-[#E7E7F5] px-1.5 py-0.5 text-[11px] text-[#15162B] focus:outline-none"
                            >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Advanced">Advanced</option>
                            </select>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#15162B]">D. Career Goals</h2>
            <p className="text-xs text-[#85869B]">
              Choose your target job role or enter a custom career goal.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {TARGET_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setUseCustomRole(false);
                    setTargetRole(role);
                  }}
                  className={`rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition cursor-pointer ${
                    !useCustomRole && targetRole === role
                      ? "border-[#5525E8] bg-[#EFEFFF] text-[#5525E8]"
                      : "border-[#E7E7F5] text-[#15162B] hover:border-[#5525E8]/40"
                  }`}
                >
                  {role}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setUseCustomRole(true)}
                className={`rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition cursor-pointer ${
                  useCustomRole
                    ? "border-[#5525E8] bg-[#EFEFFF] text-[#5525E8]"
                    : "border-dashed border-[#E7E7F5] text-[#85869B] hover:text-[#15162B]"
                }`}
              >
                + Custom Career Goal
              </button>
            </div>
            {useCustomRole && (
              <input
                type="text"
                placeholder="Enter your custom target role (e.g. Cloud Security Engineer)"
                value={customTargetRole}
                onChange={(e) => setCustomTargetRole(e.target.value)}
                className="w-full rounded-xl border border-[#5525E8] px-4 py-2.5 text-xs text-[#15162B] focus:outline-none"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1">
                  Target Industry
                </label>
                <input
                  type="text"
                  value={careerPreferences.targetIndustry}
                  onChange={(e) =>
                    setCareerPreferences((prev) => ({ ...prev, targetIndustry: e.target.value }))
                  }
                  placeholder="e.g. Product Tech, FinTech, SaaS"
                  className="w-full rounded-xl border border-[#E7E7F5] px-3 py-2 text-xs text-[#15162B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1">
                  Preferred Coding Language
                </label>
                <select
                  value={learningPreferences.preferredLanguage}
                  onChange={(e) =>
                    setLearningPreferences((prev) => ({
                      ...prev,
                      preferredLanguage: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#E7E7F5] px-3 py-2 text-xs text-[#15162B]"
                >
                  {PREFERRED_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-1">
                Target Companies (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={companyInput}
                  onChange={(e) => setCompanyInput(e.target.value)}
                  placeholder="e.g. Amazon, Flipkart, TCS Digital"
                  className="flex-1 rounded-xl border border-[#E7E7F5] px-3 py-2 text-xs text-[#15162B]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const v = companyInput.trim();
                    if (!v) return;
                    setCareerPreferences((prev) => ({
                      ...prev,
                      targetCompanies: [...new Set([...(prev.targetCompanies || []), v])],
                    }));
                    setCompanyInput("");
                  }}
                  className="rounded-xl border border-[#E7E7F5] px-3 py-2 text-xs font-semibold text-[#15162B]"
                >
                  Add
                </button>
              </div>
              {careerPreferences.targetCompanies?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {careerPreferences.targetCompanies.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[11px] text-[#15162B]"
                    >
                      {c}
                      <button
                        type="button"
                        onClick={() =>
                          setCareerPreferences((prev) => ({
                            ...prev,
                            targetCompanies: prev.targetCompanies.filter((x) => x !== c),
                          }))
                        }
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-1">
                Career Objectives
              </label>
              <textarea
                rows={2}
                value={careerPreferences.careerObjectives}
                onChange={(e) =>
                  setCareerPreferences((prev) => ({ ...prev, careerObjectives: e.target.value }))
                }
                placeholder="e.g. Crack an SDE-1 product role within 4 months with strong DSA & system design."
                className="w-full rounded-xl border border-[#E7E7F5] p-3 text-xs text-[#15162B]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-base font-bold text-[#15162B]">E. Learning Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Daily Available Learning Hours ({learningPreferences.dailyHours} hrs/day)
                </label>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={learningPreferences.dailyHours}
                  onChange={(e) =>
                    setLearningPreferences((p) => ({ ...p, dailyHours: Number(e.target.value) }))
                  }
                  className="w-full accent-[#5525E8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Target Completion Period (Months)
                </label>
                <select
                  value={learningPreferences.targetMonths}
                  onChange={(e) =>
                    setLearningPreferences((p) => ({ ...p, targetMonths: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
                >
                  {[1, 2, 3, 4, 6, 9, 12].map((m) => (
                    <option key={m} value={m}>
                      {m} {m === 1 ? "month" : "months"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-2">
                Preferred Learning Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const active = learningPreferences.preferredDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "border-[#5525E8] bg-[#5525E8] text-white"
                          : "border-[#E7E7F5] text-[#85869B]"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Learning Style
                </label>
                <select
                  value={learningPreferences.learningStyle}
                  onChange={(e) =>
                    setLearningPreferences((p) => ({ ...p, learningStyle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B]"
                >
                  {LEARNING_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Preferred Difficulty
                </label>
                <select
                  value={learningPreferences.preferredDifficulty}
                  onChange={(e) =>
                    setLearningPreferences((p) => ({ ...p, preferredDifficulty: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B]"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-base font-bold text-[#15162B]">F. Additional Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                placeholder="GitHub Profile URL (https://github.com/...)"
                value={additionalInfo.githubUrl}
                onChange={(e) => setAdditionalInfo((p) => ({ ...p, githubUrl: e.target.value }))}
                className="rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
              />
              <input
                type="url"
                placeholder="Portfolio URL (optional)"
                value={additionalInfo.portfolioUrl}
                onChange={(e) =>
                  setAdditionalInfo((p) => ({ ...p, portfolioUrl: e.target.value }))
                }
                className="rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Internship Experience (if any)"
              value={additionalInfo.internshipExperience}
              onChange={(e) =>
                setAdditionalInfo((p) => ({ ...p, internshipExperience: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B] focus:outline-none focus:border-[#5525E8]"
            />

            {/* Existing Projects */}
            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                Existing Projects
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add project title (e.g. E-Commerce MERN App)"
                  value={projectInput}
                  onChange={(e) => setProjectInput(e.target.value)}
                  className="flex-1 rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!projectInput.trim()) return;
                    setAdditionalInfo((p) => ({
                      ...p,
                      existingProjects: [...p.existingProjects, projectInput.trim()],
                    }));
                    setProjectInput("");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#EFEFFF] px-3 py-2 text-xs font-semibold text-[#5525E8] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {additionalInfo.existingProjects.map((proj, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F7FF] border border-[#E7E7F5] px-3 py-1 text-xs text-[#15162B]"
                  >
                    {proj}
                    <button
                      type="button"
                      onClick={() =>
                        setAdditionalInfo((p) => ({
                          ...p,
                          existingProjects: p.existingProjects.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[#85869B] hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                Certifications
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add certification (e.g. AWS Cloud Practitioner)"
                  value={certInput}
                  onChange={(e) => setCertInput(e.target.value)}
                  className="flex-1 rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!certInput.trim()) return;
                    setAdditionalInfo((p) => ({
                      ...p,
                      certifications: [...p.certifications, certInput.trim()],
                    }));
                    setCertInput("");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#EFEFFF] px-3 py-2 text-xs font-semibold text-[#5525E8] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {additionalInfo.certifications.map((cert, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F7FF] border border-[#E7E7F5] px-3 py-1 text-xs text-[#15162B]"
                  >
                    {cert}
                    <button
                      type="button"
                      onClick={() =>
                        setAdditionalInfo((p) => ({
                          ...p,
                          certifications: p.certifications.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[#85869B] hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Resume selection */}
            {resumes.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#15162B] mb-1.5">
                  Link Existing Resume
                </label>
                <select
                  value={additionalInfo.resumeId}
                  onChange={(e) =>
                    setAdditionalInfo((p) => ({ ...p, resumeId: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E7E7F5] px-3.5 py-2 text-xs text-[#15162B]"
                >
                  <option value="">None selected</option>
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.fileName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-[#E7E7F5]">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E7F5] px-4 py-2 text-xs font-semibold text-[#15162B] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Previous
          </button>

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#461BC9] transition cursor-pointer"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#461BC9] transition cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? "Saving Profile..." : "Save Career Profile"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
