import React from 'react';
import { Building2, Lock, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AboutPageProps {
  onOpenBookDemo: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenBookDemo }) => {
  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 border border-brand-100">
            By Glory Quick &bull; GloryQuick IT Solutions
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
            Built to Bring Clarity to <span className="text-brand-600">Real Estate Revenue</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600">
            Estate CRM was engineered by GloryQuick IT Solutions to replace fragmented spreadsheets,
            lost WhatsApp follow-ups, and disconnected booking logs with one unified platform.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              icon: <Building2 className="h-5 w-5 text-brand-600" />,
              title: 'Purpose-Built for Real Estate',
              desc: 'From inquiry source attribution and site-visit scheduling to unit reservations and brokerage payouts, every workflow reflects real property sales cycles.',
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-emerald-600" />,
              title: 'Strict Organization Isolation',
              desc: 'Multi-tenant architecture ensures every organization’s leads, team members, bookings, and financial transactions remain strictly isolated.',
            },
            {
              icon: <Users className="h-5 w-5 text-sky-600" />,
              title: 'Aligned Across 5 Sales Roles',
              desc: 'Super Admins, Sales Managers, Sales Executives, Marketers, and Telecallers collaborate in one shared system with granular permission controls.',
            },
            {
              icon: <Lock className="h-5 w-5 text-amber-600" />,
              title: 'Security & Auditability First',
              desc: 'Powered by JWT authentication, bcrypt hashing, rate-limited endpoints, Zod input validation, and audit logs for sensitive actions.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                {card.icon}
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{card.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onOpenBookDemo}
            className="rounded-xl bg-brand-600 px-6 py-3 text-xs font-semibold text-white hover:bg-brand-700 transition"
          >
            Schedule a Product Walkthrough
          </button>
          <Link
            to="/contact"
            className="rounded-xl border border-slate-200 px-6 py-3 text-xs font-semibold text-slate-800 hover:border-brand-300 transition"
          >
            Contact Our Team
          </Link>
        </div>
      </div>
    </div>
  );
};
