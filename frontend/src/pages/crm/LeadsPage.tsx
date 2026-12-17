import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Eye,
  Loader2,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  LeadActivityItem,
  LeadItem,
  LeadPriority,
  LeadStatus,
  TeamMemberItem,
} from '../../types';
import { formatCurrencyINR, formatDateShort, formatDateTimeShort } from '../../utils/format';

const STATUS_OPTIONS: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Negotiation',
  'Converted',
  'Lost',
];

const PRIORITY_OPTIONS: LeadPriority[] = ['Low', 'Medium', 'High', 'Hot'];

const SOURCE_OPTIONS = [
  'Website Demo Forms',
  'WhatsApp Business',
  'Meta Ads',
  'Google Ads',
  '99acres / MagicBricks',
  'Client Referral',
  'Site Walk-in',
];

interface LeadFormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  propertyInterest: string;
  budget: string;
  location: string;
  assignedTo: string;
  status: LeadStatus;
  priority: LeadPriority;
  followUpDate: string;
  notes: string;
}

const EMPTY_FORM: LeadFormState = {
  name: '',
  email: '',
  phone: '',
  company: '',
  source: 'Website Demo Forms',
  propertyInterest: '',
  budget: '',
  location: '',
  assignedTo: '',
  status: 'New',
  priority: 'Medium',
  followUpDate: '',
  notes: '',
};

export const LeadsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadItem | null>(null);
  const [form, setForm] = useState<LeadFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [detailLead, setDetailLead] = useState<LeadItem | null>(null);
  const [activities, setActivities] = useState<LeadActivityItem[]>([]);
  const [noteInput, setNoteInput] = useState('');

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          leads: LeadItem[];
          pagination: { totalPages: number };
        };
      }>('/leads', {
        params: {
          search: search || undefined,
          status: statusFilter,
          priority: priorityFilter,
          sortBy,
          sortOrder: 'desc',
          page,
          limit: 12,
        },
      });
      setLeads(res.data.data.leads);
      setTotalPages(Math.max(1, res.data.data.pagination.totalPages));
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch leads'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, sortBy, page]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    if (!hasPermission('team:view')) return;
    apiClient
      .get<{ success: boolean; data: { members: TeamMemberItem[] } }>('/team')
      .then((res) => setTeamMembers(res.data.data.members.filter((m) => m.isActive)))
      .catch(() => {
        // ignore if role lacks team:view
      });
  }, [hasPermission]);

  const openCreateModal = () => {
    setEditingLead(null);
    setForm(EMPTY_FORM);
    setFormModalOpen(true);
  };

  const openEditModal = (lead: LeadItem) => {
    setEditingLead(lead);
    setForm({
      name: lead.name,
      email: lead.email ?? '',
      phone: lead.phone,
      company: lead.company ?? '',
      source: lead.source,
      propertyInterest: lead.propertyInterest,
      budget: lead.budget ? String(lead.budget) : '',
      location: lead.location,
      assignedTo: lead.assignedTo?._id ?? '',
      status: lead.status,
      priority: lead.priority,
      followUpDate: lead.followUpDate ? lead.followUpDate.slice(0, 10) : '',
      notes: lead.notes ?? '',
    });
    setFormModalOpen(true);
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...form,
        budget: Number(form.budget) || 0,
      };
      if (editingLead) {
        await apiClient.put(`/leads/${editingLead._id}`, payload);
        setSuccessMsg(`Updated lead "${form.name}".`);
      } else {
        await apiClient.post('/leads', payload);
        setSuccessMsg(`Added lead "${form.name}".`);
      }
      setFormModalOpen(false);
      void loadLeads();
    } catch (err) {
      setError(extractApiError(err, 'Unable to save lead'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLead = async (lead: LeadItem) => {
    if (!window.confirm(`Delete lead "${lead.name}"? This cannot be undone.`)) return;
    try {
      await apiClient.delete(`/leads/${lead._id}`);
      setSuccessMsg(`Lead "${lead.name}" deleted.`);
      void loadLeads();
    } catch (err) {
      setError(extractApiError(err, 'Unable to delete lead'));
    }
  };

  const handleQuickAssign = async (leadId: string, assignedTo: string) => {
    if (!assignedTo) return;
    try {
      await apiClient.patch(`/leads/${leadId}/assign`, { assignedTo });
      setSuccessMsg('Lead assignment updated.');
      void loadLeads();
    } catch (err) {
      setError(extractApiError(err, 'Failed to assign lead'));
    }
  };

  const openLeadDetails = async (lead: LeadItem) => {
    setDetailLead(lead);
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: { lead: LeadItem; activities: LeadActivityItem[] };
      }>(`/leads/${lead._id}`);
      setDetailLead(res.data.data.lead);
      setActivities(res.data.data.activities);
    } catch {
      setActivities([]);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailLead || !noteInput.trim()) return;
    try {
      await apiClient.post(`/leads/${detailLead._id}/notes`, { note: noteInput.trim() });
      setNoteInput('');
      void openLeadDetails(detailLead);
    } catch (err) {
      setError(extractApiError(err, 'Unable to add note'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Lead Management</h1>
          <p className="text-xs text-slate-500">
            Track real estate inquiries, assignments, priorities, and customer history
          </p>
        </div>
        {hasPermission('leads:create') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 transition"
          >
            <Plus className="h-4 w-4" />
            Add Lead
          </button>
        )}
      </div>

      {successMsg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by name, phone, property, or location..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-brand-600 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => {
            setPage(1);
            setPriorityFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Priorities</option>
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          <option value="createdAt">Sort: Newest First</option>
          <option value="budget">Sort: Highest Budget</option>
          <option value="score">Sort: Lead Score</option>
          <option value="followUpDate">Sort: Follow-up Date</option>
        </select>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
        {loading ? (
          <div className="flex h-52 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
          </div>
        ) : leads.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500">
            No leads found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Lead</th>
                  <th className="px-4 py-3">Property &amp; Location</th>
                  <th className="px-4 py-3">Source &amp; Budget</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Follow-up</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{lead.name}</div>
                      <div className="text-[11px] text-slate-500">{lead.phone}</div>
                      {lead.email && <div className="text-[10px] text-slate-400">{lead.email}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{lead.propertyInterest}</div>
                      <div className="text-[11px] text-slate-500">{lead.location}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-700">{lead.source}</div>
                      <div className="text-[11px] font-bold text-brand-700">
                        {formatCurrencyINR(lead.budget)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {hasPermission('leads:assign') && teamMembers.length > 0 ? (
                        <select
                          value={lead.assignedTo?._id ?? ''}
                          onChange={(e) => handleQuickAssign(lead._id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700"
                        >
                          <option value="">Unassigned</option>
                          {teamMembers.map((m) => (
                            <option key={m._id} value={m._id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-700">
                          <UserCheck className="h-3.5 w-3.5 text-brand-600" />
                          {lead.assignedTo?.name ?? 'Unassigned'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          lead.priority === 'Hot'
                            ? 'bg-rose-50 text-rose-700'
                            : lead.priority === 'High'
                              ? 'bg-amber-50 text-amber-700'
                              : lead.priority === 'Medium'
                                ? 'bg-brand-50 text-brand-700'
                                : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {lead.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          lead.status === 'Converted'
                            ? 'bg-emerald-50 text-emerald-700'
                            : lead.status === 'Qualified'
                              ? 'bg-brand-50 text-brand-700'
                              : lead.status === 'Negotiation'
                                ? 'bg-amber-50 text-amber-700'
                                : lead.status === 'Lost'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {formatDateShort(lead.followUpDate)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openLeadDetails(lead)}
                          title="View Details & Timeline"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {hasPermission('leads:update') && (
                          <button
                            type="button"
                            onClick={() => openEditModal(lead)}
                            title="Edit Lead"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-brand-50 hover:text-brand-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                        )}
                        {hasPermission('leads:delete') && (
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead)}
                            title="Delete Lead"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Lead Modal */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingLead ? 'Edit Lead' : 'Add New Lead'}
              </h2>
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLead} className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Phone *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Lead Source *</label>
                <select
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {SOURCE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Property Interest *
                </label>
                <input
                  type="text"
                  required
                  value={form.propertyInterest}
                  onChange={(e) => setForm({ ...form, propertyInterest: e.target.value })}
                  placeholder="e.g. Skyline Crest 3BHK"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Budget (INR)</label>
                <input
                  type="number"
                  min="0"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  placeholder="e.g. 25000000"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Location *</label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Worli, Mumbai"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Assigned Employee
                </label>
                <select
                  value={form.assignedTo}
                  onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Unassigned</option>
                  {teamMembers.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.roleId?.name})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as LeadPriority })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Follow-up Date</label>
                <input
                  type="date"
                  value={form.followUpDate}
                  onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Company</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingLead ? 'Save Changes' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Details & Activity History Modal */}
      {detailLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col bg-white p-6 shadow-2xl overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{detailLead.name}</h2>
                <p className="text-xs text-slate-500">
                  {detailLead.phone} {detailLead.email ? `• ${detailLead.email}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailLead(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <span className="text-slate-400">Property Interest:</span>
                <div className="font-semibold text-slate-800">{detailLead.propertyInterest}</div>
              </div>
              <div>
                <span className="text-slate-400">Budget:</span>
                <div className="font-bold text-brand-700">
                  {formatCurrencyINR(detailLead.budget)}
                </div>
              </div>
              <div>
                <span className="text-slate-400">Location:</span>
                <div className="font-semibold text-slate-800">{detailLead.location}</div>
              </div>
              <div>
                <span className="text-slate-400">Source:</span>
                <div className="font-semibold text-slate-800">{detailLead.source}</div>
              </div>
            </div>

            {detailLead.notes && (
              <div className="mt-4 rounded-xl border border-slate-100 p-3 text-xs text-slate-600">
                <div className="font-bold text-slate-800">Notes</div>
                <p className="mt-1">{detailLead.notes}</p>
              </div>
            )}

            {hasPermission('leads:update') && (
              <form onSubmit={handleAddNote} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add an activity note..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  Add Note
                </button>
              </form>
            )}

            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Activity Timeline
              </h3>
              <div className="mt-3 space-y-3">
                {activities.length === 0 ? (
                  <p className="text-xs text-slate-400">No activity recorded yet.</p>
                ) : (
                  activities.map((act) => (
                    <div key={act._id} className="rounded-xl border border-slate-100 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">{act.title}</span>
                        <span className="text-[10px] text-slate-400">
                          {formatDateTimeShort(act.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{act.description}</p>
                      {act.userId?.name && (
                        <div className="mt-1 text-[10px] text-brand-600">By {act.userId.name}</div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
