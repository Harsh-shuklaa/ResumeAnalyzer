import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CalendarCheck,
  Clock,
  FileCheck2,
  Award,
  XCircle,
  BellRing,
  Send,
  TrendingUp,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
} from "recharts";
import TrackerNav, { StatusBadge, STATUS_STYLES } from "../../components/tracker/TrackerNav";
import { fetchTrackerDashboard } from "../../services/api";

export default function TrackerOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchTrackerDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || err.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = data?.kpis || {
    totalApplications: 0,
    submittedThisMonth: 0,
    underReview: 0,
    assessmentsReceived: 0,
    interviewsScheduled: 0,
    rejected: 0,
    offersReceived: 0,
    pendingFollowUps: 0,
  };
  const rates = data?.rates || {
    responseRate: 0,
    respondedCount: 0,
    submittedCount: 0,
    interviewConversionRate: 0,
    interviewReachedCount: 0,
  };

  const kpiCards = [
    {
      label: "Total Applications",
      value: kpis.totalApplications,
      icon: Briefcase,
      accent: "text-[#5525E8] bg-[#EFEFFF]",
    },
    {
      label: "Submitted This Month",
      value: kpis.submittedThisMonth,
      icon: Send,
      accent: "text-blue-600 bg-blue-50",
    },
    {
      label: "Under Review",
      value: kpis.underReview,
      icon: Clock,
      accent: "text-amber-600 bg-amber-50",
    },
    {
      label: "Assessments Received",
      value: kpis.assessmentsReceived,
      icon: FileCheck2,
      accent: "text-violet-600 bg-violet-50",
    },
    {
      label: "Interviews Scheduled",
      value: kpis.interviewsScheduled,
      icon: CalendarCheck,
      accent: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Rejected",
      value: kpis.rejected,
      icon: XCircle,
      accent: "text-rose-600 bg-rose-50",
    },
    {
      label: "Offers Received",
      value: kpis.offersReceived,
      icon: Award,
      accent: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Pending Follow-ups",
      value: kpis.pendingFollowUps,
      icon: BellRing,
      accent: "text-orange-600 bg-orange-50",
    },
  ];

  const statusDist = data?.statusDistribution || [];
  const activityChart = data?.activityChart || [];
  const weeklyActivity = data?.weeklyActivity || [];
  const recentApps = data?.recentApplications || [];

  return (
    <div className="space-y-6">
      <TrackerNav
        title="Job Tracker Overview"
        subtitle="Manage your job search pipeline, track responses, and monitor conversion metrics."
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpiCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#E7E7F5] bg-white p-4 shadow-xs flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-[11px] font-medium text-[#85869B]">{label}</p>
              <p className="text-2xl font-bold font-mono-num text-[#15162B] mt-1">
                {loading ? "—" : value}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Response Rate & Interview Conversion Rate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#85869B] uppercase tracking-wider">
              Response Rate
            </p>
            <p className="text-3xl font-bold font-mono-num text-[#15162B] mt-1">
              {loading ? "—" : `${rates.responseRate}%`}
            </p>
            <p className="text-xs text-[#85869B] mt-1">
              {rates.respondedCount} of {rates.submittedCount} submitted applications received a response
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#EFEFFF] text-[#5525E8] flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#85869B] uppercase tracking-wider">
              Interview Conversion Rate
            </p>
            <p className="text-3xl font-bold font-mono-num text-[#15162B] mt-1">
              {loading ? "—" : `${rates.interviewConversionRate}%`}
            </p>
            <p className="text-xs text-[#85869B] mt-1">
              {rates.interviewReachedCount} of {rates.submittedCount} submitted applications reached interviews
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Row: Activity Chart + Status Distribution Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#15162B]">Application Activity (Last 14 Days)</h2>
              <p className="text-xs text-[#85869B]">Daily applications logged in your tracker</p>
            </div>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityChart}>
                <defs>
                  <linearGradient id="appActivityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5525E8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#5525E8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFFF" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#85869B" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#85869B" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E7E7F5",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#5525E8"
                  strokeWidth={2}
                  fill="url(#appActivityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#15162B]">Status Distribution</h2>
          <p className="text-xs text-[#85869B] mb-3">Breakdown across pipeline stages</p>
          {statusDist.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-[#85869B]">
              No applications logged yet.
            </div>
          ) : (
            <>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDist}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {statusDist.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_STYLES[entry.status]?.color || "#5525E8"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#E7E7F5",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5 max-h-28 overflow-y-auto">
                {statusDist.map((item) => (
                  <div key={item.status} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-[#15162B]">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: STATUS_STYLES[item.status]?.color || "#5525E8" }}
                      />
                      {item.status}
                    </span>
                    <span className="font-mono-num font-bold text-[#15162B]">{item.count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Weekly Job Search Activity + Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#15162B]">Weekly Job Search Activity</h2>
          <p className="text-xs text-[#85869B] mb-4">Applications, responses, and interviews over the last 6 weeks</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFFF" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#85869B" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#85869B" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E7E7F5",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="applications" name="Applications" fill="#5525E8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="responses" name="Responses" fill="#0891B2" radius={[4, 4, 0, 0]} />
                <Bar dataKey="interviews" name="Interviews" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E7F5] bg-white p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#15162B]">Recent Applications</h2>
              <p className="text-xs text-[#85869B]">Latest opportunities in your pipeline</p>
            </div>
            <Link
              to="/tracker/pipeline"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5525E8] hover:underline"
            >
              Open Pipeline
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentApps.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Briefcase className="w-8 h-8 text-[#A3A8C3] mb-2" />
              <p className="text-sm font-semibold text-[#15162B]">No applications yet</p>
              <p className="text-xs text-[#85869B] mt-1 max-w-xs">
                Start tracking your job search by adding your first application.
              </p>
              <Link
                to="/tracker/new"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5525E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#461bc9]"
              >
                Add First Application
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#EFEFFF]">
              {recentApps.map((app) => (
                <Link
                  key={app._id}
                  to={`/tracker/applications/${app._id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-[#F7F7FF] -mx-2 px-2 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#15162B] truncate">{app.jobTitle}</p>
                    <p className="text-[11px] text-[#85869B] truncate">
                      {app.companyName} •{" "}
                      {new Date(app.applicationDate || app.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={app.currentStatus} />
                    <ExternalLink className="w-3.5 h-3.5 text-[#85869B]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
