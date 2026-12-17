import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  PhoneCall,
  Send,
} from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CallItem, IntegrationStatusData, LeadItem, MessageItem } from '../../types';
import { formatDateTimeShort, formatDuration } from '../../utils/format';

export const CommunicationsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [integrations, setIntegrations] = useState<IntegrationStatusData | null>(null);
  const [calls, setCalls] = useState<CallItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Dialer Form
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [callContactName, setCallContactName] = useState('');
  const [callPhone, setCallPhone] = useState('');
  const [callDirection, setCallDirection] = useState<'Outbound' | 'Inbound'>('Outbound');
  const [callChannel, setCallChannel] = useState<'Browser Dialer' | 'Inbound Call' | 'Manual Log'>('Browser Dialer');
  const [durationSeconds, setDurationSeconds] = useState('120');
  const [outcome, setOutcome] = useState('Connected');
  const [callNotes, setCallNotes] = useState('');
  const [submittingCall, setSubmittingCall] = useState(false);

  // WhatsApp / Message Form
  const [msgLeadId, setMsgLeadId] = useState('');
  const [msgContactName, setMsgContactName] = useState('');
  const [msgPhone, setMsgPhone] = useState('');
  const [msgChannel, setMsgChannel] = useState<'WhatsApp' | 'SMS' | 'Email'>('WhatsApp');
  const [msgBody, setMsgBody] = useState('');
  const [submittingMsg, setSubmittingMsg] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [commRes, leadsRes] = await Promise.all([
        apiClient.get<{
          success: boolean;
          data: {
            integrations: IntegrationStatusData;
            calls: CallItem[];
            messages: MessageItem[];
          };
        }>('/communications'),
        apiClient.get<{ success: boolean; data: { leads: LeadItem[] } }>('/leads?limit=50'),
      ]);
      setIntegrations(commRes.data.data.integrations);
      setCalls(commRes.data.data.calls);
      setMessages(commRes.data.data.messages);
      setLeads(leadsRes.data.data.leads);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load communications'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSelectLeadForCall = (leadId: string) => {
    setSelectedLeadId(leadId);
    const found = leads.find((l) => l._id === leadId);
    if (found) {
      setCallContactName(found.name);
      setCallPhone(found.phone);
    }
  };

  const handleSelectLeadForMessage = (leadId: string) => {
    setMsgLeadId(leadId);
    const found = leads.find((l) => l._id === leadId);
    if (found) {
      setMsgContactName(found.name);
      setMsgPhone(found.phone);
    }
  };

  const handleLogCall = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingCall(true);
    setError(null);
    setInfoMsg(null);
    try {
      const res = await apiClient.post<{ success: boolean; message: string }>(
        '/communications/calls',
        {
          leadId: selectedLeadId || undefined,
          contactName: callContactName,
          phoneNumber: callPhone,
          direction: callDirection,
          channel: callChannel,
          durationSeconds: Number(durationSeconds) || 0,
          outcome,
          notes: callNotes,
        }
      );
      setInfoMsg(res.data.message);
      setCallNotes('');
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to record call'));
    } finally {
      setSubmittingCall(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingMsg(true);
    setError(null);
    setInfoMsg(null);
    try {
      const res = await apiClient.post<{ success: boolean; message: string }>(
        '/communications/messages',
        {
          leadId: msgLeadId || undefined,
          contactName: msgContactName,
          phoneNumber: msgPhone,
          channel: msgChannel,
          direction: 'Outbound',
          body: msgBody,
        }
      );
      setInfoMsg(res.data.message);
      setMsgBody('');
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to log message'));
    } finally {
      setSubmittingMsg(false);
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
        <h1 className="text-xl font-bold text-slate-900">Calling &amp; Communication</h1>
        <p className="text-xs text-slate-500">
          Click-to-call dialer, call outcome logging, and WhatsApp conversation history
        </p>
      </div>

      {/* Integration Status Transparency Banner */}
      {integrations && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            className={`rounded-2xl border p-4 text-xs ${
              integrations.telephony.configured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50/70 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {integrations.telephony.configured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              )}
              <span>Telephony / Click-to-Call Status</span>
            </div>
            <p className="mt-1">{integrations.telephony.statusMessage}</p>
            {!integrations.telephony.configured && (
              <div className="mt-2 flex flex-wrap gap-1">
                {integrations.telephony.requiredEnvVars.map((v) => (
                  <code key={v} className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                    {v}
                  </code>
                ))}
              </div>
            )}
          </div>

          <div
            className={`rounded-2xl border p-4 text-xs ${
              integrations.whatsapp.configured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50/70 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {integrations.whatsapp.configured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              )}
              <span>WhatsApp Business Cloud API Status</span>
            </div>
            <p className="mt-1">{integrations.whatsapp.statusMessage}</p>
            {!integrations.whatsapp.configured && (
              <div className="mt-2 flex flex-wrap gap-1">
                {integrations.whatsapp.requiredEnvVars.map((v) => (
                  <code key={v} className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                    {v}
                  </code>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {infoMsg && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs text-brand-800">
          {infoMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Interactive Dialer + WhatsApp Composer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Click-to-Call & Call Logger */}
        {hasPermission('calls:create') && (
          <form
            onSubmit={handleLogCall}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <PhoneCall className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Click-to-Call &amp; Call Log</h2>
                <p className="text-[11px] text-slate-500">
                  Dispatch browser call or record manual call outcome
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Select Lead (Optional)
              </label>
              <select
                value={selectedLeadId}
                onChange={(e) => handleSelectLeadForCall(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="">-- Manual Contact --</option>
                {leads.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name} ({l.phone})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={callContactName}
                  onChange={(e) => setCallContactName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={callPhone}
                  onChange={(e) => setCallPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Direction</label>
                <select
                  value={callDirection}
                  onChange={(e) => setCallDirection(e.target.value as 'Outbound' | 'Inbound')}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="Outbound">Outbound</option>
                  <option value="Inbound">Inbound</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Channel</label>
                <select
                  value={callChannel}
                  onChange={(e) =>
                    setCallChannel(
                      e.target.value as 'Browser Dialer' | 'Inbound Call' | 'Manual Log'
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="Browser Dialer">Browser Dialer</option>
                  <option value="Inbound Call">Inbound Call</option>
                  <option value="Manual Log">Manual Log</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Duration (sec)
                </label>
                <input
                  type="number"
                  min="0"
                  value={durationSeconds}
                  onChange={(e) => setDurationSeconds(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Call Outcome</label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {[
                  'Connected',
                  'Demo Booked',
                  'Site Visit Scheduled',
                  'Follow-up',
                  'No Answer',
                  'Busy',
                  'Not Interested',
                ].map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Call Notes</label>
              <textarea
                rows={2}
                value={callNotes}
                onChange={(e) => setCallNotes(e.target.value)}
                placeholder="Key buyer requirements or next step..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={submittingCall}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {submittingCall && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <PhoneCall className="h-3.5 w-3.5" />
              Log / Dispatch Call
            </button>
          </form>
        )}

        {/* WhatsApp / Message Thread Composer */}
        {hasPermission('messages:create') && (
          <form
            onSubmit={handleSendMessage}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  WhatsApp &amp; Messaging Interface
                </h2>
                <p className="text-[11px] text-slate-500">
                  Compose WhatsApp follow-ups or log client conversations
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Select Lead (Optional)
              </label>
              <select
                value={msgLeadId}
                onChange={(e) => handleSelectLeadForMessage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="">-- Manual Contact --</option>
                {leads.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name} ({l.phone})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={msgContactName}
                  onChange={(e) => setMsgContactName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Phone *</label>
                <input
                  type="tel"
                  required
                  value={msgPhone}
                  onChange={(e) => setMsgPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">Channel</label>
                <select
                  value={msgChannel}
                  onChange={(e) => setMsgChannel(e.target.value as 'WhatsApp' | 'SMS' | 'Email')}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="SMS">SMS</option>
                  <option value="Email">Email</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Message *</label>
              <textarea
                rows={4}
                required
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Hi, sharing the floor plan and site visit schedule..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={submittingMsg}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submittingMsg && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <Send className="h-3.5 w-3.5" />
              Send / Log Message
            </button>
          </form>
        )}
      </div>

      {/* Call History & Conversation History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Recent Call Logs</h2>
          <div className="mt-4 space-y-2.5">
            {calls.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No calls recorded yet.</p>
            ) : (
              calls.map((c) => (
                <div key={c._id} className="rounded-xl border border-slate-100 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {c.contactName} ({c.phoneNumber})
                    </span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
                      {c.outcome}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-500">
                    <span>{c.direction}</span>
                    <span>&bull; {c.channel}</span>
                    <span>&bull; {formatDuration(c.durationSeconds)}</span>
                    <span>&bull; {c.providerStatus}</span>
                  </div>
                  {c.notes && <p className="mt-1.5 text-[11px] text-slate-600">{c.notes}</p>}
                  <div className="mt-1 text-[10px] text-slate-400">
                    {formatDateTimeShort(c.calledAt)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <h2 className="text-sm font-bold text-slate-900">Conversation History</h2>
          <div className="mt-4 space-y-2.5">
            {messages.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No messages logged yet.</p>
            ) : (
              messages.map((m) => (
                <div
                  key={m._id}
                  className={`rounded-xl border p-3 text-xs ${
                    m.direction === 'Outbound'
                      ? 'border-emerald-100 bg-emerald-50/40'
                      : 'border-slate-100 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {m.contactName} &bull; {m.channel} ({m.direction})
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">
                      {m.deliveryStatus}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-700">{m.body}</p>
                  <div className="mt-1 text-[10px] text-slate-400">
                    {formatDateTimeShort(m.sentAt)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
