import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Building2, Loader2, Lock, Shield, User } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { OrganizationInfo } from '../../types';
import { formatDateTimeShort } from '../../utils/format';

interface AuditLogEntry {
  _id: string;
  userEmail?: string;
  action: string;
  resource: string;
  createdAt: string;
}

export const SettingsPage: React.FC = () => {
  const { hasPermission, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    territory: '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const [notifPrefs, setNotifPrefs] = useState({
    emailAlerts: true,
    followUpReminders: true,
    leadAssignmentAlerts: true,
    bookingUpdates: true,
    dailyDigest: false,
  });

  const [securityPrefs, setSecurityPrefs] = useState({
    twoFactorEnabled: false,
    loginAlerts: true,
  });

  const [orgForm, setOrgForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    country: 'India',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          user: {
            name: string;
            email: string;
            phone?: string;
            designation?: string;
            territory?: string;
            notificationPreferences: typeof notifPrefs;
            securitySettings: typeof securityPrefs;
          };
          organization: OrganizationInfo;
          auditLogs: AuditLogEntry[];
        };
      }>('/settings');

      const { user, organization, auditLogs: logs } = res.data.data;
      setProfile({
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
        designation: user.designation ?? '',
        territory: user.territory ?? '',
      });
      if (user.notificationPreferences) setNotifPrefs(user.notificationPreferences);
      if (user.securitySettings) setSecurityPrefs(user.securitySettings);
      setOrgForm({
        name: organization.name,
        phone: organization.phone ?? '',
        email: organization.email ?? '',
        city: organization.city ?? '',
        country: organization.country,
        timezone: organization.timezone,
        currency: organization.currency,
      });
      setAuditLogs(logs || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load settings'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.put('/settings/profile', {
        name: profile.name,
        phone: profile.phone,
        designation: profile.designation,
        territory: profile.territory,
      });
      await refreshProfile();
      setSuccessMsg('Profile updated.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update profile'));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.put('/settings/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setSuccessMsg('Password updated successfully.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to change password'));
    }
  };

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.put('/settings/notifications', notifPrefs);
      setSuccessMsg('Notification preferences saved.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to save notification preferences'));
    }
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.put('/settings/security', securityPrefs);
      setSuccessMsg('Security settings updated.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to save security settings'));
    }
  };

  const handleSaveOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.put('/settings/organization', orgForm);
      await refreshProfile();
      setSuccessMsg('Organization settings updated.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update organization settings'));
    }
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings &amp; Security</h1>
        <p className="text-xs text-slate-500">
          Manage your profile, password, notifications, organization details, and security audit logs
        </p>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* User Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
        >
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">User Profile</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Email</label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Designation</label>
              <input
                type="text"
                value={profile.designation}
                onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Save Profile
          </button>
        </form>

        {/* Password Management */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
        >
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Password Management</h2>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Update Password
          </button>
        </form>

        {/* Notification Preferences */}
        <form
          onSubmit={handleSaveNotifications}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
        >
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Notification Preferences</h2>
          </div>
          {[
            { key: 'emailAlerts', label: 'Email Alerts for critical updates' },
            { key: 'followUpReminders', label: 'Follow-up reminder notifications' },
            { key: 'leadAssignmentAlerts', label: 'Lead assignment alerts' },
            { key: 'bookingUpdates', label: 'Site visit & booking status updates' },
            { key: 'dailyDigest', label: 'Daily pipeline summary digest' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={notifPrefs[item.key as keyof typeof notifPrefs]}
                onChange={(e) =>
                  setNotifPrefs({ ...notifPrefs, [item.key]: e.target.checked })
                }
                className="accent-brand-600"
              />
              <span>{item.label}</span>
            </label>
          ))}
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Save Preferences
          </button>
        </form>

        {/* Security Settings */}
        <form
          onSubmit={handleSaveSecurity}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
        >
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Security Settings</h2>
          </div>
          <label className="flex items-center gap-2.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={securityPrefs.twoFactorEnabled}
              onChange={(e) =>
                setSecurityPrefs({ ...securityPrefs, twoFactorEnabled: e.target.checked })
              }
              className="accent-brand-600"
            />
            <span>Require two-factor verification on new devices</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={securityPrefs.loginAlerts}
              onChange={(e) =>
                setSecurityPrefs({ ...securityPrefs, loginAlerts: e.target.checked })
              }
              className="accent-brand-600"
            />
            <span>Alert me on unrecognized login events</span>
          </label>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Save Security Settings
          </button>
        </form>
      </div>

      {/* Organization Settings */}
      {hasPermission('settings:manage') && (
        <form
          onSubmit={handleSaveOrganization}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4"
        >
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Organization Settings</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Organization Name
              </label>
              <input
                type="text"
                required
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Phone</label>
              <input
                type="text"
                value={orgForm.phone}
                onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">City</label>
              <input
                type="text"
                value={orgForm.city}
                onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Update Organization
          </button>
        </form>
      )}

      {/* Audit Logs */}
      {auditLogs.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Security Audit Logs</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-2">Action</th>
                  <th className="py-2">Resource</th>
                  <th className="py-2">Actor</th>
                  <th className="py-2 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log._id}>
                    <td className="py-2 font-semibold text-brand-700">{log.action}</td>
                    <td className="py-2 text-slate-700">{log.resource}</td>
                    <td className="py-2 text-slate-500">{log.userEmail ?? 'System'}</td>
                    <td className="py-2 text-right text-slate-400">
                      {formatDateTimeShort(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
