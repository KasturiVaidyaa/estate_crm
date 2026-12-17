import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { formatCurrencyINR } from '../../utils/format';

interface AnalyticsPayload {
  kpis: {
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    totalPipelineValue: number;
    convertedValue: number;
    totalIncome: number;
    totalExpenses: number;
    netRevenue: number;
    totalBookings: number;
  };
  funnel: Array<{ stage: string; count: number }>;
  pipelineBreakdown: Array<{ status: string; count: number }>;
  sourcePerformance: Array<{
    source: string;
    leads: number;
    converted: number;
    winRate: number;
    revenue: number;
  }>;
  salesPerformance: Array<{
    name: string;
    designation: string;
    leads: number;
    converted: number;
    bookings: number;
    revenue: number;
    target: number;
  }>;
  revenueTrend: Array<{ month: string; income: number; expenses: number }>;
}

const FUNNEL_COLORS = ['#6D28D9', '#7C3AED', '#8B5CF6', '#A78BFA', '#10B981'];

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{ success: boolean; data: AnalyticsPayload }>('/analytics', {
        params: {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      setData(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load analytics'));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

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
        {error || 'Analytics unavailable'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Analytics &amp; Pipeline Forecasts</h1>
          <p className="text-xs text-slate-500">
            Conversion funnel, source ROI, sales performance, and revenue trends
          </p>
        </div>

        {/* Date-based Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="Start date"
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="End date"
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
          />
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Lead Conversion Rate" value={`${data.kpis.conversionRate}%`} sub={`${data.kpis.convertedLeads} / ${data.kpis.totalLeads} leads`} />
        <KpiCard label="Active Pipeline Value" value={formatCurrencyINR(data.kpis.totalPipelineValue)} sub={`${data.kpis.totalBookings} total bookings`} />
        <KpiCard label="Closed Won Deal Value" value={formatCurrencyINR(data.kpis.convertedValue)} sub="Converted leads total" />
        <KpiCard label="Net CRM Revenue" value={formatCurrencyINR(data.kpis.netRevenue)} sub={`Income ${formatCurrencyINR(data.kpis.totalIncome)}`} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Lead-to-Won Conversion Funnel</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.funnel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {data.funnel.map((entry, idx) => (
                    <Cell key={entry.stage} fill={FUNNEL_COLORS[idx % FUNNEL_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Income vs Expenses Trend</h2>
          <div className="mt-4 h-64 w-full">
            {data.revenueTrend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Add income or expense records to visualize monthly revenue trends.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="income" stroke="#6D28D9" fill="#EDE9FE" strokeWidth={2} />
                  <Area type="monotone" dataKey="expenses" stroke="#F43F5E" fill="#FFE4E6" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Lead Source Performance & Sales Rep Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Lead Source Performance</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2">Source</th>
                  <th className="py-2">Leads</th>
                  <th className="py-2">Converted</th>
                  <th className="py-2">Win Rate</th>
                  <th className="py-2 text-right">Deal Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.sourcePerformance.map((row) => (
                  <tr key={row.source}>
                    <td className="py-2.5 font-semibold text-slate-800">{row.source}</td>
                    <td className="py-2.5 text-slate-600">{row.leads}</td>
                    <td className="py-2.5 text-emerald-700 font-semibold">{row.converted}</td>
                    <td className="py-2.5 text-brand-700 font-bold">{row.winRate}%</td>
                    <td className="py-2.5 text-right font-semibold text-slate-900">
                      {formatCurrencyINR(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Sales Representative Performance</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2">Rep</th>
                  <th className="py-2">Leads</th>
                  <th className="py-2">Converted</th>
                  <th className="py-2">Bookings</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.salesPerformance.map((rep) => (
                  <tr key={rep.name}>
                    <td className="py-2.5">
                      <div className="font-semibold text-slate-800">{rep.name}</div>
                      <div className="text-[10px] text-slate-400">{rep.designation}</div>
                    </td>
                    <td className="py-2.5 text-slate-600">{rep.leads}</td>
                    <td className="py-2.5 font-semibold text-emerald-700">{rep.converted}</td>
                    <td className="py-2.5 text-slate-600">{rep.bookings}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-900">
                      {formatCurrencyINR(rep.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const KpiCard: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
    <div className="text-[11px] font-semibold text-slate-500">{label}</div>
    <div className="mt-1 text-2xl font-extrabold text-slate-900">{value}</div>
    <div className="mt-1 text-[11px] text-brand-600 font-medium">{sub}</div>
  </div>
);
