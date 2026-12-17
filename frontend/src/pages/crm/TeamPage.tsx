import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Shield, UserPlus, Users, X } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  PermissionDefinition,
  RoleItem,
  RoleName,
  TeamGroupItem,
  TeamMemberItem,
} from '../../types';
import { formatCurrencyINR } from '../../utils/format';

interface MemberPerf {
  userId: string;
  assignedLeads: number;
  convertedLeads: number;
  conversionRate: number;
  bookingsCount: number;
  dealValue: number;
}

const ROLES: RoleName[] = [
  'Super Admin',
  'Sales Manager',
  'Sales Executive',
  'Marketer',
  'Telecaller',
];

export const TeamPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [members, setMembers] = useState<TeamMemberItem[]>([]);
  const [teams, setTeams] = useState<TeamGroupItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [allPermissions, setAllPermissions] = useState<PermissionDefinition[]>([]);
  const [performance, setPerformance] = useState<MemberPerf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    roleName: 'Sales Executive' as RoleName,
    designation: '',
    territory: '',
    monthlyTarget: '15',
    teamId: '',
  });
  const [savingInvite, setSavingInvite] = useState(false);

  const [teamName, setTeamName] = useState('');
  const [teamTerritory, setTeamTerritory] = useState('');
  const [teamQuota, setTeamQuota] = useState('40');

  const [selectedRoleForPerms, setSelectedRoleForPerms] = useState<RoleItem | null>(null);

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          members: TeamMemberItem[];
          teams: TeamGroupItem[];
          roles: RoleItem[];
          allPermissions: PermissionDefinition[];
          memberPerformance: MemberPerf[];
        };
      }>('/team');
      setMembers(res.data.data.members);
      setTeams(res.data.data.teams);
      setRoles(res.data.data.roles);
      setAllPermissions(res.data.data.allPermissions);
      setPerformance(res.data.data.memberPerformance);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load team overview'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingInvite(true);
    setError(null);
    try {
      await apiClient.post('/team/members', {
        ...inviteForm,
        monthlyTarget: Number(inviteForm.monthlyTarget) || 10,
      });
      setSuccessMsg(`Invited ${inviteForm.name} as ${inviteForm.roleName}.`);
      setInviteOpen(false);
      setInviteForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        roleName: 'Sales Executive',
        designation: '',
        territory: '',
        monthlyTarget: '15',
        teamId: '',
      });
      void loadTeam();
    } catch (err) {
      setError(extractApiError(err, 'Failed to invite team member'));
    } finally {
      setSavingInvite(false);
    }
  };

  const handleRoleChange = async (memberId: string, roleName: RoleName) => {
    try {
      await apiClient.put(`/team/members/${memberId}`, { roleName });
      setSuccessMsg('Member role updated.');
      void loadTeam();
    } catch (err) {
      setError(extractApiError(err, 'Unable to change role'));
    }
  };

  const handleToggleActive = async (member: TeamMemberItem) => {
    try {
      await apiClient.put(`/team/members/${member._id}`, { isActive: !member.isActive });
      setSuccessMsg(
        `${member.name} ${!member.isActive ? 'reactivated' : 'deactivated'}.`
      );
      void loadTeam();
    } catch (err) {
      setError(extractApiError(err, 'Unable to update member status'));
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/team/groups', {
        name: teamName,
        territory: teamTerritory,
        monthlyQuota: Number(teamQuota) || 40,
        memberIds: [],
      });
      setSuccessMsg(`Team "${teamName}" created.`);
      setTeamName('');
      setTeamTerritory('');
      void loadTeam();
    } catch (err) {
      setError(extractApiError(err, 'Unable to create team'));
    }
  };

  const handleSaveRolePermissions = async () => {
    if (!selectedRoleForPerms) return;
    try {
      await apiClient.put(`/team/roles/${selectedRoleForPerms._id}/permissions`, {
        permissions: selectedRoleForPerms.permissions,
      });
      setSuccessMsg(`Permissions updated for ${selectedRoleForPerms.name}.`);
      setSelectedRoleForPerms(null);
      void loadTeam();
    } catch (err) {
      setError(extractApiError(err, 'Unable to save permissions'));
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Team Management &amp; RBAC</h1>
          <p className="text-xs text-slate-500">
            Manage employees, roles, permissions, teams, and performance metrics
          </p>
        </div>
        {hasPermission('team:manage') && (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <UserPlus className="h-4 w-4" />
            Invite Member
          </button>
        )}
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

      {/* Employee Directory & Performance Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Team Directory &amp; Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Territory / Team</th>
                <th className="px-4 py-3">Assigned Leads</th>
                <th className="px-4 py-3">Converted (Rate)</th>
                <th className="px-4 py-3">Deal Value</th>
                <th className="px-4 py-3">Status</th>
                {hasPermission('team:manage') && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => {
                const perf = performance.find((p) => p.userId === m._id);
                return (
                  <tr key={m._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{m.name}</div>
                      <div className="text-[11px] text-slate-500">{m.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      {hasPermission('team:manage') ? (
                        <select
                          value={m.roleId?.name}
                          onChange={(e) => handleRoleChange(m._id, e.target.value as RoleName)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-brand-700"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
                          {m.roleId?.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{m.territory || 'Pan-Org'}</div>
                      {m.teamId && (
                        <div className="text-[10px] text-slate-400">{m.teamId.name}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {perf?.assignedLeads ?? 0}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">
                      {perf?.convertedLeads ?? 0} ({perf?.conversionRate ?? 0}%)
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatCurrencyINR(perf?.dealValue ?? 0)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          m.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {m.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {hasPermission('team:manage') && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(m)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          {m.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teams & Role Permissions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sales Teams */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Sales Teams &amp; Territories</h2>
          </div>

          <div className="space-y-2.5">
            {teams.length === 0 ? (
              <p className="text-xs text-slate-400">No teams configured yet.</p>
            ) : (
              teams.map((t) => (
                <div key={t._id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{t.name}</span>
                    <span className="text-[11px] font-semibold text-brand-700">
                      Quota: {t.monthlyQuota} deals
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Territory: {t.territory || 'General'} &bull; Members: {t.memberIds.length}
                  </div>
                </div>
              ))
            )}
          </div>

          {hasPermission('team:manage') && (
            <form onSubmit={handleCreateTeam} className="border-t border-slate-100 pt-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Create New Team</div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Team name"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={teamTerritory}
                  onChange={(e) => setTeamTerritory(e.target.value)}
                  placeholder="Territory"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  value={teamQuota}
                  onChange={(e) => setTeamQuota(e.target.value)}
                  placeholder="Quota"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Create Team
              </button>
            </form>
          )}
        </div>

        {/* Role Permissions Overview */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Roles &amp; Permissions Matrix</h2>
          </div>

          <div className="space-y-2.5">
            {roles.map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{r.name}</div>
                  <div className="text-[11px] text-slate-500">{r.description}</div>
                  <div className="mt-1 text-[10px] font-semibold text-brand-600">
                    {r.permissions.length} permissions enabled
                  </div>
                </div>
                {hasPermission('roles:manage') && r.name !== 'Super Admin' && (
                  <button
                    type="button"
                    onClick={() => setSelectedRoleForPerms({ ...r })}
                    className="shrink-0 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Configure
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invite Member Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Invite Team Member</h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleInviteMember} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={inviteForm.name}
                  onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Work Email *</label>
                <input
                  type="email"
                  required
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Temporary Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={inviteForm.password}
                  onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Role *</label>
                <select
                  value={inviteForm.roleName}
                  onChange={(e) =>
                    setInviteForm({ ...inviteForm, roleName: e.target.value as RoleName })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Designation</label>
                <input
                  type="text"
                  value={inviteForm.designation}
                  onChange={(e) => setInviteForm({ ...inviteForm, designation: e.target.value })}
                  placeholder="e.g. Property Advisor"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Territory</label>
                <input
                  type="text"
                  value={inviteForm.territory}
                  onChange={(e) => setInviteForm({ ...inviteForm, territory: e.target.value })}
                  placeholder="e.g. Mumbai South"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInvite}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  {savingInvite && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Permissions Modal */}
      {selectedRoleForPerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Permissions for {selectedRoleForPerms.name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedRoleForPerms(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {allPermissions.map((perm) => {
                const checked = selectedRoleForPerms.permissions.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    className="flex items-start gap-2 rounded-xl border border-slate-100 p-2.5 text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? selectedRoleForPerms.permissions.filter((p) => p !== perm.key)
                          : [...selectedRoleForPerms.permissions, perm.key];
                        setSelectedRoleForPerms({ ...selectedRoleForPerms, permissions: next });
                      }}
                      className="mt-0.5 accent-brand-600"
                    />
                    <div>
                      <div className="font-semibold text-slate-800">{perm.key}</div>
                      <div className="text-[10px] text-slate-500">{perm.description}</div>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedRoleForPerms(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveRolePermissions}
                className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
