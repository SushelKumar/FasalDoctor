import React, { useEffect, useMemo, useState } from 'react';
import { Trash2, UserCheck, UserX } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { DataTable, type Column } from '../../components/common/DataTable';
import { EmptyState, SkeletonLoader } from '../../components/common/FeedbackStates';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { adminService } from '../../services/adminService';
import type { User } from '../../types';
import { formatDate } from '../../utils/formatters';

export const AdminUsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { language } = useLanguage();
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const list = await adminService.getUsers('ALL');
      setUsers(list);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Unable to load users',
        message: err instanceof Error ? err.message : 'Backend error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, query]);

  const handleToggleActive = async (target: User) => {
    try {
      const updated = await adminService.updateUser(target.id, {
        isActive: !(target.isActive ?? true),
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast({
        type: 'success',
        title: updated.isActive ? 'User Activated' : 'User Deactivated',
        message: `${updated.name} status updated.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        message: err instanceof Error ? err.message : 'Unable to update user',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminService.deleteUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      showToast({ type: 'success', title: 'User Removed', message: deleteTarget.name });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        message: err instanceof Error ? err.message : 'Unable to delete user',
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-semibold text-[#17251B]">{u.name}</p>
          <p className="text-xs text-[#64748B]">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span className="rounded-lg bg-[#F7FAF7] px-2.5 py-1 text-xs font-bold capitalize text-[#166534]">
          {u.role}
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Location & Crop/Specialty',
      render: (u) => (
        <div className="text-xs">
          <p className="font-medium text-[#17251B]">{u.location}</p>
          <p className="text-[#64748B]">
            {u.role === 'farmer'
              ? `${u.farmName || 'Melon Farm'} (${u.farmSizeAcres ?? 0} ac)`
              : u.specialization || 'System Administrator'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <StatusBadge label={(u.isActive ?? true) ? 'Available' : 'Offline'} />
      ),
    },
    {
      key: 'joined',
      header: 'Joined',
      render: (u) => (
        <span className="text-xs text-[#64748B]">{formatDate(u.createdAt, language)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={u.id === currentUser?.id}
            onClick={() => void handleToggleActive(u)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#17251B] hover:bg-emerald-50 disabled:opacity-40"
          >
            {(u.isActive ?? true) ? (
              <>
                <UserX className="h-3.5 w-3.5 text-[#F59E0B]" />
                Disable
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5 text-[#166534]" />
                Enable
              </>
            )}
          </button>
          <button
            type="button"
            disabled={u.id === currentUser?.id}
            onClick={() => setDeleteTarget(u)}
            className="rounded-xl border border-red-200 p-1.5 text-[#DC2626] hover:bg-red-50 disabled:opacity-40"
            aria-label="Delete user"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Admin Dashboard', to: '/admin/dashboard' },
          { label: 'Users & Farmers' },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold text-[#17251B]">Users & Farmers Management</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          View and manage registered mobile farmers, agricultural experts, and administrators.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by name, email, or city..."
          className="flex-1 min-w-[220px]"
        />
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'farmer', 'expert', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize ${
                roleFilter === r
                  ? 'bg-[#166534] text-white'
                  : 'border border-slate-200 bg-[#F7FAF7] text-[#64748B] hover:text-[#166534]'
              }`}
            >
              {r === 'ALL' ? 'All Roles' : `${r}s`}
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
          keyExtractor={(u) => u.id}
          emptyState={
            <EmptyState
              title="No users match your filter"
              description="Try clearing the search query or selecting another role."
            />
          }
        />
      )}

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete User Account?"
        description={`This will permanently remove ${deleteTarget?.name ?? ''} and their associated records.`}
        confirmLabel="Delete User"
        danger
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
