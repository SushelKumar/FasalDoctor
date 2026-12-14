import React, { useEffect, useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { DataTable, type Column } from '../../components/common/DataTable';
import { EmptyState, SkeletonLoader } from '../../components/common/FeedbackStates';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { adminService } from '../../services/adminService';
import type { ConsultationRequest, ConsultationStatus, User } from '../../types';
import { formatDate } from '../../utils/formatters';

export const AdminConsultationsPage: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();
  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [experts, setExperts] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  useEffect(() => {
    Promise.all([adminService.getConsultations('ALL'), adminService.getUsers('expert')])
      .then(([reqs, exps]) => {
        setConsultations(reqs);
        setExperts(exps);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return consultations.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          c.id.toLowerCase().includes(q) ||
          c.farmerName.toLowerCase().includes(q) ||
          c.subject.toLowerCase().includes(q) ||
          (c.expertName ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [consultations, statusFilter, query]);

  const handleAssignExpert = async (req: ConsultationRequest, expertId: string) => {
    const exp = experts.find((e) => e.id === expertId);
    const nextStatus: ConsultationStatus =
      req.status === 'Pending' && exp ? 'Assigned' : req.status;
    const updated = await adminService.updateConsultation(req.id, {
      status: nextStatus,
      expertId: exp?.id,
      expertName: exp?.name,
    });
    setConsultations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    showToast({
      type: 'success',
      title: 'Consultation Updated',
      message: `${req.id} assigned to ${exp?.name ?? 'Expert'}`,
    });
  };

  const handleStatusChange = async (req: ConsultationRequest, status: ConsultationStatus) => {
    const updated = await adminService.updateConsultation(req.id, {
      status,
      expertId: req.expertId,
    });
    setConsultations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    showToast({ type: 'info', title: `${req.id} marked ${status}` });
  };

  const columns: Column<ConsultationRequest>[] = [
    {
      key: 'id',
      header: 'Ticket',
      render: (c) => (
        <div>
          <p className="font-bold text-[#166534]">{c.id}</p>
          <p className="text-xs text-[#64748B]">{formatDate(c.createdAt, language)}</p>
        </div>
      ),
    },
    {
      key: 'farmer',
      header: 'Farmer & Subject',
      render: (c) => (
        <div className="max-w-xs">
          <p className="truncate font-semibold text-[#17251B]">{c.subject}</p>
          <p className="text-xs text-[#64748B]">
            {c.farmerName} • {c.farmerLocation}
          </p>
        </div>
      ),
    },
    {
      key: 'assign',
      header: 'Assign Expert',
      render: (c) => (
        <select
          value={c.expertId ?? ''}
          onChange={(e) => void handleAssignExpert(c, e.target.value)}
          className="rounded-xl border border-slate-200 bg-[#F7FAF7] px-2.5 py-1.5 text-xs font-semibold text-[#17251B]"
        >
          <option value="">Unassigned</option>
          {experts.map((exp) => (
            <option key={exp.id} value={exp.id}>
              {exp.name}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <div className="flex items-center gap-2">
          <StatusBadge label={c.status} />
          <select
            value={c.status}
            onChange={(e) => void handleStatusChange(c, e.target.value as ConsultationStatus)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
            aria-label="Change status"
          >
            <option value="Pending">Pending</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Responded">Responded</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Inspect',
      render: (c) => (
        <Link
          to={`/admin/consultations/${c.id}`}
          className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#166534] hover:text-white transition-colors"
        >
          <Eye className="h-3.5 w-3.5" />
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Admin Dashboard', to: '/admin/dashboard' },
          { label: 'Consultations' },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold text-[#17251B]">Consultations Oversight</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Triage farmer cases, assign agricultural experts, and monitor response turnaround.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search ticket, farmer, expert, or subject..."
          className="flex-1 min-w-[220px]"
        />
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'Pending', 'Assigned', 'In Progress', 'Responded', 'Closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                statusFilter === st
                  ? 'bg-[#166534] text-white'
                  : 'border border-slate-200 bg-[#F7FAF7] text-[#64748B]'
              }`}
            >
              {st === 'ALL' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(c) => c.id}
          emptyState={
            <EmptyState
              title="No consultations match filter"
              description="Try switching status tabs or clearing the search query."
            />
          }
        />
      )}
    </div>
  );
};
