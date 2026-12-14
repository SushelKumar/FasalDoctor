import React, { useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { DataTable, type Column } from '../../components/common/DataTable';
import { EmptyState, SkeletonLoader } from '../../components/common/FeedbackStates';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { adminService } from '../../services/adminService';
import type { DiseaseScan } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const AdminScansPage: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();
  const [scans, setScans] = useState<DiseaseScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [diseaseFilter, setDiseaseFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DiseaseScan | null>(null);

  useEffect(() => {
    void adminService
      .getScans('ALL')
      .then(setScans)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return scans.filter((s) => {
      if (diseaseFilter !== 'ALL' && s.disease !== diseaseFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.id.toLowerCase().includes(q) ||
          s.farmerName.toLowerCase().includes(q) ||
          s.disease.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scans, diseaseFilter, query]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminService.deleteScan(deleteTarget.id);
    setScans((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    showToast({ type: 'success', title: 'Disease Scan Deleted', message: deleteTarget.id });
    setDeleteTarget(null);
  };

  const columns: Column<DiseaseScan>[] = [
    {
      key: 'image',
      header: 'Leaf Photo',
      render: (s) => (
        <img
          src={s.imageUrl}
          alt={s.disease}
          className="h-12 w-12 rounded-xl border border-slate-200 object-cover bg-slate-900"
        />
      ),
    },
    {
      key: 'id',
      header: 'Scan ID & Farmer',
      render: (s) => (
        <div>
          <p className="font-bold text-[#166534]">{s.id}</p>
          <p className="text-xs text-[#17251B]">{s.farmerName}</p>
          <p className="text-[11px] text-[#64748B]">{s.location}</p>
        </div>
      ),
    },
    {
      key: 'disease',
      header: 'Classification',
      render: (s) => (
        <div>
          <p className="font-semibold text-[#17251B]">{s.disease}</p>
          <p className="text-xs text-[#64748B]">
            Confidence: {s.confidence.toFixed(1)}% •{' '}
            {s.isMockPrediction ? 'Demo / Fallback' : 'Live MobileNetV2'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge label={s.status} />,
    },
    {
      key: 'date',
      header: 'Scanned',
      render: (s) => (
        <span className="text-xs text-[#64748B]">{formatDateTime(s.scannedAt, language)}</span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (s) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(s)}
          className="rounded-xl border border-red-200 p-2 text-[#DC2626] hover:bg-red-50"
          aria-label="Delete scan record"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Admin Dashboard', to: '/admin/dashboard' },
          { label: 'Disease Records' },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold text-[#17251B]">Disease Scan Records</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Audit melon leaf scans uploaded from the Farmer Mobile App across all regions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search scan ID, farmer, disease, or city..."
          className="flex-1 min-w-[220px]"
        />
        <select
          value={diseaseFilter}
          onChange={(e) => setDiseaseFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#17251B]"
        >
          <option value="ALL">All Diseases</option>
          <option value="Healthy Leaf">Healthy Leaf</option>
          <option value="Powdery Mildew">Powdery Mildew</option>
          <option value="Downy Mildew">Downy Mildew</option>
          <option value="Anthracnose">Anthracnose</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(s) => s.id}
          emptyState={
            <EmptyState
              title="No scan records found"
              description="Try clearing filters or wait for farmers to submit leaf scans."
            />
          }
        />
      )}

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Disease Scan?"
        description={`Remove scan record ${deleteTarget?.id ?? ''} from PostgreSQL?`}
        confirmLabel="Delete Scan"
        danger
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
