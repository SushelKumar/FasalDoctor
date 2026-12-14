import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Stethoscope, X } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState, SkeletonLoader } from '../../components/common/FeedbackStates';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { adminService } from '../../services/adminService';
import type { AvailabilityStatus, User } from '../../types';
import { getInitials } from '../../utils/formatters';

export const AdminExpertsPage: React.FC = () => {
  const { showToast } = useToast();
  const [experts, setExperts] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+92 300 1234567');
  const [password, setPassword] = useState('expert1234');
  const [location, setLocation] = useState('Multan, Punjab');
  const [specialization, setSpecialization] = useState('Crop Disease Specialist');
  const [qualifications, setQualifications] = useState('Ph.D. Plant Pathology');
  const [experienceYears, setExperienceYears] = useState(6);
  const [bio, setBio] = useState('');

  useEffect(() => {
    void adminService
      .getUsers('expert')
      .then(setExperts)
      .finally(() => setLoading(false));
  }, []);

  const handleCreateExpert = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await adminService.createExpert({
        name,
        email,
        phone,
        password,
        location,
        preferredLanguage: 'en',
        specialization,
        qualifications,
        experienceYears: Number(experienceYears),
        languages: ['English', 'Urdu'],
        availability: 'Available',
        bio,
      });
      setExperts((prev) => [created, ...prev]);
      setShowModal(false);
      setName('');
      setEmail('');
      setBio('');
      showToast({
        type: 'success',
        title: 'Expert Account Created',
        message: `${created.name} is now visible in the mobile app and expert portal.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Creation failed',
        message: err instanceof Error ? err.message : 'Unable to create expert',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAvailabilityChange = async (expert: User, availability: AvailabilityStatus) => {
    const updated = await adminService.updateUser(expert.id, { availability });
    setExperts((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    showToast({ type: 'info', title: `${updated.name} marked ${availability}` });
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Admin Dashboard', to: '/admin/dashboard' },
          { label: 'Experts Management' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17251B]">Agricultural Experts Management</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Onboard specialists, manage availability, and keep the Mobile App expert directory synchronized.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
        >
          <Plus className="h-4 w-4" />
          Add Agricultural Expert
        </button>
      </div>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : experts.length === 0 ? (
        <EmptyState
          title="No experts found"
          description="Add your first agricultural expert to begin reviewing farmer consultations."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {experts.map((exp) => (
            <div
              key={exp.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-sm font-bold text-white">
                      {getInitials(exp.name)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#17251B]">{exp.name}</h3>
                      <p className="text-xs font-semibold text-[#166534] flex items-center gap-1">
                        <Stethoscope className="h-3.5 w-3.5" />
                        {exp.specialization}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={exp.availability ?? 'Available'} />
                </div>

                <div className="mt-3 space-y-1 text-xs text-[#64748B]">
                  <p>{exp.qualifications}</p>
                  <p>
                    {exp.location} • {exp.experienceYears ?? 5} yrs experience
                  </p>
                  <p>{exp.email}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#64748B]">Availability</span>
                <select
                  value={exp.availability ?? 'Available'}
                  onChange={(e) =>
                    void handleAvailabilityChange(exp, e.target.value as AvailabilityStatus)
                  }
                  className="rounded-xl border border-slate-200 bg-[#F7FAF7] px-3 py-1.5 text-xs font-semibold text-[#17251B]"
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateExpert}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-[#17251B]">Add Agricultural Expert</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17251B] mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Tariq Mahmood"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tariq.expert@fasaldoctor.pk"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">Phone</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Initial Password
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">Location</label>
                <input
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Specialization
                </label>
                <input
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17251B] mb-1">
                  Qualifications
                </label>
                <input
                  required
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17251B] mb-1">Bio</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Specialist in melon foliar pathogens..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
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
                Create Expert
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
