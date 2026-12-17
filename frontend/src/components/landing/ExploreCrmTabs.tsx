import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GitBranch,
  Layers,
  MessageSquare,
  Mic,
  Phone,
  PhoneCall,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface ExploreCrmTabsProps {
  onOpenBookDemo: () => void;
}

type TabId = 'leads' | 'calling' | 'automation' | 'team' | 'analytics';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'leads', label: 'Lead Management', icon: <Users className="h-4 w-4" /> },
  { id: 'calling', label: 'Calling & Communication', icon: <PhoneCall className="h-4 w-4" /> },
  { id: 'automation', label: 'Follow-up Automation', icon: <Zap className="h-4 w-4" /> },
  { id: 'team', label: 'Team Management', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
];

const SAMPLE_DIRECTORY = [
  { name: 'Sneha Kulkarni', company: 'Veloce Cloud', source: 'WhatsApp', score: 94, status: 'Qualified', owner: 'Rohan' },
  { name: 'Vikram Desai', company: 'PayGrid Labs', source: 'Website', score: 88, status: 'Contacted', owner: 'Ananya' },
  { name: 'Meera Krishnan', company: 'Bharat Freight', source: 'Meta Ads', score: 81, status: 'New', owner: 'Dev' },
  { name: 'Kabir Malhotra', company: 'Apex Retail', source: 'Google Ads', score: 74, status: 'Follow-up', owner: 'Rohan' },
];

const FUNNEL_DATA = [
  { stage: 'Captured', count: 4820, fill: '#6D28D9' },
  { stage: 'Qualified', count: 3190, fill: '#7C3AED' },
  { stage: 'Demo', count: 2040, fill: '#EDE9FE' },
  { stage: 'Proposal', count: 1490, fill: '#EDE9FE' },
  { stage: 'Won', count: 1184, fill: '#10B981' },
];

export const ExploreCrmTabs: React.FC<ExploreCrmTabsProps> = ({ onOpenBookDemo }) => {
  const [activeTab, setActiveTab] = useState<TabId>('leads');
  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [scoreFilter, setScoreFilter] = useState('All Scores');
  const [playSpeed, setPlaySpeed] = useState('1.5x');

  const filteredDirectory = useMemo(() => {
    return SAMPLE_DIRECTORY.filter((row) => {
      if (sourceFilter !== 'All Sources' && row.source !== sourceFilter) return false;
      if (scoreFilter === '80+' && row.score < 80) return false;
      return true;
    });
  }, [sourceFilter, scoreFilter]);

  return (
    <section className="bg-slate-50/70 py-20 border-y border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          {activeTab === 'leads' ? (
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Explore <span className="text-brand-600">CRM</span> In Action
            </h2>
          ) : (
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 border border-brand-100">
                {TABS.find((t) => t.id === activeTab)?.icon}
                Explore CRM &bull; {TABS.find((t) => t.id === activeTab)?.label}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {activeTab === 'calling' && (
                  <>
                    Every Call &amp; Message <span className="text-brand-600">In One Thread.</span>
                  </>
                )}
                {activeTab === 'automation' && (
                  <>
                    Never Miss A <span className="text-brand-600">Follow-Up Again.</span>
                  </>
                )}
                {activeTab === 'team' && (
                  <>
                    Align Reps, Managers &amp; <span className="text-brand-600">Permissions.</span>
                  </>
                )}
                {activeTab === 'analytics' && (
                  <>
                    Turn Pipeline Data Into <span className="text-brand-600">Clear Forecasts.</span>
                  </>
                )}
              </h2>
            </div>
          )}
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            {activeTab === 'leads' &&
              'Discover how our CRM simplifies every stage of your revenue workflow with focused, real-time tools.'}
            {activeTab === 'calling' &&
              'Place one-click calls, record conversations automatically, and follow up on WhatsApp without leaving the lead record.'}
            {activeTab === 'automation' &&
              'Automate reminders, task creation, and instant notifications so high-intent leads are always contacted first.'}
            {activeTab === 'team' &&
              'Structure territories, control data visibility with role-based permissions, and coach reps using live activity metrics.'}
            {activeTab === 'analytics' &&
              'Monitor conversion bottlenecks, source ROI, and rep productivity in real time without manual spreadsheets.'}
          </p>
        </div>

        {/* Interactive Tab Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-sm">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 border-b-2 border-brand-600 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT PANEL */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-7">
            {activeTab === 'leads' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Lead Directory</h3>
                    <p className="text-xs text-slate-500">
                      Capture, deduplicate, and route inbound leads
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBookDemo}
                    className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition"
                  >
                    + Add Lead
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    aria-label="Filter by source"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                  >
                    <option value="All Sources">All Sources</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Website">Website</option>
                    <option value="Meta Ads">Meta Ads</option>
                    <option value="Google Ads">Google Ads</option>
                  </select>
                  <select
                    value={scoreFilter}
                    onChange={(e) => setScoreFilter(e.target.value)}
                    aria-label="Filter by score"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                  >
                    <option value="All Scores">Score: 60+</option>
                    <option value="80+">Score: 80+</option>
                  </select>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Owner: Any
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-2.5">Lead</th>
                        <th className="py-2.5">Company</th>
                        <th className="py-2.5">Score</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDirectory.map((row) => (
                        <tr key={row.name} className="hover:bg-slate-50/60">
                          <td className="py-3 font-semibold text-slate-800">{row.name}</td>
                          <td className="py-3 text-slate-500">{row.company}</td>
                          <td className="py-3 font-bold text-brand-600">{row.score}</td>
                          <td className="py-3 text-right">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                row.status === 'Qualified'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : row.status === 'Contacted'
                                    ? 'bg-brand-50 text-brand-700'
                                    : row.status === 'New'
                                      ? 'bg-sky-50 text-sky-700'
                                      : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {activeTab === 'calling' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Unified Dialer &amp; WhatsApp Inbox
                    </h3>
                    <p className="text-xs text-slate-500">
                      Kavya Iyer &bull; CloudBridge &bull; +91 98204 51290
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white">
                    <PhoneCall className="h-3 w-3" /> Call Active 04:12
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-brand-100 bg-brand-50/50 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                      <Mic className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800">Discovery Call Recording</div>
                      <div className="text-[11px] text-slate-500">
                        Auto-transcribed &bull; Sentiment: Positive
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlaySpeed((s) => (s === '1.5x' ? '1.0x' : '1.5x'))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
                  >
                    <Play className="h-3 w-3" /> Play {playSpeed}
                  </button>
                </div>

                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700">
                    <span>WhatsApp Message Sent</span>
                    <span>10:42 AM</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-700">
                    &ldquo;Hi Kavya, sharing the enterprise pricing deck and onboarding timeline we
                    discussed on our call.&rdquo;
                  </p>
                </div>

                <div className="mt-5">
                  <div className="text-xs font-bold text-slate-800">Recent Call &amp; Message Log</div>
                  <table className="mt-2 w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400">
                        <th className="py-2">Contact</th>
                        <th className="py-2">Channel</th>
                        <th className="py-2">Duration</th>
                        <th className="py-2 text-right">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2.5 font-semibold text-slate-800">Arjun Mehta &bull; FinScale</td>
                        <td className="py-2.5 text-slate-500">WhatsApp</td>
                        <td className="py-2.5 text-slate-500">2m ago</td>
                        <td className="py-2.5 text-right">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Connected
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-semibold text-slate-800">Sneha Kulkarni &bull; Veloce Cloud</td>
                        <td className="py-2.5 text-slate-500">Browser Dialer</td>
                        <td className="py-2.5 text-slate-500">06:45</td>
                        <td className="py-2.5 text-right">
                          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                            Demo Booked
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-semibold text-slate-800">Vikram Desai &bull; PayGrid Labs</td>
                        <td className="py-2.5 text-slate-500">Inbound Call</td>
                        <td className="py-2.5 text-slate-500">03:18</td>
                        <td className="py-2.5 text-right">
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            Follow-up
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {activeTab === 'automation' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Follow-up Workflow Engine</h3>
                    <p className="text-xs text-slate-500">
                      3 active sequences &bull; 98.4% SLA compliance
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                    Active
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[
                    { step: '1', text: 'Trigger: New Inbound Demo Request', timing: 'Instant' },
                    { step: '2', text: 'Action: Assign Rep & Send WhatsApp Intro', timing: '< 30s' },
                    { step: '3', text: 'Reminder: Schedule Follow-up Call', timing: '+24 Hours' },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-[11px] font-bold text-white">
                          {item.step}
                        </span>
                        <span className="text-xs font-semibold text-slate-800">{item.text}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-brand-600">{item.timing}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-2.5">
                  <div className="text-xs font-bold text-slate-800">Active Automation Rules</div>
                  {[
                    { title: 'WhatsApp Instant Lead Greeting', sub: 'Runs on Meta Ads & Website forms' },
                    { title: 'Overdue Follow-up Escalation', sub: 'Notifies Ananya Sharma after 2 hours' },
                  ].map((rule) => (
                    <div
                      key={rule.title}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800">{rule.title}</div>
                        <div className="text-[11px] text-slate-500">{rule.sub}</div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Running
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'team' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Sales Team &amp; Permissions</h3>
                    <p className="text-xs text-slate-500">
                      Role-based access &amp; territory assignments
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBookDemo}
                    className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition"
                  >
                    + Invite Member
                  </button>
                </div>

                <div className="mt-4 divide-y divide-slate-100">
                  {[
                    { name: 'Rohan Verma', sub: 'Enterprise AE • Mumbai & Pune', stat: '92% Quota', role: 'Sales Rep', badge: 'bg-brand-50 text-brand-700' },
                    { name: 'Ananya Sharma', sub: 'Regional Lead • West India', stat: '86% Quota', role: 'Sales Manager', badge: 'bg-sky-50 text-sky-700' },
                    { name: 'Dev Patel', sub: 'Inside Sales • Bengaluru', stat: '78% Quota', role: 'Telecaller', badge: 'bg-amber-50 text-amber-700' },
                    { name: 'Priya Nair', sub: 'VP of Sales • Pan-India', stat: 'Full Access', role: 'Super Admin', badge: 'bg-emerald-50 text-emerald-700' },
                  ].map((member) => (
                    <div key={member.name} className="flex items-center justify-between py-3">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{member.name}</div>
                        <div className="text-[11px] text-slate-500">{member.sub}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-medium text-slate-500">{member.stat}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${member.badge}`}>
                          {member.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'analytics' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Revenue &amp; Conversion Analytics
                    </h3>
                    <p className="text-xs text-slate-500">Q4 Forecast vs Closed Won &bull; Last 30 Days</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBookDemo}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Export CSV
                  </button>
                </div>

                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Lead-to-Won Funnel</span>
                    <span className="font-semibold text-brand-600">24.6% Overall Conversion</span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={FUNNEL_DATA}>
                        <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {FUNNEL_DATA.map((entry) => (
                            <Cell key={entry.stage} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="font-bold text-slate-700">Top Lead Sources by Conversion</div>
                  {[
                    { name: 'WhatsApp Business', rate: '31.4% Win Rate', color: 'text-emerald-600' },
                    { name: 'Website Demo Forms', rate: '26.8% Win Rate', color: 'text-brand-600' },
                    { name: 'Meta & Google Ads', rate: '19.2% Win Rate', color: 'text-slate-600' },
                  ].map((src) => (
                    <div
                      key={src.name}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                    >
                      <span className="font-medium text-slate-700">{src.name}</span>
                      <span className={`font-bold ${src.color}`}>{src.rate}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* RIGHT PANEL */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-5">
            {activeTab === 'leads' ? (
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Manage Every Lead With Precision
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Capture leads from web forms, ads, and WhatsApp into one clean database with
                  automatic deduplication and instant routing.
                </p>
                <div className="mt-6 space-y-3">
                  {[
                    { icon: <Sparkles className="h-4 w-4 text-brand-600" />, text: 'Multi-channel lead capture & sync' },
                    { icon: <Layers className="h-4 w-4 text-brand-600" />, text: 'Automatic duplicate detection & merge' },
                    { icon: <GitBranch className="h-4 w-4 text-brand-600" />, text: 'Round-robin & territory assignment' },
                    { icon: <Clock className="h-4 w-4 text-brand-600" />, text: 'Complete 360-degree customer timeline' },
                  ].map((item) => (
                    <div
                      key={item.text}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50">
                        {item.icon}
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                {/* 3 KPI Tiles */}
                <div className="grid grid-cols-3 gap-2.5">
                  {activeTab === 'calling' && (
                    <>
                      <MiniStat label="Calls Logged" value="1,428" />
                      <MiniStat label="Avg Response" value="4m 18s" accent="text-brand-600" />
                      <MiniStat label="Connect Rate" value="94%" accent="text-emerald-600" />
                    </>
                  )}
                  {activeTab === 'automation' && (
                    <>
                      <MiniStat label="SLA Compliance" value="98.4%" accent="text-emerald-600" />
                      <MiniStat label="First Reply" value="< 30s" accent="text-brand-600" />
                      <MiniStat label="Auto Tasks" value="38" />
                    </>
                  )}
                  {activeTab === 'team' && (
                    <>
                      <MiniStat label="Active Seats" value="148" />
                      <MiniStat label="Team Quota" value="88.4%" accent="text-brand-600" />
                      <MiniStat label="Access SLA" value="99.9%" accent="text-emerald-600" />
                    </>
                  )}
                  {activeTab === 'analytics' && (
                    <>
                      <MiniStat label="Closed Won" value="₹3.42 Cr" />
                      <MiniStat label="Win Rate" value="24.6%" accent="text-brand-600" />
                      <MiniStat label="Avg Cycle" value="18 Days" />
                    </>
                  )}
                </div>

                {/* Feature Rows */}
                <div className="mt-5 space-y-2.5">
                  {(activeTab === 'calling'
                    ? [
                        { icon: <PhoneCall className="h-4 w-4 text-brand-600" />, text: 'Click-to-call browser dialer' },
                        { icon: <Mic className="h-4 w-4 text-brand-600" />, text: 'Automatic call recording & transcripts' },
                        { icon: <MessageSquare className="h-4 w-4 text-brand-600" />, text: 'Two-way WhatsApp Business messaging' },
                        { icon: <TrendingUp className="h-4 w-4 text-brand-600" />, text: 'Unified communication audit log' },
                      ]
                    : activeTab === 'automation'
                      ? [
                          { icon: <Bell className="h-4 w-4 text-brand-600" />, text: 'Real-time SLA & overdue alerts' },
                          { icon: <Clock className="h-4 w-4 text-brand-600" />, text: 'Recurring follow-up cadences' },
                          { icon: <CheckCircle2 className="h-4 w-4 text-brand-600" />, text: 'Auto-generated daily task queues' },
                          { icon: <Sparkles className="h-4 w-4 text-brand-600" />, text: 'Rule-driven next best actions' },
                        ]
                      : activeTab === 'team'
                        ? [
                            { icon: <ShieldCheck className="h-4 w-4 text-brand-600" />, text: 'Granular role-based access control' },
                            { icon: <Users className="h-4 w-4 text-brand-600" />, text: 'Pod & territory team hierarchies' },
                            { icon: <UserPlus className="h-4 w-4 text-brand-600" />, text: 'Real-time rep workload balancing' },
                            { icon: <TrendingUp className="h-4 w-4 text-brand-600" />, text: 'Quota & leaderboard tracking' },
                          ]
                        : [
                            { icon: <Layers className="h-4 w-4 text-brand-600" />, text: 'Stage-by-stage funnel conversion' },
                            { icon: <TrendingUp className="h-4 w-4 text-brand-600" />, text: 'Weighted pipeline & revenue forecasts' },
                            { icon: <Sparkles className="h-4 w-4 text-brand-600" />, text: 'Campaign & channel ROI attribution' },
                            { icon: <FileSpreadsheet className="h-4 w-4 text-brand-600" />, text: 'Scheduled executive CSV reports' },
                          ]
                  ).map((row) => (
                    <div
                      key={row.text}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50">
                        {row.icon}
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{row.text}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onOpenBookDemo}
                    className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 transition"
                  >
                    Book a Demo
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBookDemo}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call Now
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const MiniStat: React.FC<{ label: string; value: string; accent?: string }> = ({
  label,
  value,
  accent = 'text-slate-900',
}) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
    <div className={`mt-1 text-base font-extrabold ${accent}`}>{value}</div>
  </div>
);
