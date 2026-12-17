import React from 'react';
import {
  BarChart3,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  FileSpreadsheet,
  PhoneCall,
  Settings,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface FeaturesPageProps {
  onOpenBookDemo: () => void;
}

const MODULES = [
  {
    title: 'Lead Management & Scoring',
    icon: <Users className="h-5 w-5 text-brand-600" />,
    description:
      'Capture real estate inquiries from websites, Meta/Google Ads, WhatsApp, and property portals with automated source tagging and duplicate checks.',
    points: [
      'Full lifecycle stages: New, Contacted, Qualified, Negotiation, Converted, Lost',
      'Budget, property interest, location & priority tracking',
      'Complete lead activity timeline & team assignment',
    ],
  },
  {
    title: 'Calling & WhatsApp Communication',
    icon: <PhoneCall className="h-5 w-5 text-emerald-600" />,
    description:
      'Centralize call logs, browser dialer dispatches, call outcomes, and WhatsApp communication history in one unified thread.',
    points: [
      'Call duration, direction, and outcome logging',
      'Configurable Telephony & WhatsApp Business API integration',
      'Transparent integration readiness checks',
    ],
  },
  {
    title: 'Follow-up Automation Engine',
    icon: <Zap className="h-5 w-5 text-amber-600" />,
    description:
      'Create follow-up tasks, automate initial lead reminders, and catch overdue callbacks before high-intent buyers go cold.',
    points: [
      'Trigger-based automation rules on lead capture',
      'Overdue detection & real-time notifications',
      'Daily task queues for calls, WhatsApp, and site visits',
    ],
  },
  {
    title: 'Booking & Site Visit Management',
    icon: <Briefcase className="h-5 w-5 text-brand-600" />,
    description:
      'Schedule property viewings, track unit reservations, and manage deal bookings with full status history and property inventory.',
    points: [
      'Property unit inventory (Apartment, Villa, Commercial, Plot)',
      'Site visit & booking schedule tracking',
      'Booking amount & deal value ledger',
    ],
  },
  {
    title: 'Income, Expenses & Reports',
    icon: <Wallet className="h-5 w-5 text-rose-600" />,
    description:
      'Track brokerage commissions, developer payouts, ad spend, and operating expenses alongside instant CSV report exports.',
    points: [
      'Real-time Net Balance & categorized transaction history',
      'Lead, Sales, Team Performance, Revenue & Conversion reports',
      'One-click CSV export for finance and leadership',
    ],
  },
  {
    title: 'Analytics & Role Governance',
    icon: <BarChart3 className="h-5 w-5 text-sky-600" />,
    description:
      'Visualize stage-by-stage conversion funnels, source ROI, and enforce granular permissions across all 5 sales roles.',
    points: [
      'Interactive Recharts funnel & monthly revenue charts',
      'Organization-isolated multi-tenant security',
      'Security audit logs & configurable permissions',
    ],
  },
];

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onOpenBookDemo }) => {
  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 border border-brand-100">
            <CalendarCheck className="h-3.5 w-3.5" />
            Platform Capabilities
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
            Built for High-Velocity <span className="text-brand-600">Real Estate Sales</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Every tool your brokerage or developer team needs—from first lead capture to final unit
            booking and commission accounting.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => (
            <div
              key={mod.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card hover:border-brand-200 transition"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
                {mod.icon}
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">{mod.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{mod.description}</p>
              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                {mod.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-xs text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl border border-brand-100 bg-brand-50/60 p-8 text-center">
          <div className="mx-auto flex max-w-xl flex-col items-center">
            <div className="flex items-center gap-3 text-brand-700">
              <FileSpreadsheet className="h-5 w-5" />
              <Settings className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              See All 10 CRM Modules Live
            </h3>
            <p className="mt-2 text-xs text-slate-600">
              Create your organization workspace in seconds or schedule a guided walkthrough with our
              team.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/signup"
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 transition"
              >
                Create Free Workspace
              </Link>
              <button
                type="button"
                onClick={onOpenBookDemo}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:border-brand-300 transition"
              >
                Book a Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
