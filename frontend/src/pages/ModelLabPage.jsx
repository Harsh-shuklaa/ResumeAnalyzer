import { useEffect, useState } from "react";
import { FlaskConical, Sliders, TrendingUp, Tag, AlertCircle } from "lucide-react";
import { fetchModelLabMetrics } from "../services/api";

export default function ModelLabPage() {
  const [data, setData] = useState(null);
  const [selectedRole, setSelectedRole] = useState("Data Science");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchModelLabMetrics()
      .then((res) => {
        setData(res);
        const roles = Object.keys(res.role_keywords || {});
        if (roles.length && !roles.includes("Data Science")) {
          setSelectedRole(roles[0]);
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-sm text-slate-500">
        Loading ML Model Lab metrics...
      </div>
    );
  }

  const roles = Object.keys(data.role_keywords || {}).sort();
  const activeKeywords = data.role_keywords?.[selectedRole] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
          <FlaskConical className="w-3.5 h-3.5" />
          Classical ML &amp; NLP Benchmarks
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ML Model Lab</h1>
        <p className="text-sm text-slate-600 mt-1">
          Live evaluation metrics from Stratified 3-Fold Cross-Validation, GridSearchCV tuning,
          Learning Curves, and learned TF-IDF feature weights.
        </p>
      </div>

      {/* Dataset KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Unique Resumes", value: data.dataset.unique_resumes },
          { label: "Job Categories", value: data.dataset.categories_count },
          { label: "TF-IDF Features", value: data.dataset.vocab_size },
          { label: "LSA Variance (100 Topics)", value: `${data.dataset.lsa_variance_pct}%` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {kpi.label}
            </p>
            <p className="font-mono-num text-2xl font-extrabold text-slate-900 mt-1">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Model Comparison */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Classifier Comparison (3-Fold Stratified CV)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Model</th>
                <th className="py-3 pr-4">Accuracy</th>
                <th className="py-3 pr-4">Weighted Precision</th>
                <th className="py-3 pr-4">Weighted Recall</th>
                <th className="py-3 pr-4">Weighted F1</th>
                <th className="py-3">Macro F1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.model_comparison.map((row, idx) => (
                <tr key={row.Model} className={idx === 0 ? "bg-blue-50/50 font-semibold" : ""}>
                  <td className="py-3 pr-4 text-slate-900">
                    {idx === 0 ? `★ ${row.Model}` : row.Model}
                  </td>
                  <td className="py-3 pr-4 font-mono-num">{(row.Accuracy * 100).toFixed(1)}%</td>
                  <td className="py-3 pr-4 font-mono-num">
                    {(row["Weighted Precision"] * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 pr-4 font-mono-num">
                    {(row["Weighted Recall"] * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 pr-4 font-mono-num text-blue-600">
                    {(row["Weighted F1"] * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 font-mono-num">{(row["Macro F1"] * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GridSearchCV + Learning Curve */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Sliders className="w-4 h-4 text-blue-600" />
              GridSearchCV Best Hyperparameters
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(data.grid_search.best_params).map(([k, v]) => (
                <span
                  key={k}
                  className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-mono text-slate-800"
                >
                  {k}: <strong>{v}</strong>
                </span>
              ))}
            </div>
            <p className="text-xs text-emerald-700 font-semibold mt-2">
              Best Tuned Weighted F1: {(data.grid_search.best_weighted_f1 * 100).toFixed(2)}%
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Learning Curve (Train vs. CV Accuracy)
            </h3>
            <div className="space-y-2.5">
              {data.learning_curve.map((pt) => (
                <div key={pt.train_samples} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>{pt.train_samples} training resumes</span>
                    <span className="font-mono-num">
                      Train: {pt.train_accuracy}% • CV: {pt.cv_accuracy}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden flex">
                    <div
                      className="bg-blue-600 h-full"
                      style={{ width: `${pt.cv_accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Role Keyword Explorer */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Tag className="w-4 h-4 text-blue-600" />
              Learned Keywords per Role
            </h3>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-500">
            Highest positive Logistic Regression weights learned for{" "}
            <strong className="text-slate-800">{selectedRole}</strong>:
          </p>
          <div className="space-y-2.5">
            {activeKeywords.map((kw) => (
              <div key={kw.term} className="flex items-center gap-3 text-xs">
                <span className="w-36 font-mono font-semibold text-slate-800 truncate">
                  {kw.term}
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${Math.min(kw.weight * 32, 100)}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono-num text-slate-500">
                  +{kw.weight}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
