import React, { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  ClipboardList,
  Database,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState, SkeletonLoader } from '../../components/common/FeedbackStates';
import { StatCard } from '../../components/common/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { adminService, type AdminOverviewData } from '../../services/adminService';
import { getTimeGreeting } from '../../utils/formatters';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await adminService.getOverview();
        if (active) setOverview(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Connect the FastAPI backend to load live Admin analytics.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <SkeletonLoader rows={5} />;

  if (error || !overview) {
    return (
      <EmptyState
        title="Admin Backend Connection Required"
        description={error || 'Unable to fetch system overview from FastAPI backend.'}
      />
    );
  }

  const { counts, diseaseBreakdown, consultationBreakdown, integrations } = overview;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#166534] mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            System Administration & Reports
          </div>
          <h1 className="text-2xl font-bold text-[#17251B] sm:text-3xl">
            {getTimeGreeting(language)}, {user?.name || 'Admin'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Synchronized oversight across Farmer Mobile App, Expert Portal, and FastAPI PostgreSQL backend.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/experts"
            className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            <Stethoscope className="h-4 w-4" />
            Manage Experts
          </Link>
          <Link
            to="/admin/knowledge"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#17251B] hover:bg-slate-50"
          >
            <BookOpen className="h-4 w-4 text-[#166534]" />
            Knowledge CMS
          </Link>
        </div>
      </div>

      {/* 4 Key System Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Farmers & Users"
          value={counts.totalUsers}
          subtitle={`${counts.farmers} farmers • ${counts.experts} experts`}
          icon={Users}
          tone="green"
        />
        <StatCard
          title="Disease Scans"
          value={counts.totalScans}
          subtitle={`${counts.healthyScans} healthy • ${counts.flaggedScans} flagged`}
          icon={ScanLine}
          tone="amber"
        />
        <StatCard
          title="Consultations"
          value={counts.totalConsultations}
          subtitle={`${counts.pendingConsultations} active • ${counts.respondedConsultations} resolved`}
          icon={ClipboardList}
          tone="slate"
        />
        <StatCard
          title="Knowledge Guides"
          value={counts.knowledgeArticles}
          subtitle="Bilingual EN / اردو articles"
          icon={BookOpen}
          tone="green"
        />
      </div>

      {/* Integration Status Bar */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#166534]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#17251B]">Shared Backend Database</p>
              <p className="text-xs text-[#64748B]">{integrations.databaseEngine}</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#166534]">
            Connected
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#166534]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#17251B]">MobileNetV2 Model Status</p>
              <p className="text-xs text-[#64748B]">
                {integrations.mobilenetV2Configured
                  ? 'Live PyTorch weights loaded'
                  : 'Unconfigured (set MOBILENETV2_MODEL_PATH)'}
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              integrations.mobilenetV2Configured
                ? 'bg-emerald-50 text-[#166534]'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {integrations.mobilenetV2Configured ? 'Live AI' : 'Demo Fallback'}
          </span>
        </div>
      </div>

      {/* Reports & Analytics Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#17251B]">Disease Detection Breakdown</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Distribution of all crop leaf scans across the platform
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diseaseBreakdown} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="disease" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Scans" fill="#166534" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#17251B]">Consultation Status Report</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Farmer support tickets by current workflow stage
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={consultationBreakdown}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Cases" fill="#84CC16" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
