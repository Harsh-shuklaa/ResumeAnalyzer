import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, AlertCircle } from "lucide-react";
import { loginUser } from "../services/api";

export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await loginUser({ email, password });
      localStorage.setItem("smarthire_token", data.token);
      if (onAuthSuccess) onAuthSuccess(data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7FF] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E7E7F5] bg-white p-8 shadow-[0_20px_50px_rgba(85,37,232,0.08)] space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#5525E8] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-[#15162B]">SmartHire AI</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#15162B]">Welcome back</h1>
          <p className="text-xs text-[#85869B] mt-1">
            Sign in to access your resumes, career roadmap, and job tracker.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#15162B] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="harsh@example.com"
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5 text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-[#15162B]">Password</label>
              <Link to="/forgot-password" className="text-[11px] font-semibold text-[#5525E8] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5 text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5525E8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#461bc9] disabled:opacity-50 cursor-pointer transition"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#85869B]">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-[#5525E8] hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
