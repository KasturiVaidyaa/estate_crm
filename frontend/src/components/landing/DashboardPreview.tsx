import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  Clock,
  DollarSign,
  FileSpreadsheet,
  Flame,
  LayoutDashboard,
  MapPin,
  PhoneCall,
  Settings,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';

type PeriodKey = 'This Month' | 'This Week' | 'Today';

const PERIOD_DATA: Record<
  PeriodKey,
  {
    summary: Array<{ label: string; value: number; icon: React.ReactNode; bg: string; fg: string }>;
    activity: Array<{ label: string; value: number; icon: React.ReactNode; bg: string; fg: string }>;
  }
> = {
  'This Month': {
    summary: [
      { label: 'Total Leads', value: 155, icon: <Users className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'New Leads', value: 8, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Hot Leads', value: 4, icon: <Flame className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Interested Leads', value: 27, icon: <Sparkles className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
      { label: 'Booked Leads', value: 2, icon: <CalendarCheck className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'Merged Leads', value: 14, icon: <UserCheck className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Lost Leads', value: 76, icon: <XCircle className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Inactive Leads', value: 0, icon: <Clock className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
      { label: 'Pending', value: 2, icon: <TrendingUp className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
    ],
    activity: [
      { label: 'Leads Added', value: 3, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'Follow-up', value: 22, icon: <PhoneCall className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Bookings', value: 2, icon: <CalendarCheck className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Site Visits', value: 1, icon: <MapPin className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
    ],
  },
  'This Week': {
    summary: [
      { label: 'Total Leads', value: 48, icon: <Users className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'New Leads', value: 11, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Hot Leads', value: 6, icon: <Flame className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Interested Leads', value: 19, icon: <Sparkles className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
      { label: 'Booked Leads', value: 3, icon: <CalendarCheck className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'Merged Leads', value: 4, icon: <UserCheck className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Lost Leads', value: 9, icon: <XCircle className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Inactive Leads', value: 1, icon: <Clock className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
      { label: 'Pending', value: 5, icon: <TrendingUp className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
    ],
    activity: [
      { label: 'Leads Added', value: 11, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'Follow-up', value: 34, icon: <PhoneCall className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Bookings', value: 3, icon: <CalendarCheck className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Site Visits', value: 5, icon: <MapPin className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
    ],
  },
  Today: {
    summary: [
      { label: 'Total Leads', value: 14, icon: <Users className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'New Leads', value: 3, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Hot Leads', value: 2, icon: <Flame className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Interested Leads', value: 6, icon: <Sparkles className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
      { label: 'Booked Leads', value: 2, icon: <CalendarCheck className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'Merged Leads', value: 1, icon: <UserCheck className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Lost Leads', value: 0, icon: <XCircle className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Inactive Leads', value: 0, icon: <Clock className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
      { label: 'Pending', value: 2, icon: <TrendingUp className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
    ],
    activity: [
      { label: 'Leads Added', value: 3, icon: <UserPlus className="h-4 w-4" />, bg: 'bg-brand-50', fg: 'text-brand-600' },
      { label: 'Follow-up', value: 22, icon: <PhoneCall className="h-4 w-4" />, bg: 'bg-sky-50', fg: 'text-sky-600' },
      { label: 'Bookings', value: 2, icon: <CalendarCheck className="h-4 w-4" />, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
      { label: 'Site Visits', value: 1, icon: <MapPin className="h-4 w-4" />, bg: 'bg-amber-50', fg: 'text-amber-600' },
    ],
  },
};

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', icon: <LayoutDashboard className="h-3.5 w-3.5" />, active: true },
  { label: 'Lead Management', icon: <Users className="h-3.5 w-3.5" />, active: false },
  { label: 'Reports', icon: <BarChart3 className="h-3.5 w-3.5" />, active: false },
  { label: 'Settings', icon: <Settings className="h-3.5 w-3.5" />, active: false },
  { label: 'Bookings', icon: <CalendarCheck className="h-3.5 w-3.5" />, active: false },
  { label: 'Incentive Dashboard', icon: <TrendingUp className="h-3.5 w-3.5" />, active: false },
  { label: 'Income', icon: <DollarSign className="h-3.5 w-3.5" />, active: false },
  { label: 'Expense', icon: <Wallet className="h-3.5 w-3.5" />, active: false },
  { label: 'BS Dashboard', icon: <FileSpreadsheet className="h-3.5 w-3.5" />, active: false },
  { label: 'Accounts', icon: <Building2 className="h-3.5 w-3.5" />, active: false },
];

export const DashboardPreview: React.FC = () => {
  const [period, setPeriod] = useState<PeriodKey>('This Month');
  const data = PERIOD_DATA[period];

  return (
    <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Preview Sidebar */}
        <aside className="hidden border-r border-slate-100 bg-slate-50/60 p-4 md:col-span-3 md:block">
          <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 shadow-sm border border-slate-100">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
              E
            </div>
            <span className="text-xs font-bold text-slate-800">Logo &amp; Name</span>
          </div>

          <div className="mt-5 space-y-1">
            {SIDEBAR_ITEMS.map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  item.active
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-500'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Preview Main Content */}
        <div className="p-5 sm:p-6 md:col-span-9 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Dashboard</h3>
              <p className="text-[11px] text-slate-400">Home &rsaquo; Dashboard</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative rounded-full border border-slate-200 p-1.5 text-slate-500">
                <Bell className="h-3.5 w-3.5" />
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-brand-600" />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">
                  PN
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-slate-800">Priya Nair</div>
                  <div className="text-[10px] text-slate-400">Super Admin</div>
                </div>
              </div>
            </div>
          </div>

          {/* Lead Summary */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800">Lead Summary</h4>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as PeriodKey)}
                aria-label="Preview period filter"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 focus:border-brand-500 focus:outline-none"
              >
                <option value="This Month">This Month</option>
                <option value="This Week">This Week</option>
                <option value="Today">Today</option>
              </select>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {data.summary.map((tile) => (
                <div
                  key={tile.label}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/40 p-3 hover:border-brand-200 transition"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tile.bg} ${tile.fg}`}>
                    {tile.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[10px] font-medium text-slate-500">
                      {tile.label}
                    </div>
                    <div className="text-base font-bold text-slate-900">{tile.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Activity */}
          <div className="mt-6">
            <h4 className="text-xs font-bold text-slate-800">Today&apos;s Activity</h4>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {data.activity.map((tile) => (
                <div
                  key={tile.label}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tile.bg} ${tile.fg}`}>
                    {tile.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[10px] font-medium text-slate-500">
                      {tile.label}
                    </div>
                    <div className="text-sm font-bold text-slate-900">{tile.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
