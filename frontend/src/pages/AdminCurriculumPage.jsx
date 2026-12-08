import { useEffect, useState } from "react";
import { ShieldCheck, Plus, Eye, EyeOff, BookOpen, Code2, Lock } from "lucide-react";
import {
  fetchAdminCurriculum,
  saveAdminProblem,
  saveAdminTopic,
  toggleAdminTopicPublish,
} from "../services/api";

export default function AdminCurriculumPage() {
  const [data, setData] = useState({ topics: [], problems: [], roles: [] });
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Topic form
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Data Structures & Algorithms");
  const [skillTag, setSkillTag] = useState("DSA");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [summary, setSummary] = useState("");
  const [javaCode, setJavaCode] = useState("");

  // Problem form
  const [probTitle, setProbTitle] = useState("");
  const [probTopicSlug, setProbTopicSlug] = useState("arrays");
  const [probDifficulty, setProbDifficulty] = useState("Medium");
  const [probStatement, setProbStatement] = useState("");
  const [probUrl, setProbUrl] = useState("");

  const loadCurriculum = () => {
    setLoading(true);
    setError("");
    fetchAdminCurriculum()
      .then((res) => {
        setData(res);
        setForbidden(false);
      })
      .catch((err) => {
        if (err?.response?.status === 403) {
          setForbidden(true);
        } else {
          setError(err?.response?.data?.message || err.message || "Failed to load admin curriculum.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCurriculum();
  }, []);

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    try {
      await saveAdminTopic({ title, subject, skillTag, difficulty, summary, javaCode });
      setStatusMsg(`Saved topic "${title}".`);
      setTitle("");
      setSummary("");
      setJavaCode("");
      loadCurriculum();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to save topic.");
    }
  };

  const handleSaveProblem = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    try {
      await saveAdminProblem({
        title: probTitle,
        topicSlug: probTopicSlug,
        difficulty: probDifficulty,
        statement: probStatement,
        externalUrl: probUrl,
      });
      setStatusMsg(`Added problem "${probTitle}".`);
      setProbTitle("");
      setProbStatement("");
      setProbUrl("");
      loadCurriculum();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to save problem.");
    }
  };

  const handleTogglePublish = async (slug) => {
    try {
      await toggleAdminTopicPublish(slug);
      loadCurriculum();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to toggle publish state.");
    }
  };

  if (loading) {
    return <div className="h-48 rounded-2xl bg-[#17191C] border border-[#23252A] animate-pulse" />;
  }

  if (forbidden) {
    return (
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-10 text-center space-y-3">
        <Lock className="w-10 h-10 text-[#D4A853] mx-auto" />
        <h1 className="text-xl font-bold text-white">Admin Access Required</h1>
        <p className="text-xs text-[#8E929B] max-w-md mx-auto">
          Only users with `role: "admin"` in MongoDB can manage and publish verified curriculum
          topics and problems.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#F3F4F6]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#D4A853]" />
            Admin Curriculum Management
          </h1>
          <p className="text-xs text-[#8E929B] mt-0.5">
            Create, edit, publish/unpublish verified curriculum topics, Java code, and problems.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="rounded-lg bg-[#17191C] border border-[#23252A] px-3 py-1.5">
            Topics: <strong>{data.topics?.length || 0}</strong>
          </span>
          <span className="rounded-lg bg-[#17191C] border border-[#23252A] px-3 py-1.5">
            Problems: <strong>{data.problems?.length || 0}</strong>
          </span>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-300">
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-800/60 bg-rose-950/40 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Add / Update Topic */}
        <form
          onSubmit={handleSaveTopic}
          className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#D4A853]" /> Add / Update Verified Topic
          </h2>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Topic Title (e.g. Dynamic Programming)"
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              required
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            />
            <input
              required
              type="text"
              value={skillTag}
              onChange={(e) => setSkillTag(e.target.value)}
              placeholder="Skill Tag"
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Concept summary..."
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] p-3 text-xs text-white"
          />
          <textarea
            rows={3}
            value={javaCode}
            onChange={(e) => setJavaCode(e.target.value)}
            placeholder="Primary Java implementation..."
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] p-3 text-xs font-mono text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Save Topic
          </button>
        </form>

        {/* Add Problem */}
        <form
          onSubmit={handleSaveProblem}
          className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#D4A853]" /> Add Practice Problem
          </h2>
          <input
            required
            type="text"
            value={probTitle}
            onChange={(e) => setProbTitle(e.target.value)}
            placeholder="Problem Title (e.g. Climbing Stairs)"
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              type="text"
              value={probTopicSlug}
              onChange={(e) => setProbTopicSlug(e.target.value)}
              placeholder="Topic Slug (e.g. arrays)"
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            />
            <select
              value={probDifficulty}
              onChange={(e) => setProbDifficulty(e.target.value)}
              className="rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <textarea
            required
            rows={3}
            value={probStatement}
            onChange={(e) => setProbStatement(e.target.value)}
            placeholder="Problem statement..."
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] p-3 text-xs text-white"
          />
          <input
            type="text"
            value={probUrl}
            onChange={(e) => setProbUrl(e.target.value)}
            placeholder="External URL (e.g. https://leetcode.com/problems/...)"
            className="w-full rounded-xl border border-[#26282C] bg-[#111214] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Problem
          </button>
        </form>
      </div>

      {/* Topics Publish Table */}
      <div className="rounded-2xl border border-[#23252A] bg-[#17191C] p-5 space-y-3">
        <h2 className="text-sm font-bold text-white">Verified Curriculum Topics</h2>
        <div className="divide-y divide-[#23252A]">
          {(data.topics || []).map((t) => (
            <div key={t.slug} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-white">{t.title}</span>
                <span className="text-[#8E929B] ml-2">
                  ({t.subject} • {t.difficulty})
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleTogglePublish(t.slug)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  t.isPublished
                    ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60"
                    : "bg-[#202226] text-[#8E929B] border border-[#2F3238]"
                }`}
              >
                {t.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {t.isPublished ? "Published" : "Unpublished"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
