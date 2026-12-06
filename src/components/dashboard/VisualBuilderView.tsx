import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  History,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { BlockType, PageBlock } from '../../types/atelier';
import { BlockRenderer } from '../site/BlockRenderer';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const BLOCK_CATALOG: { type: BlockType; label: string; defaultHeading: string }[] = [
  { type: 'hero', label: 'Kinetic Hero', defaultHeading: 'Clarity that earns attention.' },
  { type: 'marquee', label: 'Client Marquee', defaultHeading: 'Selected Clients' },
  { type: 'service-spotlight', label: '01 Dark Spotlight', defaultHeading: 'Signature discipline.' },
  { type: 'services-columns', label: 'Services Columns', defaultHeading: 'Core capabilities.' },
  { type: 'work-gallery', label: 'Work Showcase', defaultHeading: 'Recent work.' },
  { type: 'stats-band', label: 'Monumental Stats', defaultHeading: 'By the numbers.' },
  { type: 'testimonials', label: 'Quote Slider', defaultHeading: 'Client words.' },
  { type: 'pricing', label: 'Fixed Pricing', defaultHeading: 'Fixed scopes.' },
  { type: 'faq', label: 'FAQ Accordion', defaultHeading: 'Answered plainly.' },
  { type: 'about-split', label: 'About & Team Split', defaultHeading: 'The practice.' },
  { type: 'blog-preview', label: 'Journal Preview', defaultHeading: 'From the studio.' },
  { type: 'newsletter', label: 'Newsletter Poster', defaultHeading: 'One useful email a month.' },
  { type: 'contact-form', label: 'Contact & Domain Form', defaultHeading: 'Start a project.' },
];

function SortableBlockRow({
  block,
  selected,
  onSelect,
  onToggleVisible,
  onDuplicate,
  onRequestDelete,
}: {
  block: PageBlock;
  selected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
  onDuplicate: () => void;
  onRequestDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border transition-colors ${
        selected
          ? 'border-[var(--accent)] bg-[var(--paper-2)]'
          : 'border-[var(--rule)] bg-[var(--surface)]'
      }`}
    >
      <div className="p-2.5 flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${block.label}`}
          className="p-1.5 text-[var(--mute)] hover:text-[var(--ink)] cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onSelect}
          className="flex-1 min-w-0 text-left"
        >
          <div className="text-xs font-bold truncate">{block.label}</div>
          <div className="text-[11px] text-[var(--mute)] truncate">{block.heading}</div>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleVisible}
            aria-label={block.visible ? `Hide ${block.label}` : `Show ${block.label}`}
            className="p-1.5 text-[var(--mute)] hover:text-[var(--ink)]"
          >
            {block.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            aria-label={`Duplicate ${block.label}`}
            className="p-1.5 text-[var(--mute)] hover:text-[var(--ink)]"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label={`Delete ${block.label}`}
            className="p-1.5 text-[var(--mute)] hover:text-[var(--hot)]"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function VisualBuilderView() {
  const { db, savePageBlocks, undo, redo, canUndo, canRedo, pushToast } = useAtelier();
  const [pageId, setPageId] = useState(db.pages[0]?.id || 'page-home');
  const currentPage = db.pages.find((p) => p.id === pageId) || db.pages[0];
  const [selectedId, setSelectedId] = useState<string>(currentPage?.blocks[0]?.id || '');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [versionLabel, setVersionLabel] = useState('');
  const [showVersions, setShowVersions] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!currentPage) return null;

  const selectedBlock =
    currentPage.blocks.find((b) => b.id === selectedId) || currentPage.blocks[0];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = currentPage.blocks.findIndex((b) => b.id === active.id);
    const newIndex = currentPage.blocks.findIndex((b) => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(currentPage.blocks, oldIndex, newIndex);
    savePageBlocks(currentPage.id, reordered);
  };

  const addBlock = (type: BlockType, label: string, defaultHeading: string) => {
    const created: PageBlock = {
      id: `blk-${Date.now()}`,
      type,
      label,
      visible: true,
      eyebrow: 'Studio Section',
      heading: defaultHeading,
      subheading: 'Editable copy directly synced to the Live Site.',
      ctaLabel: 'Learn more',
      accentStyle: 'default',
      paddingY: 'normal',
    };
    savePageBlocks(currentPage.id, [...currentPage.blocks, created]);
    setSelectedId(created.id);
    pushToast(`Added "${label}" block`);
  };

  const insertTemplate = (templateId: string) => {
    const tpl = db.sectionTemplates.find((t) => t.id === templateId);
    if (!tpl) return;
    const created: PageBlock = {
      ...structuredClone(tpl.block),
      id: `blk-${Date.now()}`,
    };
    savePageBlocks(currentPage.id, [...currentPage.blocks, created]);
    setSelectedId(created.id);
    pushToast(`Inserted template "${tpl.name}"`);
  };

  const updateBlock = (id: string, patch: Partial<PageBlock>) => {
    const updated = currentPage.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b));
    savePageBlocks(currentPage.id, updated);
  };

  const duplicateBlock = (block: PageBlock) => {
    const idx = currentPage.blocks.findIndex((b) => b.id === block.id);
    const clone: PageBlock = {
      ...structuredClone(block),
      id: `blk-${Date.now()}`,
      label: `${block.label} (Copy)`,
    };
    const next = [...currentPage.blocks];
    next.splice(idx + 1, 0, clone);
    savePageBlocks(currentPage.id, next);
    setSelectedId(clone.id);
    pushToast(`Duplicated "${block.label}"`);
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;
    const filtered = currentPage.blocks.filter((b) => b.id !== deleteTargetId);
    savePageBlocks(currentPage.id, filtered);
    setDeleteTargetId(null);
    pushToast('Block removed');
  };

  const saveSnapshot = () => {
    const label = versionLabel.trim() || `Snapshot ${new Date().toLocaleTimeString()}`;
    savePageBlocks(currentPage.id, currentPage.blocks, label);
    setVersionLabel('');
    pushToast(`Saved snapshot "${label}"`, 'success');
  };

  const pageVersions = db.pageVersions.filter((v) => v.pageId === currentPage.id);

  return (
    <div className="space-y-6">
      {/* Builder Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--rule)]">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={currentPage.id}
            onChange={(e) => {
              setPageId(e.target.value);
              const nextP = db.pages.find((p) => p.id === e.target.value);
              setSelectedId(nextP?.blocks[0]?.id || '');
            }}
            aria-label="Select page to edit"
            className="px-3 py-2 text-sm font-bold bg-[var(--surface)] border border-[var(--rule)]"
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            {db.pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>

          <div className="flex items-center border border-[var(--rule)] bg-[var(--surface)]">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className="p-2 disabled:opacity-35 hover:bg-[var(--paper-2)]"
              aria-label="Undo change"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              className="p-2 border-l border-[var(--rule)] disabled:opacity-35 hover:bg-[var(--paper-2)]"
              aria-label="Redo change"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Responsive Viewport Switch */}
          <div className="flex border border-[var(--rule)] bg-[var(--surface)] p-0.5" role="group" aria-label="Preview device">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet 820px' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile 390px' },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewport(v.id as 'desktop' | 'tablet' | 'mobile')}
                  aria-label={v.label}
                  className={`p-1.5 transition-colors ${
                    viewport === v.id
                      ? 'bg-[var(--ink)] text-[var(--paper)]'
                      : 'text-[var(--mute)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowVersions((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--ink)] whitespace-nowrap shrink-0"
            style={{ borderRadius: 'var(--r-sm)' }}
          >
            <History className="w-3.5 h-3.5" />
            <span>Versions ({pageVersions.length})</span>
          </button>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              placeholder="Snapshot label..."
              aria-label="Version snapshot label"
              className="w-36 px-2.5 py-2 text-xs bg-[var(--surface)] border border-[var(--rule)]"
              style={{ borderRadius: 'var(--r-sm)' }}
            />
            <button
              type="button"
              onClick={saveSnapshot}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] whitespace-nowrap shrink-0"
              style={{ borderRadius: 'var(--r-sm)' }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Version</span>
            </button>
          </div>
        </div>
      </div>

      {/* Version History Drawer */}
      {showVersions && (
        <div className="p-4 border border-[var(--rule)] bg-[var(--surface)] space-y-3">
          <div className="font-mono-label text-[var(--mute)]">Saved Page Snapshots</div>
          {pageVersions.length === 0 ? (
            <p className="text-xs text-[var(--mute)]">No snapshots saved for this page yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {pageVersions.map((ver) => (
                <div
                  key={ver.id}
                  className="p-3 border border-[var(--rule)] bg-[var(--paper)] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{ver.label}</div>
                    <div className="text-[11px] text-[var(--mute)]">
                      {ver.blocks.length} blocks · {new Date(ver.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (ver.blocks.length > 0) {
                        savePageBlocks(currentPage.id, structuredClone(ver.blocks));
                        pushToast(`Restored "${ver.label}"`);
                      }
                    }}
                    disabled={ver.blocks.length === 0}
                    className="px-2.5 py-1 text-xs font-bold border border-[var(--rule-strong)] disabled:opacity-40 hover:bg-[var(--ink)] hover:text-[var(--paper)]"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3-Column Builder Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Block Order & Library */}
        <div className="xl:col-span-4 space-y-5">
          <div className="border border-[var(--rule)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-label text-[var(--mute)]">
                Blocks ({currentPage.blocks.length}) · Drag or Space+Arrows
              </span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={currentPage.blocks.map((b) => b.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2 max-h-[380px] overflow-y-auto atelier-scroll pr-1">
                  {currentPage.blocks.map((block) => (
                    <SortableBlockRow
                      key={block.id}
                      block={block}
                      selected={block.id === selectedBlock?.id}
                      onSelect={() => setSelectedId(block.id)}
                      onToggleVisible={() =>
                        updateBlock(block.id, { visible: !block.visible })
                      }
                      onDuplicate={() => duplicateBlock(block)}
                      onRequestDelete={() => setDeleteTargetId(block.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>

          {/* Properties Inspector */}
          {selectedBlock && (
            <div className="border border-[var(--rule)] bg-[var(--surface)] p-4 space-y-3">
              <div className="font-mono-label text-[var(--mute)]">
                Properties · {selectedBlock.label}
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Block Label</label>
                <input
                  type="text"
                  value={selectedBlock.label}
                  onChange={(e) => updateBlock(selectedBlock.id, { label: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={selectedBlock.eyebrow || ''}
                  onChange={(e) => updateBlock(selectedBlock.id, { eyebrow: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Headline</label>
                <input
                  type="text"
                  value={selectedBlock.heading}
                  onChange={(e) => updateBlock(selectedBlock.id, { heading: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Subheading / Summary</label>
                <textarea
                  rows={2}
                  value={selectedBlock.subheading || ''}
                  onChange={(e) => updateBlock(selectedBlock.id, { subheading: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">CTA Label</label>
                <input
                  type="text"
                  value={selectedBlock.ctaLabel || ''}
                  onChange={(e) => updateBlock(selectedBlock.id, { ctaLabel: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                />
              </div>

              {(selectedBlock.type === 'hero' || selectedBlock.imageUrl) && (
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    Featured Media Asset
                  </label>
                  <select
                    value={selectedBlock.imageUrl || ''}
                    onChange={(e) => {
                      const asset = db.media.find((m) => m.url === e.target.value);
                      updateBlock(selectedBlock.id, {
                        imageUrl: e.target.value,
                        imageAlt: asset?.alt || selectedBlock.imageAlt,
                      });
                    }}
                    className="w-full px-3 py-1.5 text-sm bg-[var(--paper)] border border-[var(--rule)]"
                  >
                    <option value="">Default Studio Plate</option>
                    {db.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.title} ({m.dimensions})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Block Library + Section Templates */}
          <div className="border border-[var(--rule)] bg-[var(--surface)] p-4 space-y-4">
            <div>
              <div className="font-mono-label text-[var(--mute)] mb-2.5">Add Block</div>
              <div className="grid grid-cols-2 gap-1.5">
                {BLOCK_CATALOG.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => addBlock(item.type, item.label, item.defaultHeading)}
                    className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--ink)] text-left truncate"
                  >
                    <Plus className="w-3 h-3 shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--rule)]">
              <div className="font-mono-label text-[var(--mute)] mb-2">
                Reusable Section Templates
              </div>
              <div className="space-y-1.5">
                {db.sectionTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => insertTemplate(tpl.id)}
                    className="w-full p-2.5 border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--accent)] text-left"
                  >
                    <div className="text-xs font-bold">{tpl.name}</div>
                    <div className="text-[11px] text-[var(--mute)]">{tpl.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Responsive Live Preview Canvas */}
        <div className="xl:col-span-8 border border-[var(--rule)] bg-[var(--paper-2)] p-4">
          <div className="flex items-center justify-between mb-3 font-mono-label text-[var(--mute)]">
            <span>
              Live Preview · {viewport.toUpperCase()} ({viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '820px' : '390px'})
            </span>
            <span>Changes auto-sync to Live Site</span>
          </div>

          <div className="overflow-x-auto pb-2">
            <div
              className="mx-auto bg-[var(--paper)] border border-[var(--rule-strong)] shadow-lg overflow-hidden transition-all duration-300"
              style={{
                width:
                  viewport === 'desktop'
                    ? '100%'
                    : viewport === 'tablet'
                      ? '820px'
                      : '390px',
              }}
            >
              {currentPage.blocks.filter((b) => b.visible).length === 0 ? (
                <div className="py-24 text-center text-sm text-[var(--mute)]">
                  All blocks are hidden or removed. Add a block from the library to preview.
                </div>
              ) : (
                currentPage.blocks
                  .filter((blk) => blk.visible)
                  .map((blk) => (
                    <div
                      key={blk.id}
                      onClick={() => setSelectedId(blk.id)}
                      className={`relative cursor-pointer ${
                        blk.id === selectedBlock?.id ? 'ring-2 ring-inset ring-[var(--accent)]' : ''
                      }`}
                    >
                      <BlockRenderer block={blk} />
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Remove page block?"
        description="This block will be removed from the page layout. You can still revert with Ctrl/Cmd+Z or restore a saved snapshot."
        confirmLabel="Remove block"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
