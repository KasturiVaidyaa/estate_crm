import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiError } from '../../api/client';
import { Logo } from '../../components/common/Logo';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await apiClient.post<{
        success: boolean;
        message: string;
        devResetToken?: string;
      }>('/auth/forgot-password', { email: email.trim() });
      setMessage(res.data.message);
      if (res.data.devResetToken) {
        setDevResetToken(res.data.devResetToken);
      }
    } catch (err) {
      setError(extractApiError(err, 'Unable to process password reset request'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="estate-hero-gradient flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Forgot Password</h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your work email to receive password reset instructions
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{message}</span>
            </div>
            {devResetToken && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-white p-2.5 text-[11px] text-slate-700">
                <div className="font-semibold text-slate-900">
                  Local Dev Reset Link (SMTP not configured):
                </div>
                <Link
                  to={`/reset-password?token=${devResetToken}`}
                  className="mt-1 inline-block font-semibold text-brand-600 underline break-all"
                >
                  Continue to Reset Password &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Work Email</label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Request Reset Link
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};
