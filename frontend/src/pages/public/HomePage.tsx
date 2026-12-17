import React from 'react';
import {
  BarChart3,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Headphones,
  Megaphone,
  Phone,
  Shield,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardPreview } from '../../components/landing/DashboardPreview';
import { ExploreCrmTabs } from '../../components/landing/ExploreCrmTabs';

interface HomePageProps {
  onOpenBookDemo: () => void;
}

const FEATURE_CARDS = [
  {
    title: 'Lead Management',
    description:
      'Centralize leads from multiple sources, manage assignments, identify duplicate entries and maintain complete customer records.',
    icon: <Users className="h-5 w-5 text-brand-600" />,
    iconBg: 'bg-brand-50',
    bullets: ['Lead Capture', 'Smart Assignment', 'Duplicate Detection', 'Customer History'],
  },
  {
    title: 'Follow-up Automation',
    description:
      'Automate follow-ups, reminders and scheduled customer interactions to ensure no opportunity is missed.',
    icon: <CalendarCheck className="h-5 w-5 text-emerald-600" />,
    iconBg: 'bg-emerald-50',
    bullets: ['Auto Reminders', 'Scheduled Follow-ups', 'Lead Notifications', 'Task Management'],
  },
  {
    title: 'Team Management',
    description:
      'Manage employees, distribute workloads, monitor performance and control team access.',
    icon: <UserCheck className="h-5 w-5 text-amber-600" />,
    iconBg: 'bg-amber-50',
    bullets: ['Employee Directory', 'Role Permissions', 'Team Routing', 'Performance Monitoring'],
  },
  {
    title: 'Dedicated Reports',
    description:
      'Get detailed insights into leads, sales, employee productivity, bookings and overall business performance.',
    icon: <BarChart3 className="h-5 w-5 text-sky-600" />,
    iconBg: 'bg-sky-50',
    bullets: ['Lead Reports', 'Sales Reports', 'Team Performance', 'Custom Reports'],
  },
  {
    title: 'Booking Management',
    description:
      'Manage customer bookings, booking status, property or service allocation and transaction records from one place.',
    icon: <Briefcase className="h-5 w-5 text-brand-600" />,
    iconBg: 'bg-brand-50',
    bullets: ['Booking Records', 'Booking Status', 'Customer Details', 'Booking Tracking'],
  },
  {
    title: 'Income & Expense Management',
    description:
      'Monitor business income, expenses, financial transactions and overall financial performance.',
    icon: <Wallet className="h-5 w-5 text-rose-600" />,
    iconBg: 'bg-rose-50',
    bullets: ['Income Tracking', 'Expense Tracking', 'Transaction History', 'Financial Reports'],
  },
];

const ROLE_CARDS = [
  {
    role: 'Super Admin',
    badge: 'Control Center',
    summary: 'Platform-wide control and organization management.',
    metricLabel: 'ACTIVE USERS',
    metricValue: '148 Seats',
    metricPill: '99.9% SLA',
    cardBg: 'bg-brand-50/70 border-brand-100',
    iconBg: 'bg-brand-600 text-white',
    pillBg: 'bg-emerald-50 text-emerald-700',
    icon: <Shield className="h-4 w-4" />,
    bullets: [
      'Organization Management',
      'User & Role Management',
      'Business Overview',
      'Security & Access Control',
    ],
  },
  {
    role: 'Sales Manager',
    badge: 'Pipeline Ops',
    summary: 'Monitor team performance, distribute leads and manage sales operations.',
    metricLabel: 'TEAM QUOTA',
    metricValue: '88.4%',
    metricPill: '+12% MoM',
    cardBg: 'bg-emerald-50/60 border-emerald-100',
    iconBg: 'bg-emerald-600 text-white',
    pillBg: 'bg-emerald-100 text-emerald-800',
    icon: <TrendingUp className="h-4 w-4" />,
    bullets: [
      'Team Performance',
      'Lead Routing & Approvals',
      'Sales Monitoring',
      'Revenue Tracking',
    ],
  },
  {
    role: 'Sales Executive',
    badge: 'Rep Workspace',
    summary: 'Manage assigned leads, communicate with customers and complete daily sales activities.',
    metricLabel: "TODAY'S TASKS",
    metricValue: '14 Calls',
    metricPill: 'On Track',
    cardBg: 'bg-brand-50/50 border-brand-100',
    iconBg: 'bg-brand-700 text-white',
    pillBg: 'bg-brand-100 text-brand-700',
    icon: <Briefcase className="h-4 w-4" />,
    bullets: [
      'Daily Lead & Task Queue',
      'Integrated Calling & WhatsApp',
      'Automated Follow-up Reminders',
      'Personal Conversion Insights',
    ],
  },
  {
    role: 'Marketer',
    badge: 'Growth Ops',
    summary: 'Manage marketing activities, campaign performance and lead generation.',
    metricLabel: 'ACTIVE CAMPAIGNS',
    metricValue: '12 Live',
    metricPill: '3.4x ROI',
    cardBg: 'bg-sky-50/70 border-sky-100',
    iconBg: 'bg-sky-600 text-white',
    pillBg: 'bg-sky-100 text-sky-700',
    icon: <Megaphone className="h-4 w-4" />,
    bullets: [
      'Campaign Management',
      'Lead Source Tracking',
      'Marketing Performance',
      'Campaign Reports',
    ],
  },
  {
    role: 'Telecaller',
    badge: 'Call Desk',
    summary: 'Handle customer calls, maintain communication records and manage callback activities.',
    metricLabel: 'CALLBACK QUEUE',
    metricValue: '19 Due',
    metricPill: 'Live Dialer',
    cardBg: 'bg-amber-50/70 border-amber-100',
    iconBg: 'bg-amber-600 text-white',
    pillBg: 'bg-amber-100 text-amber-800',
    icon: <Headphones className="h-4 w-4" />,
    bullets: [
      'Calling Dashboard',
      'Call History & Recordings',
      'Callback Reminders',
      'Lead Follow-up Tracking',
    ],
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onOpenBookDemo }) => {
  return (
    <div>
      {/* HERO SECTION */}
      <section className="estate-hero-gradient pt-14 pb-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Manage <span className="text-brand-600">Every Lead Source.</span>
            <br />
            From One <span className="text-brand-600">Unified Dashboard.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Bring leads from every source into one centralized dashboard. Simplify follow-ups,
            manage your sales team, track bookings and gain complete visibility into your business
            operations.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/pricing"
              className="rounded-xl bg-brand-600 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 transition"
            >
              Get Pricing
            </Link>
            <button
              type="button"
              onClick={onOpenBookDemo}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs font-semibold text-slate-800 shadow-sm hover:border-brand-300 hover:text-brand-700 transition"
            >
              Book a Demo
            </button>
          </div>

          {/* Interactive Dashboard Preview */}
          <DashboardPreview />
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Everything You Need
              <br />
              to Manage <span className="text-brand-600">Your Sales</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
              Streamline sales operations, automate follow-ups, and turn every conversation into
              measurable revenue from one unified workspace.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CARDS.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card hover:border-brand-200 hover:shadow-soft transition"
              >
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}>
                  {card.icon}
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{card.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{card.description}</p>
                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
                  {card.bullets.map((bullet) => (
                    <div key={bullet} className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                      <span className="truncate">{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE CRM IN ACTION (5 INTERACTIVE TABS) */}
      <ExploreCrmTabs onOpenBookDemo={onOpenBookDemo} />

      {/* ONE PLATFORM. EVERY SALES ROLE. */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              One Platform. <span className="text-brand-600">Every Sales Role.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
              Our CRM delivers tailored workspaces for administrators, managers, sales reps,
              marketers, and telecallers through role-based access and workflows.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ROLE_CARDS.slice(0, 3).map((item) => (
              <RoleShowcaseCard key={item.role} item={item} />
            ))}
          </div>
          <div className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
            {ROLE_CARDS.slice(3).map((item) => (
              <RoleShowcaseCard key={item.role} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="bg-slate-50/70 py-20 border-t border-slate-100">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-[11px] font-semibold text-brand-700 border border-brand-100">
            <Sparkles className="h-3.5 w-3.5" />
            Get Started Today
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything Your Sales Team
            <br />
            Needs. <span className="text-brand-600">One Platform.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">
            Capture every lead, automate follow-ups, and close more deals with a unified CRM built
            for modern real estate revenue teams.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenBookDemo}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs font-semibold text-slate-800 shadow-sm hover:border-brand-300 transition"
            >
              Book a Demo
            </button>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 transition"
            >
              <Zap className="h-3.5 w-3.5" />
              Start Workspace
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-5 py-3 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition"
            >
              <Phone className="h-3.5 w-3.5" />
              Connect Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const RoleShowcaseCard: React.FC<{ item: (typeof ROLE_CARDS)[number] }> = ({ item }) => (
  <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
    <div className={`rounded-xl border p-4 ${item.cardBg}`}>
      <div className="flex items-center justify-between">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.iconBg}`}>
          {item.icon}
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-sm">
          {item.badge}
        </span>
      </div>
      <h3 className="mt-3 text-sm font-bold text-slate-900">{item.role}</h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{item.summary}</p>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-white/90 px-3 py-2">
        <div>
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            {item.metricLabel}
          </div>
          <div className="text-xs font-extrabold text-slate-900">{item.metricValue}</div>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.pillBg}`}>
          {item.metricPill}
        </span>
      </div>
    </div>

    <ul className="mt-4 space-y-2 px-1">
      {item.bullets.map((bullet) => (
        <li key={bullet} className="flex items-center gap-2 text-xs text-slate-600">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-600" />
          <span>{bullet}</span>
        </li>
      ))}
    </ul>
  </div>
);
