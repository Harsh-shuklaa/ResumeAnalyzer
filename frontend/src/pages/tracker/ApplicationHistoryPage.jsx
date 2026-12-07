import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, History, Search } from "lucide-react";
import TrackerNav, { StatusBadge } from "../../components/tracker/TrackerNav";
import { fetchTrackerApplications, fetchTrackerHistory } from "../../services/api";

export default function ApplicationHistoryPage() {
  const [applications, setApplications] = useState([]);
  const [statusLogs, setStatusLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTrackerApplications(), fetchTrackerHistory()])
      .then(([appsRes, histRes]) => {
        setApplications(appsRes.items || []);
        setStatusLogs(histRes.items || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredApps = applications.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.companyName?.toLowerCase().includes(q) ||
      a.jobTitle?.toLowerCase().includes(q) ||
      a.currentStatus?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <TrackerNav
        title="Application History"
        subtitle="Complete archive of all your job applications and status transitions."
      />

      {/* All Applications Table */}
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#15162B]">
            All Applications ({filteredApps.length})
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#85869B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by company, role, status..."
              className="w-full rounded-xl border border-[#E7E7F5] bg-[#F7F7FF] pl-9 pr-3 py-2 text-xs text-[#15162B] focus:bg-white focus:border-[#5525E8] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EFEFFF] text-[11px] font-semibold text-[#85869B]">
                <th className="py-2.5 pr-4">Company</th>
                <th className="py-2.5 pr-4">Job Title</th>
                <th className="py-2.5 pr-4">Work Mode</th>
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 pr-4">Applied Date</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFFF]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#85869B]">
                    Loading applications...
                  </td>
                </tr>
              ) : filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#85869B]">
                    No applications found.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app._id} className="hover:bg-[#F7F7FF]/60">
                    <td className="py-3 pr-4 font-bold text-[#15162B]">{app.companyName}</td>
                    <td className="py-3 pr-4 text-[#15162B]">{app.jobTitle}</td>
                    <td className="py-3 pr-4 text-[#85869B]">{app.workMode}</td>
                    <td className="py-3 pr-4 text-[#85869B]">{app.source}</td>
                    <td className="py-3 pr-4 text-[#85869B]">
                      {new Date(app.applicationDate || app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={app.currentStatus} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/tracker/applications/${app._id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#5525E8] hover:underline"
                      >
                        View
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status Transition Log */}
      <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#5525E8]" />
          <h2 className="text-sm font-bold text-[#15162B]">Recent Status Transitions</h2>
        </div>

        {statusLogs.length === 0 ? (
          <p className="text-xs text-[#85869B]">No status transitions recorded yet.</p>
        ) : (
          <div className="divide-y divide-[#EFEFFF]">
            {statusLogs.map((log) => (
              <div key={log._id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#15162B]">
                    {log.applicationId?.companyName || "Company"} —{" "}
                    {log.applicationId?.jobTitle || "Role"}
                  </span>
                  <p className="text-[11px] text-[#85869B] mt-0.5">
                    {log.previousStatus
                      ? `Changed from ${log.previousStatus} to ${log.newStatus}`
                      : `Initialized as ${log.newStatus}`}
                    {log.notes ? ` • ${log.notes}` : ""}
                  </p>
                </div>
                <span className="text-[11px] text-[#A3A8C3]">
                  {new Date(log.changedAt || log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
