import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, Plus, Power, Zap } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AutomationRuleItem, FollowUpItem, LeadItem } from '../../types';
import { formatDateTimeShort } from '../../utils/format';

export const FollowUpsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [rules, setRules] = useState<AutomationRuleItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Follow-up Form
  const [leadId, setLeadId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'Call' | 'WhatsApp' | 'Email' | 'Site Visit' | 'Meeting' | 'Task'>('Call');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('High');
  const [description, setDescription] = useState('');
  const [savingTask, setSavingTask] = useState(false);

  // Automation Rule Form
  const [ruleName, setRuleName] = useState('');
  const [ruleDesc, setRuleDesc] = useState('');
  const [ruleTrigger, setRuleTrigger] = useState<'LeadCreated' | 'LeadStatusChanged' | 'FollowUpOverdue' | 'BookingCreated'>('LeadCreated');
  const [ruleAction, setRuleAction] = useState<'AssignRoundRobin' | 'CreateFollowUpTask' | 'SendNotification' | 'EscalateToManager'>('CreateFollowUpTask');
  const [delayMinutes, setDelayMinutes] = useState('60');
  const [savingRule, setSavingRule] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [fuRes, leadsRes] = await Promise.all([
        apiClient.get<{
          success: boolean;
          data: { followUps: FollowUpItem[]; automationRules: AutomationRuleItem[] };
        }>('/followups', { params: { status: statusFilter } }),
        apiClient.get<{ success: boolean; data: { leads: LeadItem[] } }>('/leads?limit=50'),
      ]);
      setFollowUps(fuRes.data.data.followUps);
      setRules(fuRes.data.data.automationRules);
      setLeads(leadsRes.data.data.leads);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load follow-ups'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTask(true);
    setError(null);
    try {
      await apiClient.post('/followups', {
        leadId,
        title,
        type,
        dueDate,
        priority,
        description,
      });
      setSuccessMsg('Follow-up reminder scheduled.');
      setTitle('');
      setDescription('');
      setDueDate('');
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to schedule follow-up'));
    } finally {
      setSavingTask(false);
    }
  };

  const handleMarkComplete = async (id: string) => {
    try {
      await apiClient.put(`/followups/${id}`, {
        status: 'Completed',
        completionNotes: 'Completed from Follow-up Automation queue',
      });
      setSuccessMsg('Follow-up marked as completed.');
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to update follow-up'));
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRule(true);
    setError(null);
    try {
      await apiClient.post('/automation-rules', {
        name: ruleName,
        description: ruleDesc,
        trigger: ruleTrigger,
        actionType: ruleAction,
        delayMinutes: Number(delayMinutes) || 0,
        isActive: true,
      });
      setSuccessMsg('Automation rule created.');
      setRuleName('');
      setRuleDesc('');
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to create automation rule'));
    } finally {
      setSavingRule(false);
    }
  };

  const handleToggleRule = async (id: string) => {
    try {
      await apiClient.patch(`/automation-rules/${id}/toggle`);
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to toggle rule'));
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
          <h1 className="text-xl font-bold text-slate-900">Follow-up Automation</h1>
          <p className="text-xs text-slate-500">
            Schedule follow-up tasks, monitor overdue reminders, and configure workflow rules
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="All">All Tasks &amp; History</option>
          <option value="Pending">Pending</option>
          <option value="Overdue">Overdue</option>
          <option value="Completed">Completed</option>
        </select>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Schedule Follow-up Form */}
        {hasPermission('followups:manage') && (
          <form
            onSubmit={handleCreateFollowUp}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-600" />
              <h2 className="text-sm font-bold text-slate-900">Schedule Follow-up Reminder</h2>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Lead *</label>
              <select
                required
                value={leadId}
                onChange={(e) => setLeadId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="">Select a lead...</option>
                {leads.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name} — {l.propertyInterest}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Task Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Call to confirm Saturday site visit"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Type</label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(
                      e.target.value as 'Call' | 'WhatsApp' | 'Email' | 'Site Visit' | 'Meeting' | 'Task'
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  {['Call', 'WhatsApp', 'Email', 'Site Visit', 'Meeting', 'Task'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Priority</label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as 'Low' | 'Medium' | 'High' | 'Urgent')
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  {['Low', 'Medium', 'High', 'Urgent'].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Due Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Notes</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={savingTask}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {savingTask ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Schedule Reminder
            </button>
          </form>
        )}

        {/* Follow-up Queue & History */}
        <div
          className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card ${
            hasPermission('followups:manage') ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <h2 className="text-sm font-bold text-slate-900">Follow-up Reminders &amp; History</h2>
          <div className="mt-4 space-y-2.5">
            {followUps.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                No follow-ups in this filter.
              </p>
            ) : (
              followUps.map((fu) => (
                <div
                  key={fu._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{fu.title}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          fu.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : fu.status === 'Overdue'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-brand-50 text-brand-700'
                        }`}
                      >
                        {fu.status}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Lead: <strong>{fu.leadId?.name}</strong> ({fu.type}) &bull; Assigned to:{' '}
                      {fu.assignedTo?.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-400">
                      Due: {formatDateTimeShort(fu.dueDate)} &bull; Priority: {fu.priority}
                    </div>
                  </div>
                  {fu.status !== 'Completed' && hasPermission('followups:manage') && (
                    <button
                      type="button"
                      onClick={() => handleMarkComplete(fu._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Done
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Automation Rules */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card ${
            hasPermission('automation:manage') ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Active Automation Workflows</h2>
          </div>
          <div className="mt-4 space-y-3">
            {rules.map((rule) => (
              <div
                key={rule._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">{rule.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{rule.description}</div>
                  <div className="mt-1 flex gap-2 text-[10px] font-medium text-brand-700">
                    <span>Trigger: {rule.trigger}</span>
                    <span>&bull; Action: {rule.actionType}</span>
                    <span>&bull; Runs: {rule.executionCount}</span>
                  </div>
                </div>
                {hasPermission('automation:manage') ? (
                  <button
                    type="button"
                    onClick={() => handleToggleRule(rule._id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      rule.isActive
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                    }`}
                  >
                    <Power className="h-3 w-3" />
                    {rule.isActive ? 'Running' : 'Paused'}
                  </button>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    {rule.isActive ? 'Running' : 'Paused'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {hasPermission('automation:manage') && (
          <form
            onSubmit={handleCreateRule}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">Create Automation Rule</h2>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Rule Name *</label>
              <input
                type="text"
                required
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="e.g. Instant Hot Lead Follow-up"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Description *</label>
              <input
                type="text"
                required
                value={ruleDesc}
                onChange={(e) => setRuleDesc(e.target.value)}
                placeholder="What this workflow automates..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Trigger</label>
                <select
                  value={ruleTrigger}
                  onChange={(e) =>
                    setRuleTrigger(
                      e.target.value as
                        | 'LeadCreated'
                        | 'LeadStatusChanged'
                        | 'FollowUpOverdue'
                        | 'BookingCreated'
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="LeadCreated">Lead Created</option>
                  <option value="LeadStatusChanged">Lead Status Changed</option>
                  <option value="FollowUpOverdue">Follow-up Overdue</option>
                  <option value="BookingCreated">Booking Created</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Action</label>
                <select
                  value={ruleAction}
                  onChange={(e) =>
                    setRuleAction(
                      e.target.value as
                        | 'AssignRoundRobin'
                        | 'CreateFollowUpTask'
                        | 'SendNotification'
                        | 'EscalateToManager'
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="CreateFollowUpTask">Create Follow-up Task</option>
                  <option value="SendNotification">Send Notification</option>
                  <option value="EscalateToManager">Escalate to Manager</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Delay (minutes)
              </label>
              <input
                type="number"
                min="0"
                value={delayMinutes}
                onChange={(e) => setDelayMinutes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={savingRule}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {savingRule && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Automation Rule
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
