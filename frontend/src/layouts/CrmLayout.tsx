import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';
import { NotificationItem } from '../types';
import { formatDateTimeShort } from '../utils/format';

interface SidebarItem {
  label: string;
  to: string;
  permission: string;
  icon: React.ReactNode;
}

const SIDEBAR_MODULES: SidebarItem[] = [
  { label: 'Dashboard', to: '/app/dashboard', permission: 'dashboard:view', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Lead Management', to: '/app/leads', permission: 'leads:view', icon: <Users className="h-4 w-4" /> },
  { label: 'Calling & Communication', to: '/app/communications', permission: 'calls:view', icon: <PhoneCall className="h-4 w-4" /> },
  { label: 'Follow-up Automation', to: '/app/followups', permission: 'followups:view', icon: <Zap className="h-4 w-4" /> },
  { label: 'Team Management', to: '/app/team', permission: 'team:view', icon: <ShieldCheck className="h-4 w-4" /> },
  { label: 'Analytics', to: '/app/analytics', permission: 'analytics:view', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Booking Management', to: '/app/bookings', permission: 'bookings:view', icon: <CalendarCheck className="h-4 w-4" /> },
  { label: 'Income & Expenses', to: '/app/finance', permission: 'finance:view', icon: <Wallet className="h-4 w-4" /> },
  { label: 'Reports', to: '/app/reports', permission: 'reports:view', icon: <FileSpreadsheet className="h-4 w-4" /> },
  { label: 'Settings', to: '/app/settings', permission: 'settings:view', icon: <Settings className="h-4 w-4" /> },
];

export const CrmLayout: React.FC = () => {
  const { user, hasPermission, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: { notifications: NotificationItem[]; unreadCount: number };
      }>('/notifications');
      setNotifications(res.data.data.notifications);
      setUnreadCount(res.data.data.unreadCount);
    } catch {
      // Ignore notification fetch failure silently
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await apiClient.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleModules = SIDEBAR_MODULES.filter((item) => hasPermission(item.permission));

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50/70">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <Link to="/app/dashboard" onClick={() => setSidebarOpen(false)}>
            <Logo subtitle={user?.organizationName || 'Workspace'} />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleModules.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="rounded-xl bg-brand-50/70 p-3">
            <div className="flex items-center gap-2 text-[11px] font-bold text-brand-800">
              <BarChart3 className="h-3.5 w-3.5 text-brand-600" />
              <span>{user?.roleName}</span>
            </div>
            <div className="mt-0.5 truncate text-[11px] text-slate-500">
              {user?.organizationName}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="text-xs font-bold text-slate-900">{user?.organizationName}</div>
              <div className="text-[11px] text-slate-400">
                Real Estate Revenue Operations
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-700 sm:inline-block"
            >
              Public Site
            </Link>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-brand-600 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`rounded-xl p-2.5 text-xs ${
                            n.isRead ? 'bg-white' : 'bg-brand-50/60'
                          }`}
                        >
                          <div className="font-semibold text-slate-800">{n.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-600">{n.message}</div>
                          <div className="mt-1 text-[10px] text-slate-400">
                            {formatDateTimeShort(n.createdAt)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Pill */}
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {initials}
              </div>
              <div className="hidden text-left leading-tight sm:block">
                <div className="text-xs font-semibold text-slate-900">{user?.name}</div>
                <div className="text-[10px] font-medium text-brand-600">{user?.roleName}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
