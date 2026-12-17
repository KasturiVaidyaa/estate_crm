import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient, extractApiError } from '../../api/client';
import { Logo } from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { AuthUser } from '../../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.post<{
        success: boolean;
        data: { token: string; user: AuthUser };
      }>('/auth/login', { email: email.trim(), password });

      loginWithToken(res.data.data.token, res.data.data.user);
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Estate@123');
  };

  return (
    <div className="estate-hero-gradient flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Sign in to Estate CRM</h1>
          <p className="mt-1 text-xs text-slate-500">
            Access your organization&apos;s unified real estate pipeline
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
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
                placeholder="priya@skylineestates.demo"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-semibold text-brand-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-10 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        {/* Demo Seeded Accounts Quick-Fill */}
        <div className="mt-6 rounded-xl border border-brand-100 bg-brand-50/50 p-3.5">
          <div className="text-[11px] font-bold text-brand-800">
            Demo Workspace (Skyline Estates Pvt Ltd)
          </div>
          <p className="mt-0.5 text-[11px] text-slate-600">
            Click a role below to pre-fill credentials (<code className="font-semibold">Estate@123</code>):
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[
              { label: 'Super Admin', email: 'priya@skylineestates.demo' },
              { label: 'Sales Manager', email: 'ananya@skylineestates.demo' },
              { label: 'Sales Exec', email: 'rohan@skylineestates.demo' },
              { label: 'Marketer', email: 'meera@skylineestates.demo' },
              { label: 'Telecaller', email: 'dev@skylineestates.demo' },
            ].map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemoUser(acc.email)}
                className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-brand-700 hover:bg-brand-100 transition"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          New to Estate CRM?{' '}
          <Link to="/signup" className="font-semibold text-brand-600 hover:underline">
            Create an organization workspace
          </Link>
        </p>
      </div>
    </div>
  );
};
