import { useState } from 'react';
import { Copy, Download, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { exportLeadsToCsv } from '../../data/storage';
import { LeadStatus } from '../../types/atelier';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const STATUSES: LeadStatus[] = ['New', 'Qualified', 'Proposal Sent', 'Won', 'Archived'];

interface LeadAiDraft {
  qualificationSummary: string;
  suggestedTier: string;
  estimatedTimeline: string;
  emailSubject: string;
  emailDraft: string;
}

export function LeadsCrmView() {
  const { db, updateDb, submitLead, getAuthToken, pushToast } = useAtelier();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(db.leads[0]?.id || null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const [aiDrafts, setAiDrafts] = useState<Record<string, LeadAiDraft>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');

  const filtered = db.leads.filter((l) => {
    const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.domain.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const selected = db.leads.find((l) => l.id === selectedId) || filtered[0] || null;

  const handleAddManual = () => {
    if (!newName.trim() || !newEmail.trim()) return;
    const created = submitLead({
      name: newName.trim(),
      company: 'Manual Entry',
      email: newEmail.trim(),
      domain: newDomain.trim(),
      topic: 'Website design',
      budget: '$6,000 – $10,000',
      message: 'Added manually inside Studio Desk CRM.',
    });
    setSelectedId(created.id);
    setNewName('');
    setNewDomain('');
    setNewEmail('');
    setShowAdd(false);
    pushToast('Lead added to pipeline', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono-label text-[var(--mute)] block mb-1">
            Client Intake & Domain Pipeline
          </span>
          <h1 className="font-display text-3xl sm:text-4xl">Leads CRM</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--ink)] whitespace-nowrap shrink-0"
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
          <button
            type="button"
            onClick={() => {
              exportLeadsToCsv(db);
              pushToast('Exported leads CSV', 'success');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] whitespace-nowrap shrink-0"
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="p-4 border border-[var(--rule)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Contact name *"
            className="px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
          />
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Email *"
            className="px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
          />
          <input
            type="text"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            placeholder="Domain (e.g. acme.co)"
            className="px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
          />
          <button
            type="button"
            onClick={handleAddManual}
            className="px-4 py-2 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            Save Lead
          </button>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[var(--mute)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, company, domain..."
            aria-label="Search leads"
            className="w-full pl-9 pr-3 py-2 text-sm bg-[var(--surface)] border border-[var(--rule)]"
          />
        </div>

        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter leads by status">
          {(['All', ...STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                  : 'bg-[var(--surface)] border-[var(--rule)] hover:border-[var(--ink)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 border border-[var(--rule)] bg-[var(--surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--rule)] font-mono-label text-[var(--mute)]">
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Domain</th>
                <th className="py-3 px-4">Scope</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-[var(--mute)]">
                    No matching enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedId(lead.id)}
                    className={`cursor-pointer transition-colors ${
                      selected?.id === lead.id ? 'bg-[var(--paper-2)]' : 'hover:bg-[var(--paper)]'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold">{lead.name}</div>
                      <div className="text-xs text-[var(--mute)]">{lead.company || lead.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono-label text-[var(--accent)]">
                      {lead.domain || '—'}
                    </td>
                    <td className="py-3 px-4 text-xs">{lead.topic}</td>
                    <td className="py-3 px-4">
                      <select
                        value={lead.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          updateDb((prev) => ({
                            ...prev,
                            leads: prev.leads.map((l) =>
                              l.id === lead.id
                                ? { ...l, status: e.target.value as LeadStatus }
                                : l
                            ),
                          }))
                        }
                        aria-label={`Change status for ${lead.name}`}
                        className="px-2 py-1 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)]"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Selected Lead Inspector */}
        <div className="xl:col-span-5 border border-[var(--rule)] bg-[var(--surface)] p-5 space-y-4">
          {!selected ? (
            <div className="py-12 text-center text-sm text-[var(--mute)]">
              Select a lead to view brief and notes.
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--rule)]">
                <div>
                  <span className="font-mono-label text-[var(--mute)]">
                    {new Date(selected.createdAt).toLocaleDateString()} · {selected.budget}
                  </span>
                  <h2 className="font-display text-2xl mt-1">{selected.name}</h2>
                  <div className="text-xs text-[var(--ink-soft)]">
                    {selected.email} {selected.domain ? `· ${selected.domain}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteId(selected.id)}
                  className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                  aria-label="Delete lead"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <div className="font-mono-label text-[var(--mute)] mb-1">Project Brief</div>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed bg-[var(--paper)] p-3 border border-[var(--rule)]">
                  {selected.message}
                </p>
              </div>

              <div>
                <label className="font-mono-label text-[var(--mute)] block mb-1">
                  Partner Notes
                </label>
                <textarea
                  rows={3}
                  value={selected.notes}
                  onChange={(e) =>
                    updateDb((prev) => ({
                      ...prev,
                      leads: prev.leads.map((l) =>
                        l.id === selected.id ? { ...l, notes: e.target.value } : l
                      ),
                    }))
                  }
                  placeholder="Add discovery call notes or proposal status..."
                  className="w-full p-3 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>

              {/* AI Brief Qualifier & Reply Drafter */}
              <div className="pt-3 border-t border-[var(--rule)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-label text-[var(--accent-display)]">
                    AI Partner Copilot
                  </span>
                  <button
                    type="button"
                    disabled={aiLoadingId === selected.id}
                    onClick={async () => {
                      setAiError('');
                      const token = getAuthToken();
                      if (!token) {
                        setAiError('Sign in to Studio Desk to run AI lead analysis.');
                        return;
                      }
                      setAiLoadingId(selected.id);
                      try {
                        const res = await fetch('/api/ai/lead-reply', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({
                            name: selected.name,
                            company: selected.company,
                            topic: selected.topic,
                            budget: selected.budget,
                            message: selected.message,
                            brandName: db.brand?.studioName || 'Northfield',
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          setAiError(data.error || 'AI analysis unavailable.');
                          return;
                        }
                        setAiDrafts((prev) => ({ ...prev, [selected.id]: data as LeadAiDraft }));
                        pushToast('AI scope summary & reply drafted', 'success');
                      } catch {
                        setAiError('Network error contacting AI endpoint.');
                      } finally {
                        setAiLoadingId(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold hover:opacity-90 disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {aiLoadingId === selected.id ? 'Analyzing...' : 'Qualify & Draft Reply'}
                    </span>
                  </button>
                </div>

                {aiError && <p className="text-xs text-[var(--hot)]">{aiError}</p>}

                {aiDrafts[selected.id] && (
                  <div className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] space-y-2.5 text-xs">
                    <div className="font-semibold">
                      Suggested Scope: {aiDrafts[selected.id].suggestedTier} (
                      {aiDrafts[selected.id].estimatedTimeline})
                    </div>
                    <p className="text-[var(--ink-soft)] leading-relaxed">
                      {aiDrafts[selected.id].qualificationSummary}
                    </p>
                    <div className="pt-2 border-t border-[var(--rule)] space-y-1">
                      <div className="font-mono-label text-[var(--mute)]">
                        Subject: {aiDrafts[selected.id].emailSubject}
                      </div>
                      <p className="text-[var(--ink-soft)] whitespace-pre-line leading-relaxed">
                        {aiDrafts[selected.id].emailDraft}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const draft = `Subject: ${aiDrafts[selected.id].emailSubject}\n\n${aiDrafts[selected.id].emailDraft}`;
                          navigator.clipboard?.writeText(draft);
                          pushToast('Copied AI email draft to clipboard', 'success');
                        }}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-display)] hover:underline"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy email reply</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete lead record?"
        description="This permanently removes the enquiry from your local Leads CRM."
        confirmLabel="Delete lead"
        destructive
        onConfirm={() => {
          if (deleteId) {
            updateDb((prev) => ({
              ...prev,
              leads: prev.leads.filter((l) => l.id !== deleteId),
            }));
            setDeleteId(null);
            pushToast('Lead removed');
          }
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
