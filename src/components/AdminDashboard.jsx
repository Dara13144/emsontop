import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  Filter,
  Search,
  Trash2,
  Users,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { exportApplicationsToCSV } from '../utils/storage';

export default function AdminDashboard({
  applications,
  telegramConfig,
  onViewDetails,
  onDeleteApplication,
  onGoToSettings,
}) {
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesSearch =
        !q ||
        app.nameAndId.toLowerCase().includes(q) ||
        (app.gangInfo || '').toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q);
      const matchesGender =
        genderFilter === 'ALL' || app.gender === genderFilter;
      const matchesShift =
        shiftFilter === 'ALL' || app.workShift === shiftFilter;
      return matchesSearch && matchesGender && matchesShift;
    });
  }, [applications, search, genderFilter, shiftFilter]);

  const totalCount = applications.length;
  const newCount = applications.filter((a) => a.status === 'NEW').length;

  const isTelegramLive =
    !telegramConfig.demoMode && Boolean(telegramConfig.TELEGRAM_API_ENDPOINT);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 pb-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dadce0] bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-semibold text-[#202124]">
            Admin Dashboard / ផ្ទាំងគ្រប់គ្រង
          </h2>
          <p className="text-sm text-[#5f6368]">
            Manage EMS CV applications stored in localStorage
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGoToSettings}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              isTelegramLive
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            {isTelegramLive ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                <span>Telegram: Live Endpoint</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                <span>Telegram: Demo Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => exportApplicationsToCSV(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded bg-[#ff0000] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#cc0000] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-lg border border-[#dadce0] bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-[#5f6368] uppercase">
              Total Applications
            </p>
            <p className="mt-1 text-3xl font-bold text-[#202124]">{totalCount}</p>
          </div>
          <div className="rounded-full bg-red-50 p-3 text-[#ff0000]">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#dadce0] bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-[#5f6368] uppercase">
              New Applications
            </p>
            <p className="mt-1 text-3xl font-bold text-[#ff0000]">{newCount}</p>
          </div>
          <div className="rounded-full bg-red-50 p-3 text-[#ff0000]">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5f6368]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name, ID, or Gang..."
            className="w-full rounded border border-[#dadce0] py-2 pr-3 pl-9 text-sm outline-none focus:border-[#ff0000]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-[#5f6368]" />
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
          >
            <option value="ALL">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          <select
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            className="rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
          >
            <option value="ALL">All Shifts</option>
            <option value="Morning">Morning</option>
            <option value="Afternoon">Afternoon</option>
            <option value="Evening">Evening</option>
            <option value="Morning + Afternoon">Morning + Afternoon</option>
            <option value="Afternoon + Evening">Afternoon + Evening</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="overflow-hidden rounded-lg border border-[#dadce0] bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5f6368]">
            No applications found. Submit a form or adjust your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#dadce0] bg-gray-50 text-xs font-semibold text-[#5f6368] uppercase">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Name &amp; ID</th>
                  <th className="px-4 py-3">Gender</th>
                  <th className="px-4 py-3">Age</th>
                  <th className="px-4 py-3">Work Shift</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dadce0]">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-red-50/30">
                    <td className="px-4 py-3 font-mono text-xs text-[#5f6368]">
                      {app.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#202124]">
                      {app.nameAndId}
                    </td>
                    <td className="px-4 py-3 text-[#5f6368]">{app.gender}</td>
                    <td className="px-4 py-3 text-[#5f6368]">{app.age}</td>
                    <td className="px-4 py-3 text-[#5f6368]">{app.workShift}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-[#ff0000]">
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewDetails(app)}
                          className="rounded p-1.5 text-[#5f6368] transition hover:bg-gray-100 hover:text-[#202124]"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          className="rounded p-1.5 text-[#5f6368] transition hover:bg-red-50 hover:text-[#d93025]"
                          title="Delete Application"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl animate-fade-in">
            <h3 className="text-lg font-medium text-[#202124]">
              Delete Application?
            </h3>
            <p className="mt-2 text-sm text-[#5f6368]">
              Are you sure you want to delete the application from{' '}
              <span className="font-semibold text-[#202124]">
                {deleteTarget.nameAndId}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded px-4 py-2 text-sm font-medium text-[#5f6368] hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteApplication(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded bg-[#d93025] px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
