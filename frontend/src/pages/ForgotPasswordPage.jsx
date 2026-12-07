import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { forgotPassword, resetPassword } from "../services/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState("request"); // 'request' | 'reset' | 'done'
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRequest = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await forgotPassword(email);
      setMessage(data.message);
      if (data.resetToken) setToken(data.resetToken);
      setStep("reset");
    } catch (err) {
      setError(err.response?.data?.message || "Request failed.");
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await resetPassword({ token, newPassword });
      setMessage(data.message);
      setStep("done");
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7FF] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E7E7F5] bg-white p-8 shadow-[0_20px_50px_rgba(85,37,232,0.08)] space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#5525E8] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-[#15162B]">SmartHire AI</span>
        </div>

        <h1 className="text-xl font-bold text-[#15162B]">Reset Password</h1>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {message}
          </div>
        )}

        {step === "request" && (
          <form onSubmit={handleRequest} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5 text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5525E8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#461bc9] cursor-pointer"
            >
              Generate Reset Token <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Reset token"
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5 text-xs font-mono text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] px-3.5 py-2.5 text-sm text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#5525E8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#461bc9] cursor-pointer"
            >
              Update Password
            </button>
          </form>
        )}

        {step === "done" && (
          <Link
            to="/login"
            className="block w-full text-center rounded-xl bg-[#5525E8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#461bc9]"
          >
            Back to Sign In
          </Link>
        )}
      </div>
    </div>
  );
}
