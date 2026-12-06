import { ChangeEvent, useState } from 'react';
import { Archive, Database, Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { downloadTextFile, exportAtelierBundleZip } from '../../data/storage';
import { AtelierDatabase, FeatureFlags } from '../../types/atelier';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const FLAG_META: { key: keyof FeatureFlags; label: string; desc: string }[] = [
  {
    key: 'customCursor',
    label: 'Editorial Reticle Cursor (Desktop)',
    desc: 'Subtle pointer reticle on fine-pointer desktop displays.',
  },
  {
    key: 'chatbotDemo',
    label: 'Studio Guide FAQ Assistant',
    desc: 'Bottom-right local FAQ & scope search widget.',
  },
  {
    key: 'newsletterPoster',
    label: 'Tilted Indigo Newsletter Card',
    desc: 'Monthly studio note signup section on Live Site.',
  },
  {
    key: 'keyboardShortcuts',
    label: 'Global Keyboard Shortcuts (? & ⌘K)',
    desc: 'Enable single-key shortcut guide and quick launcher.',
  },
  {
    key: 'maintenanceBanner',
    label: 'Booking Slot Announcement Bar',
    desc: 'Slim monochrome banner above the Live Site top bar.',
  },
  {
    key: 'aiTools',
    label: 'AI Launchpad, Concierge & Brief Refiner',
    desc: 'Gemini 4 Hydrogen powered client kit generator, CRM reply drafter, and visitor tools.',
  },
];

export function SettingsFlagsView() {
  const { db, updateDb, resetAll, startCleanClientWorkspace, pushToast } = useAtelier();
  const [confirmReset, setConfirmReset] = useState<'seed' | 'clean' | null>(null);

  const toggleFlag = (key: keyof FeatureFlags) => {
    updateDb((prev) => ({
      ...prev,
      flags: { ...prev.flags, [key]: !prev.flags[key] },
    }));
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AtelierDatabase;
        if (!parsed.pages || !parsed.theme) throw new Error('Invalid ATELIER backup schema');
        updateDb(() => parsed, true);
        pushToast('Imported workspace JSON backup', 'success');
      } catch {
        pushToast('Invalid backup JSON file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono-label text-[var(--mute)] block mb-1">
          Feature Flags, White-Label Starter &amp; Server Persistence
        </span>
        <h1 className="font-display text-3xl sm:text-4xl">Settings &amp; Sync</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Feature Flags */}
        <div className="lg:col-span-7 bento-card divide-y divide-[var(--rule)] overflow-hidden">
          <div className="p-5 font-mono-label text-[var(--mute)]">Runtime Feature Flags</div>
          {FLAG_META.map((item) => {
            const active = db.flags[item.key];
            return (
              <div key={item.key} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold">{item.label}</div>
                  <div className="text-xs text-[var(--ink-soft)]">{item.desc}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggleFlag(item.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                      : 'bg-[var(--paper)] text-[var(--mute)] border-[var(--rule)]'
                  }`}
                >
                  {active ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Backup / Export / Clean Starter / Reset */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bento-card p-5 space-y-3">
            <div className="font-mono-label text-[var(--mute)]">
              White-Label Reuse &amp; Workspace Backups
            </div>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              Reuse ATELIER v5 for your next client project, or export pages, leads, media metadata, and theme tokens as JSON or a bundled ZIP archive.
            </p>

            <button
              type="button"
              onClick={() => setConfirmReset('clean')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-xs font-bold hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Start Clean Client Project (Keep Brand &amp; Theme)</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(
                    `atelier-v5-backup-${new Date().toISOString().slice(0, 10)}.json`,
                    JSON.stringify(db, null, 2),
                    'application/json'
                  );
                  pushToast('Downloaded JSON backup');
                }}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-[var(--rule-strong)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>

              <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-[var(--rule-strong)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
                <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
              </label>
            </div>

            <button
              type="button"
              onClick={async () => {
                await exportAtelierBundleZip(db);
                pushToast('Exported ATELIER v5 workspace ZIP', 'success');
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Download Workspace Bundle (.zip)</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset('seed')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-[var(--hot)] border border-[var(--hot)]/40 hover:bg-[var(--hot)] hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Workspace to Seed Data</span>
            </button>
          </div>

          {/* Server Persistence Status */}
          <div className="bento-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono-label text-[var(--mute)]">
              <Database className="w-3.5 h-3.5" />
              <span>Persistence: Express Server Store + Local Cache</span>
            </div>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              Authenticated Studio Desk changes, CRM leads, scrypt-hashed accounts, and tracked analytics persist on the Express server in <code className="font-mono">.atelier-data/db.json</code>, with optional HTTPS webhook forwarding via <code className="font-mono">ATELIER_LEAD_WEBHOOK_URL</code>.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset === 'clean'}
        title="Initialize clean client starter?"
        description="This clears Northfield sample leads, commissions, and old testimonials into neutral starter blocks while preserving your current Brand Name, Location, and Theme Preset."
        confirmLabel="Initialize Clean Project"
        onConfirm={async () => {
          await startCleanClientWorkspace();
          setConfirmReset(null);
        }}
        onCancel={() => setConfirmReset(null)}
      />

      <ConfirmDialog
        open={confirmReset === 'seed'}
        title="Reset entire ATELIER v5 workspace?"
        description="This restores the original Northfield Studio seed showcase, case studies, leads, and layout."
        confirmLabel="Reset workspace"
        destructive
        onConfirm={() => {
          resetAll();
          setConfirmReset(null);
        }}
        onCancel={() => setConfirmReset(null)}
      />
    </div>
  );
}
