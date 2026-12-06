import { ChangeEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, Trash2, Upload } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export function MediaLibraryView() {
  const { db, updateDb, pushToast } = useAtelier();
  const [filterMissingAlt, setFilterMissingAlt] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      updateDb((prev) => ({
        ...prev,
        media: [
          {
            id: `med-${Date.now()}`,
            title: file.name.replace(/\.[^.]+$/, ''),
            url: dataUrl,
            alt: '',
            dimensions: 'Uploaded asset',
            license: 'User-uploaded studio file',
            category: 'Upload',
            uploadedAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.media,
        ],
      }));
      pushToast(`Uploaded ${file.name} — remember to add descriptive alt text`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const assets = filterMissingAlt
    ? db.media.filter((m) => m.alt.trim().length < 10)
    : db.media;

  const missingCount = db.media.filter((m) => m.alt.trim().length < 10).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono-label text-[var(--mute)] block mb-1">
            Assets & WCAG Alt-Text Audit
          </span>
          <h1 className="font-display text-3xl sm:text-4xl">Media Library</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMissingAlt((f) => !f)}
            className={`px-3.5 py-2 text-xs font-bold border whitespace-nowrap shrink-0 ${
              filterMissingAlt
                ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                : 'bg-[var(--surface)] border-[var(--rule)]'
            }`}
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            {missingCount > 0 ? `Needs Alt Text (${missingCount})` : 'All Alt Texts Complete'}
          </button>

          <label
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] cursor-pointer whitespace-nowrap shrink-0"
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image</span>
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {assets.map((asset) => {
          const altValid = asset.alt.trim().length >= 10;
          return (
            <div
              key={asset.id}
              className="border border-[var(--rule)] bg-[var(--surface)] flex flex-col"
              style={{ borderRadius: 'var(--r)' }}
            >
              <div className="aspect-[16/10] overflow-hidden bg-[var(--paper-2)] border-b border-[var(--rule)]">
                <img
                  src={asset.url}
                  alt={asset.alt || asset.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-display text-xl truncate">{asset.title}</h3>
                    <span className="font-mono-label text-[var(--mute)] shrink-0">
                      {asset.dimensions}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--mute)] mb-3">{asset.license}</div>

                  <label className="font-mono-label text-[var(--mute)] flex items-center gap-1.5 mb-1">
                    {altValid ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ok)]" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-[var(--hot)]" />
                    )}
                    <span>Alt text ({altValid ? 'Accessible' : 'Missing / too short'})</span>
                  </label>
                  <input
                    type="text"
                    value={asset.alt}
                    onChange={(e) =>
                      updateDb((prev) => ({
                        ...prev,
                        media: prev.media.map((m) =>
                          m.id === asset.id ? { ...m, alt: e.target.value } : m
                        ),
                      }))
                    }
                    placeholder="Describe image content for screen readers..."
                    className="w-full px-2.5 py-1.5 text-xs bg-[var(--paper)] border border-[var(--rule)]"
                  />
                </div>

                <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(asset.url);
                      pushToast('Asset path copied');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold hover:text-[var(--accent)]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Path</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(asset.id)}
                    className="p-1.5 text-[var(--mute)] hover:text-[var(--hot)]"
                    aria-label={`Delete ${asset.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete media asset?"
        description="Removes this image record from the studio media library."
        confirmLabel="Delete asset"
        destructive
        onConfirm={() => {
          if (deleteId) {
            updateDb((prev) => ({
              ...prev,
              media: prev.media.filter((m) => m.id !== deleteId),
            }));
            setDeleteId(null);
            pushToast('Media asset removed');
          }
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
