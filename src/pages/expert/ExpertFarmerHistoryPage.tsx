import React, { useEffect, useState } from 'react';
import { MapPin, Phone, ScanLine, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SkeletonLoader } from '../../components/common/FeedbackStates';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { mockFarmers } from '../../data/mockFarmers';
import {
  consultationService,
  type ExpertFarmerHistoryEntry,
} from '../../services/consultationService';
import { formatDate } from '../../utils/formatters';

export const ExpertFarmerHistoryPage: React.FC = () => {
  const { language } = useLanguage();
  const [entries, setEntries] = useState<ExpertFarmerHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const list = await consultationService.getFarmersHistory();
        if (active) setEntries(list);
      } catch {
        const requests = await consultationService.getExpertRequests();
        if (active) {
          setEntries(
            mockFarmers.map((farmer) => ({
              farmer: {
                id: farmer.id,
                name: farmer.name,
                location: farmer.location,
                phone: farmer.phone,
                melonVariety: farmer.melonVariety,
                farmName: farmer.farmName,
                farmSizeAcres: farmer.farmSizeAcres,
              },
              cases: requests.filter(
                (r) => r.farmerId === farmer.id || r.farmerName === farmer.name
              ),
              scans: [],
            }))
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

  if (loading) return <SkeletonLoader rows={4} />;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Expert Dashboard', to: '/expert/dashboard' },
          { label: 'Farmer History' },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold text-[#17251B]">Farmer Consultation & Scan History</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Review farmer profiles, AI leaf screening history, and past consultation cases synchronized from the backend
        </p>
      </div>

      <div className="space-y-5">
        {entries.map(({ farmer, cases, scans }) => (
          <div
            key={farmer.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#166534]">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#17251B]">{farmer.name}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {farmer.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {farmer.phone}
                    </span>
                    {farmer.melonVariety && <span>Variety: {farmer.melonVariety}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#F7FAF7] px-3 py-1 text-xs font-semibold text-[#166534]">
                  {scans.length} Scans
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#166534]">
                  {cases.length} Cases
                </span>
              </div>
            </div>

            {scans.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                  Recent Leaf Scans
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {scans.slice(0, 6).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-bold text-[#17251B]">
                          <ScanLine className="h-3.5 w-3.5 text-[#166534]" />
                          {s.disease}
                        </p>
                        <p className="mt-0.5 text-[#64748B]">
                          {s.confidence.toFixed(1)}% • {formatDate(s.scannedAt, language)}
                        </p>
                      </div>
                      <StatusBadge label={s.status} dot={false} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {cases.map((c) => (
                <Link
                  key={c.id}
                  to={`/expert/requests/${c.id}`}
                  className="rounded-xl border border-slate-200/80 bg-[#F7FAF7] p-4 hover:border-[#166534] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#166534]">{c.id}</span>
                    <StatusBadge label={c.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#17251B]">{c.subject}</p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {formatDate(c.createdAt, language)} • {c.category}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
