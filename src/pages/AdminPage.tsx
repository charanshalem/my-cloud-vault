import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  FileText,
  Folder,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { supabase, FREE_TIER_LIMITS } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatBytes, formatDate } from '../utils/fileUtils';
import { StorageRing } from '../components/StorageRing';

interface AdminStats {
  total_users: number;
  total_files: number;
  trash_files: number;
  total_folders: number;
  total_bytes: number;
}

interface AdminUserRow {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user';
  storage_quota_bytes: number;
  file_count: number;
  used_bytes: number;
  created_at: string;
}

export function AdminPage() {
  const { user: currentUser, profile } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, usersRes] = await Promise.all([
        supabase.rpc('admin_get_dashboard_stats'),
        supabase.rpc('admin_list_users'),
      ]);

      if (statsRes.error) throw new Error(statsRes.error.message);
      if (usersRes.error) throw new Error(usersRes.error.message);

      setStats(statsRes.data as AdminStats);
      setUsers((usersRes.data ?? []) as AdminUserRow[]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load admin data';
      setError(msg);
      showToast('error', 'Admin Portal Error', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleQuotaChange = async (userId: string, bytes: number) => {
    const { error: rpcError } = await supabase.rpc('admin_update_user_quota', {
      p_user_id: userId,
      p_quota_bytes: bytes,
    });
    if (rpcError) {
      showToast('error', 'Quota update failed', rpcError.message);
    } else {
      showToast('success', 'Quota updated', `User quota set to ${formatBytes(bytes)}.`);
      await loadAdminData();
    }
  };

  const handleRoleToggle = async (target: AdminUserRow) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    const { error: rpcError } = await supabase.rpc('admin_update_user_role', {
      p_user_id: target.id,
      p_role: nextRole,
    });
    if (rpcError) {
      showToast('error', 'Role update failed', rpcError.message);
    } else {
      showToast('success', 'Role updated', `${target.username} is now ${nextRole}.`);
      await loadAdminData();
    }
  };

  const totalPercent = stats
    ? Math.min(100, (Number(stats.total_bytes) / FREE_TIER_LIMITS.MAX_STORAGE_BYTES) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-zinc-900 via-[#111115] to-[#1a1610] p-6 sm:p-8 text-white shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-300/10 border border-amber-300/30 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">
            <Crown className="h-3.5 w-3.5 text-amber-300" />
            Administrator Control Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-3 tracking-tight">
            Admin Portal — {profile?.username || 'charan'}
          </h1>
          <p className="text-sm text-zinc-300 mt-1">
            Monitor vault-wide storage, manage user quotas, and audit system health.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl btn-luxury text-sm shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </motion.div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
          <p className="font-semibold">Admin RPC not ready yet</p>
          <p className="text-xs text-rose-300 mt-1">
            {error}. Run <code className="font-mono">supabase/admin_migration.sql</code> in your Supabase SQL Editor to enable Admin Portal queries.
          </p>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Users</span>
            <Users className="h-5 w-5 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-2">
            {stats?.total_users ?? '—'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Registered vault accounts</p>
        </div>

        <div className="rounded-2xl glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Active Files</span>
            <FileText className="h-5 w-5 text-amber-300" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-2">
            {stats?.total_files ?? '—'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">{stats?.trash_files ?? 0} in Recycle Bin</p>
        </div>

        <div className="rounded-2xl glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Folders</span>
            <Folder className="h-5 w-5 text-zinc-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-2">
            {stats?.total_folders ?? '—'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Across all vaults</p>
        </div>

        <div className="rounded-2xl glass-card p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
              Project Storage
            </span>
            <p className="text-xl font-bold text-zinc-900 dark:text-white mt-2">
              {stats ? formatBytes(Number(stats.total_bytes)) : '—'}
            </p>
            <p className="text-xs text-zinc-500 mt-1">of 1 GB Free Tier</p>
          </div>
          <StorageRing percent={totalPercent} size={74} strokeWidth={7} />
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200/80 dark:border-white/[0.07] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              Vault Users &amp; Quotas
            </h2>
          </div>
          <span className="text-xs text-zinc-500">{users.length} account(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/80 dark:border-white/[0.07] text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                <th className="py-3 px-6">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Files</th>
                <th className="py-3 px-4">Used</th>
                <th className="py-3 px-4">Quota</th>
                <th className="py-3 px-4 hidden md:table-cell">Joined</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05] text-sm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-zinc-900 dark:text-white">{u.username}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{u.email}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                        u.role === 'admin'
                          ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                          : 'bg-zinc-200 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {u.role === 'admin' && <Crown className="h-3 w-3" />}
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-zinc-600 dark:text-zinc-300">
                    {u.file_count}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {formatBytes(Number(u.used_bytes))}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={u.storage_quota_bytes}
                      onChange={(e) => handleQuotaChange(u.id, Number(e.target.value))}
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-xs text-zinc-800 dark:text-zinc-200"
                    >
                      <option value={268435456}>256 MB</option>
                      <option value={536870912}>512 MB</option>
                      <option value={1073741824}>1 GB (Max Free)</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 hidden md:table-cell text-xs text-zinc-500">
                    {formatDate(u.created_at)}
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    {u.id !== currentUser?.id ? (
                      <button
                        onClick={() => handleRoleToggle(u)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-white/10 hover:border-amber-400/40 text-zinc-700 dark:text-zinc-200"
                      >
                        {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-400">Current Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
