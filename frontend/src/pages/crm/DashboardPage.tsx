import React, { useEffect, useState } from 'react';
import {
  Activity,
  CalendarCheck,
  Clock,
  Flame,
  Loader2,
  MapPin,
  PhoneCall,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiClient, extractApiError } from '../../api/client';
import { formatCurrencyINR, formatDateTimeShort } from '../../utils/format';

interface DashboardData {
  leadSummary: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    qualifiedLeads: number;
    negotiationLeads: number;
    convertedLeads: number;
    lostLeads: number;
    hotLeads: number;
    pendingFollowUps: number;
  };
  todaysActivity: {
    leadsAdded: number;
    followUps: number;
    bookings: number;
    siteVisits: number;
    callsLogged: number;
  };
  revenueOverview: {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
  };
  pipelineChart: Array<{ stage: string; count: number }>;
  sourceChart: Array<{ source: string; count: number }>;
  upcomingFollowUps: Array<{
    _id: string;
    title: string;
    type: string;
    dueDate: string;
    priority: string;
    status: string;
    leadId?: { name: string; propertyInterest: string };
    assignedTo?: { name: string };
  }>;
  recentActivities: Array<{
    _id: string;
    type: string;
    title: string;
    description: string;
    createdAt: string;
    leadId?: { name: string };
    userId?: { name: string };
  }>;
}

const STAGE_COLORS = ['#6D28D9', '#8B5CF6', '#3B82F6', '#F59E0B', '#10B981', '#94A3B8'];

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: DashboardData }>('/dashboard');
        setData(res.data.data);
      } catch (err) {
        setError(extractApiError(err, 'Failed to load dashboard overview'));
      } finally {
        setLoading(false);
      }
    };
    void loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
        {error || 'Dashboard data unavailable'}
      </div>
    );
  }

  const summaryCards = [
    { label: 'Total Leads', value: data.leadSummary.totalLeads, icon: <Users className="h-4 w-4" />, bg: 'bg-brand-50 text-brand-600' },
    { label: 'New Leads', value: data.leadSummary.newLeads, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-sky-50 text-sky-600' },
    { label: 'Converted Leads', value: data.leadSummary.convertedLeads, icon: <UserCheck className="h-4 w-4" />, bg: 'bg-emerald-50 text-emerald-600' },
    { label: 'Hot Leads', value: data.leadSummary.hotLeads, icon: <Flame className="h-4 w-4" />, bg: 'bg-amber-50 text-amber-600' },
    { label: 'Qualified', value: data.leadSummary.qualifiedLeads, icon: <TrendingUp className="h-4 w-4" />, bg: 'bg-brand-50 text-brand-600' },
    { label: 'Pending Follow-ups', value: data.leadSummary.pendingFollowUps, icon: <Clock className="h-4 w-4" />, bg: 'bg-rose-50 text-rose-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-xs text-slate-500">
            Home &rsaquo; Dashboard &bull; Live pipeline, follow-ups, and financial metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/app/leads"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition"
          >
            + Manage Leads
          </Link>
        </div>
      </div>

      {/* Lead Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card"
          >
            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.bg}`}>
              {card.icon}
            </div>
            <div className="mt-3 text-[11px] font-medium text-slate-500">{card.label}</div>
            <div className="mt-0.5 text-2xl font-extrabold text-slate-900">{card.value}</div>
          </div>
        ))}
      </div>

      {/* Today's Activity & Revenue Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">Today&apos;s Activity</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ActivityTile
              label="Leads Added"
              value={data.todaysActivity.leadsAdded}
              icon={<UserPlus className="h-4 w-4 text-brand-600" />}
              bg="bg-brand-50"
            />
            <ActivityTile
              label="Follow-ups Due"
              value={data.todaysActivity.followUps}
              icon={<PhoneCall className="h-4 w-4 text-sky-600" />}
              bg="bg-sky-50"
            />
            <ActivityTile
              label="Deal Bookings"
              value={data.todaysActivity.bookings}
              icon={<CalendarCheck className="h-4 w-4 text-emerald-600" />}
              bg="bg-emerald-50"
            />
            <ActivityTile
              label="Site Visits"
              value={data.todaysActivity.siteVisits}
              icon={<MapPin className="h-4 w-4 text-amber-600" />}
              bg="bg-amber-50"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Revenue Overview</h2>
            <Wallet className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-emerald-50/70 p-3">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Income</div>
              <div className="mt-1 text-base font-extrabold text-emerald-900">
                {formatCurrencyINR(data.revenueOverview.totalIncome)}
              </div>
            </div>
            <div className="rounded-xl bg-rose-50/70 p-3">
              <div className="text-[10px] font-bold uppercase text-rose-700">Expenses</div>
              <div className="mt-1 text-base font-extrabold text-rose-900">
                {formatCurrencyINR(data.revenueOverview.totalExpenses)}
              </div>
            </div>
            <div className="rounded-xl bg-brand-50/80 p-3">
              <div className="text-[10px] font-bold uppercase text-brand-700">Net Balance</div>
              <div className="mt-1 text-base font-extrabold text-brand-900">
                {formatCurrencyINR(data.revenueOverview.netBalance)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">Pipeline Stage Distribution</h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.pipelineChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {data.pipelineChart.map((entry, idx) => (
                    <Cell key={entry.stage} fill={STAGE_COLORS[idx % STAGE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5">
          <h2 className="text-sm font-bold text-slate-900">Leads by Source</h2>
          <div className="mt-4 space-y-2.5">
            {data.sourceChart.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No leads recorded yet.</p>
            ) : (
              data.sourceChart.map((item) => {
                const pct =
                  data.leadSummary.totalLeads > 0
                    ? Math.round((item.count / data.leadSummary.totalLeads) * 100)
                    : 0;
                return (
                  <div key={item.source} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.source}</span>
                      <span className="font-bold text-slate-900">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Follow-up Reminders & Recent Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Follow-up Reminders</h2>
            <Link to="/app/followups" className="text-xs font-semibold text-brand-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.upcomingFollowUps.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No pending follow-ups.</p>
            ) : (
              data.upcomingFollowUps.map((fu) => (
                <div
                  key={fu._id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">{fu.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {fu.leadId?.name ?? 'Lead'} &bull; {fu.type} &bull; Owner:{' '}
                      {fu.assignedTo?.name ?? 'Unassigned'}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        fu.status === 'Overdue'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-brand-50 text-brand-700'
                      }`}
                    >
                      {fu.status}
                    </span>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {formatDateTimeShort(fu.dueDate)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Activities</h2>
            <Activity className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentActivities.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No recent activities.</p>
            ) : (
              data.recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {act.title} {act.leadId?.name ? `— ${act.leadId.name}` : ''}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{act.description}</div>
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-400">
                    {formatDateTimeShort(act.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ActivityTile: React.FC<{
  label: string;
  value: number;
  icon: React.ReactNode;
  bg: string;
}> = ({ label, value, icon, bg }) => (
  <div className="rounded-xl border border-slate-100 p-3">
    <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}>
      {icon}
    </div>
    <div className="mt-2 text-[11px] text-slate-500">{label}</div>
    <div className="text-lg font-extrabold text-slate-900">{value}</div>
  </div>
);
