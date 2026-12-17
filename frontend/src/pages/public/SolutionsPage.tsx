import React from 'react';
import { Briefcase, CheckCircle2, Headphones, Megaphone, Shield, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SolutionsPageProps {
  onOpenBookDemo: () => void;
}

const SOLUTIONS = [
  {
    role: 'Super Admin',
    tagline: 'Complete Organization Governance & Financial Visibility',
    icon: <Shield className="h-6 w-6 text-white" />,
    accent: 'bg-brand-600',
    description:
      'Oversee multi-project pipelines, manage role permissions, inspect security audit logs, and track organization-wide income and expenses.',
    capabilities: [
      'Full control over Roles & Permission matrices',
      'Organization settings, security & audit log monitoring',
      'Income, expense & net balance oversight',
      'Team creation and executive CSV reporting',
    ],
  },
  {
    role: 'Sales Manager',
    tagline: 'Pipeline Velocity, Lead Distribution & Quota Coaching',
    icon: <TrendingUp className="h-6 w-6 text-white" />,
    accent: 'bg-emerald-600',
    description:
      'Balance lead workloads across territories, monitor follow-up SLA compliance, approve bookings, and track rep quota attainment.',
    capabilities: [
      'Lead assignment and workload rebalancing',
      'Team performance & conversion funnel analytics',
      'Automation rules & overdue follow-up escalation',
      'Booking management & revenue forecasting',
    ],
  },
  {
    role: 'Sales Executive',
    tagline: 'Focused Rep Workspace for Closures & Site Visits',
    icon: <Briefcase className="h-6 w-6 text-white" />,
    accent: 'bg-brand-700',
    description:
      'Stay on top of assigned buyers, schedule property viewings, log client conversations, and move high-intent deals to booking.',
    capabilities: [
      'Daily follow-up queue and site visit schedules',
      'Complete 360-degree lead notes and timeline',
      'Unit reservation & deal booking workflows',
      'Click-to-call & WhatsApp communication logging',
    ],
  },
  {
    role: 'Marketer',
    tagline: 'Source Attribution, Campaign ROI & Automated Capture',
    icon: <Megaphone className="h-6 w-6 text-white" />,
    accent: 'bg-sky-600',
    description:
      'Measure which channels—Meta Ads, Google Ads, WhatsApp, or property portals—deliver qualified buyers and closed bookings.',
    capabilities: [
      'Lead source performance & win-rate reporting',
      'Automated welcome rules on inbound lead capture',
      'Conversion funnel analysis & CSV exports',
      'Real-time campaign lead volume tracking',
    ],
  },
  {
    role: 'Telecaller',
    tagline: 'High-Speed Calling Desk & Callback Discipline',
    icon: <Headphones className="h-6 w-6 text-white" />,
    accent: 'bg-amber-600',
    description:
      'Qualify inbound inquiries rapidly, log call outcomes, trigger follow-up reminders, and book site visits for field sales executives.',
    capabilities: [
      'Browser dialer & manual call outcome logging',
      'Callback queue & follow-up reminder tracking',
      'Quick lead qualification & status updates',
      'Site visit scheduling handoff to Sales Executives',
    ],
  },
];

export const SolutionsPage: React.FC<SolutionsPageProps> = ({ onOpenBookDemo }) => {
  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Role-Tailored <span className="text-brand-600">Solutions</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Estate CRM enforces role-based permissions across both the UI and REST APIs so every
            team member sees the exact tools they need.
          </p>
        </div>

        <div className="mt-14 space-y-6">
          {SOLUTIONS.map((sol) => (
            <div
              key={sol.role}
              className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-5">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${sol.accent}`}>
                  {sol.icon}
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">{sol.role}</h2>
                <p className="text-xs font-semibold text-brand-600">{sol.tagline}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{sol.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                {sol.capabilities.map((cap) => (
                  <div
                    key={cap}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs font-medium text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onOpenBookDemo}
            className="rounded-xl bg-brand-600 px-6 py-3 text-xs font-semibold text-white hover:bg-brand-700 transition"
          >
            Book a Role-Based Walkthrough
          </button>
          <Link
            to="/login"
            className="rounded-xl border border-slate-200 px-6 py-3 text-xs font-semibold text-slate-800 hover:border-brand-300 transition"
          >
            Sign In to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
};
