import React, { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BookingItem, ExpenseItem, IncomeItem, LeadItem } from '../../types';
import { formatCurrencyINR, formatDateShort, formatFullINR } from '../../utils/format';

interface ReportsPayload {
  leadReports: LeadItem[];
  salesReports: BookingItem[];
  teamPerformanceReports: Array<{
    name: string;
    email: string;
    designation: string;
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    target: number;
  }>;
  revenueReports: {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    incomes: IncomeItem[];
    expenses: ExpenseItem[];
  };
  conversionReports: Array<{
    source: string;
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
  }>;
}

type ReportTab = 'leads' | 'sales' | 'team' | 'revenue' | 'conversion';

export const ReportsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [data, setData] = useState<ReportsPayload | null>(null);
  const [activeTab, setActiveTab] = useState<ReportTab>('leads');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: ReportsPayload }>('/reports');
        setData(res.data.data);
      } catch (err) {
        setError(extractApiError(err, 'Failed to load reports'));
      } finally {
        setLoading(false);
      }
    };
    void loadReports();
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await apiClient.get<Blob>(`/reports/export/${activeTab}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `estate-crm-${activeTab}-report.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err, 'Failed to export CSV'));
    } finally {
      setExporting(false);
    }
  };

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
        {error || 'Reports unavailable'}
      </div>
    );
  }

  const tabs: Array<{ id: ReportTab; label: string }> = [
    { id: 'leads', label: 'Lead Reports' },
    { id: 'sales', label: 'Sales & Bookings' },
    { id: 'team', label: 'Team Performance' },
    { id: 'revenue', label: 'Revenue Reports' },
    { id: 'conversion', label: 'Conversion Reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dedicated Reports</h1>
          <p className="text-xs text-slate-500">
            Inspect detailed operational datasets and export CSV reports
          </p>
        </div>
        {hasPermission('reports:export') && (
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export {tabs.find((t) => t.id === activeTab)?.label} (CSV)
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-brand-50 text-brand-700'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
        {activeTab === 'leads' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2.5">Lead</th>
                  <th className="py-2.5">Source</th>
                  <th className="py-2.5">Property Interest</th>
                  <th className="py-2.5">Budget</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.leadReports.map((l) => (
                  <tr key={l._id}>
                    <td className="py-2.5 font-semibold text-slate-900">{l.name}</td>
                    <td className="py-2.5 text-slate-600">{l.source}</td>
                    <td className="py-2.5 text-slate-600">{l.propertyInterest}</td>
                    <td className="py-2.5 font-semibold">{formatCurrencyINR(l.budget)}</td>
                    <td className="py-2.5">{l.status}</td>
                    <td className="py-2.5 text-slate-500">{l.assignedTo?.name ?? 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2.5">Booking Code</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Property</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Deal Value</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.salesReports.map((b) => (
                  <tr key={b._id}>
                    <td className="py-2.5 font-bold text-brand-700">{b.bookingCode}</td>
                    <td className="py-2.5 font-semibold text-slate-900">{b.customerName}</td>
                    <td className="py-2.5 text-slate-600">{b.propertyTitle}</td>
                    <td className="py-2.5 text-slate-500">{formatDateShort(b.bookingDate)}</td>
                    <td className="py-2.5 font-semibold">{formatCurrencyINR(b.totalDealValue)}</td>
                    <td className="py-2.5">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2.5">Employee</th>
                  <th className="py-2.5">Designation</th>
                  <th className="py-2.5">Assigned Leads</th>
                  <th className="py-2.5">Converted</th>
                  <th className="py-2.5">Conversion Rate</th>
                  <th className="py-2.5">Monthly Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.teamPerformanceReports.map((t) => (
                  <tr key={t.email}>
                    <td className="py-2.5 font-semibold text-slate-900">{t.name}</td>
                    <td className="py-2.5 text-slate-500">{t.designation}</td>
                    <td className="py-2.5">{t.totalLeads}</td>
                    <td className="py-2.5 font-semibold text-emerald-700">{t.convertedLeads}</td>
                    <td className="py-2.5 font-bold text-brand-700">{t.conversionRate}%</td>
                    <td className="py-2.5">{t.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'revenue' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <span className="text-slate-500">Total Income</span>
                <div className="text-lg font-extrabold text-emerald-700">
                  {formatFullINR(data.revenueReports.totalIncome)}
                </div>
              </div>
              <div>
                <span className="text-slate-500">Total Expenses</span>
                <div className="text-lg font-extrabold text-rose-700">
                  {formatFullINR(data.revenueReports.totalExpenses)}
                </div>
              </div>
              <div>
                <span className="text-slate-500">Net Balance</span>
                <div className="text-lg font-extrabold text-brand-700">
                  {formatFullINR(data.revenueReports.netBalance)}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              {data.revenueReports.incomes.length} income records and{' '}
              {data.revenueReports.expenses.length} expense records included in CSV export.
            </p>
          </div>
        )}

        {activeTab === 'conversion' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2.5">Lead Source</th>
                  <th className="py-2.5">Total Leads</th>
                  <th className="py-2.5">Converted</th>
                  <th className="py-2.5">Win Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.conversionReports.map((c) => (
                  <tr key={c.source}>
                    <td className="py-2.5 font-semibold text-slate-900">{c.source}</td>
                    <td className="py-2.5">{c.totalLeads}</td>
                    <td className="py-2.5 font-semibold text-emerald-700">{c.convertedLeads}</td>
                    <td className="py-2.5 font-bold text-brand-700">{c.conversionRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
