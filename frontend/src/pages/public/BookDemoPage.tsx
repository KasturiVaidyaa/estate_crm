import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Loader2, ShieldCheck } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';

const IST_SLOTS = [
  '10:00 AM - 10:30 AM IST',
  '11:30 AM - 12:00 PM IST',
  '02:00 PM - 02:30 PM IST',
  '04:00 PM - 04:30 PM IST',
  '05:30 PM - 06:00 PM IST',
];

const COUNTRY_CODES = ['+91 (IN)', '+971 (AE)', '+1 (US)', '+44 (UK)', '+65 (SG)'];

export const BookDemoPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91 (IN)');
  const [mobileNumber, setMobileNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await apiClient.post<{ success: boolean; message: string }>(
        '/public/demo-requests',
        {
          fullName: fullName.trim(),
          workEmail: workEmail.trim(),
          countryCode,
          mobileNumber: mobileNumber.trim(),
          companyName: companyName.trim(),
          preferredDate,
          timeSlot,
        }
      );
      setSuccessMsg(res.data.message);
      setFullName('');
      setWorkEmail('');
      setMobileNumber('');
      setCompanyName('');
      setPreferredDate('');
      setTimeSlot('');
    } catch (err) {
      setError(extractApiError(err, 'Failed to schedule demo'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="estate-hero-gradient py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 border border-brand-100">
            Personalized Walkthrough
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            Book Your <span className="text-brand-600">Estate CRM</span> Demo
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            See how Estate CRM unifies lead capture, follow-up automation, bookings, and
            role-based dashboards for your real estate sales team.
          </p>

          <div className="mt-8 space-y-4 text-xs text-slate-700">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 text-brand-600" />
              <span>Tailored to your property inventory &amp; team structure</span>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-brand-600" />
              <span>30-minute live session in Indian Standard Time (IST)</span>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-brand-600" />
              <span>Includes telephony &amp; WhatsApp integration guidance</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-7">
          {successMsg ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h2 className="mt-3 text-lg font-bold text-emerald-900">Demo Request Scheduled</h2>
              <p className="mt-2 text-xs text-emerald-700">{successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Work Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Mobile Number *</label>
                <div className="mt-1 flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="98765 43210"
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Company Name *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Skyline Estates Pvt Ltd"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Time Slot (IST) *
                  </label>
                  <select
                    required
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                  >
                    <option value="">Select IST slot</option>
                    {IST_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Preferred slot pending confirmation (Indian Standard Time - IST).
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60 transition"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Schedule My Demo
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
