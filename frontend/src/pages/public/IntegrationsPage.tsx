import React from 'react';
import {
  AlertCircle,
  Globe,
  KeyRound,
  Mail,
  MessageSquare,
  PhoneCall,
  Share2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface IntegrationsPageProps {
  onOpenBookDemo: () => void;
}

const INTEGRATIONS = [
  {
    name: 'Cloud Telephony / Click-to-Call',
    category: 'Voice & Dialer',
    icon: <PhoneCall className="h-5 w-5 text-brand-600" />,
    description:
      'Connect Twilio, Exotel, or MyOperator to dispatch outbound browser calls and log call recordings.',
    credentialsRequired: [
      'TELEPHONY_PROVIDER',
      'TELEPHONY_API_KEY',
      'TELEPHONY_API_SECRET',
      'TELEPHONY_FROM_NUMBER',
    ],
    modeNote:
      'Without provider credentials, Estate CRM logs all manual and dialer call records locally inside your organization database.',
  },
  {
    name: 'WhatsApp Business Cloud API',
    category: 'Messaging',
    icon: <MessageSquare className="h-5 w-5 text-emerald-600" />,
    description:
      'Send template updates, brochures, and site-visit confirmations directly from lead threads.',
    credentialsRequired: [
      'WHATSAPP_API_URL',
      'WHATSAPP_PHONE_NUMBER_ID',
      'WHATSAPP_ACCESS_TOKEN',
    ],
    modeNote:
      'Without Meta/BSP credentials, messages are stored in your CRM conversation audit log and clearly marked as awaiting provider credentials.',
  },
  {
    name: 'SMTP Transactional Email',
    category: 'Notifications & Auth',
    icon: <Mail className="h-5 w-5 text-sky-600" />,
    description:
      'Deliver password reset links, follow-up alerts, and booking confirmations via your organization SMTP relay.',
    credentialsRequired: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'],
    modeNote:
      'In local development without SMTP configured, password reset tokens are safely previewed for testing.',
  },
  {
    name: 'Website & Ad Lead Capture',
    category: 'Lead Sources',
    icon: <Globe className="h-5 w-5 text-amber-600" />,
    description:
      'Built-in API endpoints for Demo Requests, Contact Enquiries, Meta Ads, Google Ads, and property portal lead tracking.',
    credentialsRequired: ['Authenticated REST API / Webhook key per organization'],
    modeNote:
      'Website Demo & Contact forms work out-of-the-box and persist directly into MongoDB.',
  },
  {
    name: 'Property Portals & Referrals',
    category: 'Attribution',
    icon: <Share2 className="h-5 w-5 text-brand-600" />,
    description:
      'Tag leads by source (99acres / MagicBricks, Client Referral, Site Walk-in) and measure exact win rates.',
    credentialsRequired: ['Configured per Lead Source in CRM'],
    modeNote: 'All 7 default real estate lead channels are pre-configured for every new workspace.',
  },
];

export const IntegrationsPage: React.FC<IntegrationsPageProps> = ({ onOpenBookDemo }) => {
  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 border border-brand-100">
            <KeyRound className="h-3.5 w-3.5" />
            Transparent Architecture
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
            Integrations &amp; <span className="text-brand-600">External Connectors</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Estate CRM separates internal CRM logging from external carrier delivery. Live calling
            and WhatsApp delivery activate as soon as you supply your provider credentials in{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-brand-700">.env</code>.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {INTEGRATIONS.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                      {item.category}
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{item.name}</h2>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">{item.description}</p>

              <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Required Environment Credentials
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.credentialsRequired.map((envVar) => (
                    <code
                      key={envVar}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {envVar}
                    </code>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 text-[11px] text-slate-500">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>{item.modeNote}</span>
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
            Discuss Custom Integration
          </button>
          <Link
            to="/app/communications"
            className="rounded-xl border border-slate-200 px-6 py-3 text-xs font-semibold text-slate-800 hover:border-brand-300 transition"
          >
            View Integration Status in CRM
          </Link>
        </div>
      </div>
    </div>
  );
};
