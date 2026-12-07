import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { BrainCircuit, Menu, X } from "lucide-react";

export default function Navbar({ backendReady, historyCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? "text-blue-600 font-semibold" : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="p-2 rounded-xl bg-blue-50 border border-blue-100">
            <BrainCircuit className="w-5 h-5 text-blue-600" />
          </div>
          <span className="font-display text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Smart Resume Intelligence
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/analyze" className={linkClass}>
            Resume Checker
          </NavLink>
          <NavLink to="/batch" className={linkClass}>
            Batch Ranker
          </NavLink>
          <NavLink to="/best-job" className={linkClass}>
            Best Job
          </NavLink>
          <NavLink to="/model-lab" className={linkClass}>
            ML Lab
          </NavLink>
          <NavLink to="/tracker" className={linkClass}>
            Job Tracker
          </NavLink>
          <NavLink to="/history" className={linkClass}>
            Saved Reports{historyCount > 0 ? ` (${historyCount})` : ""}
          </NavLink>
          <NavLink to="/how-it-works" className={linkClass}>
            How It Works
          </NavLink>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              backendReady === false
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendReady === false ? "bg-rose-500" : "bg-emerald-500 animate-pulse"
              }`}
            />
            {backendReady === false ? "Backend Offline" : "ML Engine Ready"}
          </span>

          <Link
            to="/analyze"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          >
            Check Resume
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-2.5">
          {[
            { to: "/", label: "Home" },
            { to: "/analyze", label: "Resume Checker" },
            { to: "/batch", label: "Batch Ranker" },
            { to: "/best-job", label: "Best Job" },
            { to: "/model-lab", label: "ML Lab" },
            { to: "/tracker", label: "Job Tracker" },
            { to: "/history", label: `Saved Reports${historyCount > 0 ? ` (${historyCount})` : ""}` },
            { to: "/how-it-works", label: "How It Works" },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMobileOpen(false)}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around text-xs bg-white">
        <NavLink to="/" end className={linkClass}>
          Home
        </NavLink>
        <NavLink to="/analyze" className={linkClass}>
          Checker
        </NavLink>
        <NavLink to="/history" className={linkClass}>
          Reports ({historyCount})
        </NavLink>
        <NavLink to="/how-it-works" className={linkClass}>
          ML Info
        </NavLink>
      </div>
    </header>
  );
}
