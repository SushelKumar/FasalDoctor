import React, { useEffect, useState } from 'react';
import { BookOpen, Clock, Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { EmptyState, SkeletonLoader } from '../../components/common/FeedbackStates';
import { useToast } from '../../context/ToastContext';
import { adminService } from '../../services/adminService';
import type { KnowledgeArticle } from '../../types';

const CATEGORIES = [
  'Melon Diseases',
  'Symptoms',
  'Prevention',
  'Crop Care',
  'Weather and Farming',
  'General Agricultural Guidance',
];

export const AdminKnowledgePage: React.FC = () => {
  const { showToast } = useToast();
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeArticle | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeArticle | null>(null);

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [titleEn, setTitleEn] = useState('');
  const [titleUr, setTitleUr] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryUr, setSummaryUr] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentUr, setContentUr] = useState('');
  const [readTimeMinutes, setReadTimeMinutes] = useState(4);
  const [imageUrl, setImageUrl] = useState('/images/melon-farm-hero.svg');

  useEffect(() => {
    void adminService
      .getKnowledgeArticles()
      .then(setArticles)
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setEditing(null);
    setCategory(CATEGORIES[0]);
    setTitleEn('');
    setTitleUr('');
    setSummaryEn('');
    setSummaryUr('');
    setContentEn('');
    setContentUr('');
    setReadTimeMinutes(4);
    setImageUrl('/images/melon-farm-hero.svg');
    setModalOpen(true);
  };

  const openEdit = (art: KnowledgeArticle) => {
    setEditing(art);
    setCategory(art.category);
    setTitleEn(art.title.en);
    setTitleUr(art.title.ur);
    setSummaryEn(art.summary.en);
    setSummaryUr(art.summary.ur);
    setContentEn(art.content.en.join('\n'));
    setContentUr(art.content.ur.join('\n'));
    setReadTimeMinutes(art.readTimeMinutes);
    setImageUrl(art.imageUrl);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        category,
        title: { en: titleEn.trim(), ur: titleUr.trim() || titleEn.trim() },
        summary: { en: summaryEn.trim(), ur: summaryUr.trim() || summaryEn.trim() },
        content: {
          en: contentEn
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          ur: (contentUr || contentEn)
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
        },
        readTimeMinutes: Number(readTimeMinutes) || 3,
        imageUrl: imageUrl.trim() || '/images/melon-farm-hero.svg',
      };

      if (editing) {
        const updated = await adminService.updateKnowledgeArticle(editing.id, payload);
        setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        showToast({ type: 'success', title: 'Article Updated' });
      } else {
        const created = await adminService.createKnowledgeArticle(payload);
        setArticles((prev) => [created, ...prev]);
        showToast({ type: 'success', title: 'Article Published to Mobile & Web' });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save failed',
        message: err instanceof Error ? err.message : 'Unable to save article',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminService.deleteKnowledgeArticle(deleteTarget.id);
    setArticles((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    showToast({ type: 'success', title: 'Article Deleted' });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Admin Dashboard', to: '/admin/dashboard' },
          { label: 'Knowledge Center CMS' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17251B]">Knowledge Center Management</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Publish bilingual (English & Urdu) agricultural guides synced directly to the Farmer Mobile App.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
        >
          <Plus className="h-4 w-4" />
          Publish New Guide
        </button>
      </div>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : articles.length === 0 ? (
        <EmptyState
          title="No knowledge articles yet"
          description="Create your first bilingual guide for melon farmers."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <div
              key={art.id}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="relative h-36 bg-slate-900">
                  <img
                    src={art.imageUrl}
                    alt={art.title.en}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 start-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                    {art.category}
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="text-sm font-bold text-[#17251B]">{art.title.en}</h3>
                  <p dir="rtl" className="text-xs font-semibold text-[#166534]">
                    {art.title.ur}
                  </p>
                  <p className="text-xs text-[#64748B] line-clamp-2">{art.summary.en}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-1 text-[#64748B]">
                  <Clock className="h-3.5 w-3.5" />
                  {art.readTimeMinutes} min
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(art)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-[#17251B] hover:bg-emerald-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(art)}
                    className="rounded-lg border border-red-200 p-1.5 text-[#DC2626] hover:bg-red-50"
                    aria-label="Delete article"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#166534]" />
                <h2 className="text-lg font-bold text-[#17251B]">
                  {editing ? 'Edit Knowledge Guide' : 'Publish Bilingual Guide'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Read Time (Minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  value={readTimeMinutes}
                  onChange={(e) => setReadTimeMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  English Title *
                </label>
                <input
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Urdu Title (عنوان) *
                </label>
                <input
                  required
                  dir="rtl"
                  value={titleUr}
                  onChange={(e) => setTitleUr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  English Summary *
                </label>
                <textarea
                  required
                  rows={2}
                  value={summaryEn}
                  onChange={(e) => setSummaryEn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Urdu Summary (خلاصہ) *
                </label>
                <textarea
                  required
                  dir="rtl"
                  rows={2}
                  value={summaryUr}
                  onChange={(e) => setSummaryUr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  English Content (1 paragraph per line) *
                </label>
                <textarea
                  required
                  rows={4}
                  value={contentEn}
                  onChange={(e) => setContentEn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Urdu Content (ہر سطر نیا پیراگراف) *
                </label>
                <textarea
                  required
                  dir="rtl"
                  rows={4}
                  value={contentUr}
                  onChange={(e) => setContentUr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editing ? 'Save Changes' : 'Publish Guide'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Knowledge Article?"
        description={`Remove "${deleteTarget?.title.en ?? ''}" from the Knowledge Center?`}
        confirmLabel="Delete Article"
        danger
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
