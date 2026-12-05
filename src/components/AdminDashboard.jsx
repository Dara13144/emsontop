import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardList,
  Cloud,
  CloudOff,
  Download,
  Edit3,
  Eye,
  Filter,
  HelpCircle,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Sparkles,
  Trash2,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  DEFAULT_SECTION1_TITLE,
  exportApplicationsToCSV,
  getSection1Title,
  saveSection1Title,
} from '../utils/storage';
import { DEFAULT_RADIO_OPTIONS } from '../utils/questions';
import { changeAdminCredentials, getAdminUsername } from '../utils/auth';
import { getCvStarCount } from '../utils/scoring';
import EditApplicationModal from './EditApplicationModal';

const EMPTY_QUESTION_FORM = {
  id: '',
  title: '',
  subtitle: '',
  purpose: '',
  tip: '',
  optionsText: DEFAULT_RADIO_OPTIONS.join(', '),
  enabled: true,
};

const STATUS_BADGE_CLASSES = {
  NEW: 'bg-red-100 text-[#ff0000]',
  INTERVIEWING: 'bg-amber-100 text-amber-800',
  PASSED: 'bg-emerald-100 text-emerald-700',
  FAILED: 'bg-gray-200 text-gray-700',
};

export default function AdminDashboard({
  applications,
  telegramConfig,
  questions,
  questionsSyncStatus = 'synced',
  onRefreshQuestions,
  onRefreshApplications,
  onRetryTelegram,
  onRetryAllFailed,
  onSaveQuestions,
  onResetQuestions,
  onUpdateStatus,
  onUpdateApplication,
  onViewDetails,
  onDeleteApplication,
  onGoToSettings,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('applications'); // 'applications' | 'questions'

  // Applications tab states
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [shiftFilter, setShiftFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [telegramFilter, setTelegramFilter] = useState('ALL');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [retryingId, setRetryingId] = useState(null);
  const [retryingAll, setRetryingAll] = useState(false);

  // Questions tab states
  const [section1Title, setSection1Title] = useState(() => getSection1Title());
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION_FORM);
  const [questionError, setQuestionError] = useState('');
  const [deleteQuestionIdx, setDeleteQuestionIdx] = useState(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Change password modal states
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesSearch =
        !q ||
        (app.nameAndId || '').toLowerCase().includes(q) ||
        (app.gangInfo || '').toLowerCase().includes(q) ||
        (app.interviewerName || '').toLowerCase().includes(q) ||
        (app.id || '').toLowerCase().includes(q);
      const matchesGender =
        genderFilter === 'ALL' || app.gender === genderFilter;
      const matchesShift =
        shiftFilter === 'ALL' || app.workShift === shiftFilter;
      const matchesStatus =
        statusFilter === 'ALL' || app.status === statusFilter;
      const matchesTelegram =
        telegramFilter === 'ALL' ||
        (telegramFilter === 'failed'
          ? app.telegramStatus === 'failed' || app.telegramStatus === 'demo'
          : app.telegramStatus === telegramFilter);
      const starCount = getCvStarCount(app);
      const matchesRating =
        ratingFilter === 'ALL' || starCount === Number(ratingFilter);
      return (
        matchesSearch &&
        matchesGender &&
        matchesShift &&
        matchesStatus &&
        matchesTelegram &&
        matchesRating
      );
    });
  }, [applications, search, genderFilter, shiftFilter, statusFilter, telegramFilter, ratingFilter]);

  const totalCount = applications.length;
  const newCount = applications.filter((a) => a.status === 'NEW').length;
  const passedCount = applications.filter((a) => a.status === 'PASSED').length;
  const failedTelegramCount = applications.filter(
    (a) => a.telegramStatus === 'failed'
  ).length;
  const activeQuestionsCount = questions.filter((q) => q.enabled !== false).length;

  const isTelegramLive =
    !telegramConfig.demoMode && Boolean(telegramConfig.TELEGRAM_API_ENDPOINT);

  const showToast = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const openAddQuestion = () => {
    setEditingIndex(null);
    setQuestionForm({
      ...EMPTY_QUESTION_FORM,
      title: `សំណួរទី ${questions.length + 1}៖ `,
    });
    setQuestionError('');
    setQuestionModalOpen(true);
  };

  const openEditQuestion = (idx) => {
    const q = questions[idx];
    setEditingIndex(idx);
    setQuestionForm({
      id: q.id,
      title: q.title || '',
      subtitle: q.subtitle || '',
      purpose: q.purpose || '',
      tip: q.tip || '',
      optionsText: (q.options || DEFAULT_RADIO_OPTIONS).join(', '),
      enabled: q.enabled !== false,
    });
    setQuestionError('');
    setQuestionModalOpen(true);
  };

  const persistAndNotify = async (updated, successLabel) => {
    const result = await onSaveQuestions(updated);
    if (result?.synced) {
      showToast(`${successLabel} (Synced ទៅ Server សម្រាប់គ្រប់គ្នា)`);
    } else {
      showToast(`${successLabel} (រក្សាទុកបណ្ដោះអាសន្នលើ Browser)`);
    }
  };

  const handleSaveQuestionModal = async (e) => {
    e.preventDefault();
    const title = questionForm.title.trim();
    if (!title) {
      setQuestionError('សូមបញ្ចូលចំណងជើងសំណួរ (Question title is required)');
      return;
    }

    const parsedOptions = questionForm.optionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem = {
      id: questionForm.id || `q_custom_${Date.now()}`,
      title,
      subtitle: questionForm.subtitle.trim(),
      purpose: questionForm.purpose.trim(),
      tip: questionForm.tip.trim(),
      options: parsedOptions.length > 0 ? parsedOptions : [...DEFAULT_RADIO_OPTIONS],
      iconKey: 'help',
      enabled: questionForm.enabled,
    };

    const updated = [...questions];
    let actionLabel = 'បានបន្ថែមសំណួរថ្មី!';
    if (editingIndex !== null) {
      updated[editingIndex] = { ...updated[editingIndex], ...newItem };
      actionLabel = 'បានកែប្រែសំណួរ!';
    } else {
      updated.push(newItem);
    }

    setQuestionModalOpen(false);
    await persistAndNotify(updated, actionLabel);
  };

  const handleMoveQuestion = async (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    const updated = [...questions];
    [updated[idx], updated[targetIdx]] = [updated[targetIdx], updated[idx]];
    await persistAndNotify(updated, 'បានផ្លាស់ប្តូរលំដាប់សំណួរ!');
  };

  const handleToggleQuestion = async (idx) => {
    const updated = questions.map((q, i) =>
      i === idx ? { ...q, enabled: q.enabled === false } : q
    );
    await persistAndNotify(updated, 'បានកែប្រែស្ថានភាពសំណួរ!');
  };

  const handleDeleteQuestionConfirm = async () => {
    if (deleteQuestionIdx === null) return;
    const updated = questions.filter((_, i) => i !== deleteQuestionIdx);
    setDeleteQuestionIdx(null);
    await persistAndNotify(updated, 'បានលុបសំណួរចេញពីប្រព័ន្ធ!');
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 pb-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dadce0] bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-semibold text-[#202124]">
            Admin Dashboard / ផ្ទាំងគ្រប់គ្រងប្រព័ន្ធ
          </h2>
          <p className="text-sm text-[#5f6368]">
            គ្រប់គ្រងបេក្ខជនដាក់ពាក្យ និងសំណួរសម្ភាសន៍ទាំងអស់នៅលើ Website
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
            onClick={() => exportApplicationsToCSV(filtered, questions)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded bg-[#ff0000] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#cc0000] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPasswordForm({
                currentPassword: '',
                newUsername: getAdminUsername(),
                newPassword: '',
                confirmPassword: '',
              });
              setPasswordError('');
              setPasswordModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-[#dadce0] bg-white px-3 py-2 text-xs font-medium text-[#202124] transition hover:bg-gray-50"
            title="Change Password"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>ប្តូរលេខសម្ងាត់</span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#d93025] transition hover:bg-red-100"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ចាកចេញ</span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center justify-between rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm">
          <div>
            <p className="text-[11px] font-medium text-[#5f6368] uppercase">
              Total / សរុប
            </p>
            <p className="mt-1 text-2xl font-bold text-[#202124]">{totalCount}</p>
          </div>
          <div className="rounded-full bg-red-50 p-2.5 text-[#ff0000]">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm">
          <div>
            <p className="text-[11px] font-medium text-[#5f6368] uppercase">
              New / ថ្មី
            </p>
            <p className="mt-1 text-2xl font-bold text-[#ff0000]">{newCount}</p>
          </div>
          <div className="rounded-full bg-red-50 p-2.5 text-[#ff0000]">
            <Sparkles className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm">
          <div>
            <p className="text-[11px] font-medium text-[#5f6368] uppercase">
              Passed / ជាប់
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{passedCount}</p>
          </div>
          <div className="rounded-full bg-emerald-50 p-2.5 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm">
          <div>
            <p className="text-[11px] font-medium text-[#5f6368] uppercase">
              Questions / សំនួរ
            </p>
            <p className="mt-1 text-2xl font-bold text-[#202124]">
              {activeQuestionsCount}
            </p>
          </div>
          <div className="rounded-full bg-blue-50 p-2.5 text-blue-600">
            <HelpCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Sub-Tabs Switcher */}
      <div className="flex flex-wrap gap-2 rounded-lg border border-[#dadce0] bg-white p-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('applications')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'applications'
              ? 'bg-[#ff0000] text-white shadow-xs'
              : 'text-[#5f6368] hover:bg-gray-100 hover:text-[#202124]'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>បញ្ជីបេក្ខជន ({applications.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('questions')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'questions'
              ? 'bg-[#ff0000] text-white shadow-xs'
              : 'text-[#5f6368] hover:bg-gray-100 hover:text-[#202124]'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>គ្រប់គ្រងសំណួរ ({questions.length})</span>
        </button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* TAB 1: APPLICATIONS */}
      {activeTab === 'applications' && (
        <>
          {/* Failed Telegram Alert Banner */}
          {failedTelegramCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-[#d93025]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  មានពាក្យសុំចំនួន <strong>{failedTelegramCount}</strong> ដែលផ្ញើទៅ Telegram មិនទាន់ជោគជ័យ (Failed)។
                </span>
              </div>
              {onRetryAllFailed && (
                <button
                  type="button"
                  disabled={retryingAll}
                  onClick={async () => {
                    setRetryingAll(true);
                    try {
                      const res = await onRetryAllFailed();
                      showToast(
                        `បានព្យាយាមផ្ញើឡើងវិញ៖ ជោគជ័យ ${res.successCount} / ${res.total}`
                      );
                    } finally {
                      setRetryingAll(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded bg-[#d93025] px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-red-700 disabled:opacity-60"
                >
                  {retryingAll ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>ផ្ញើឡើងវិញទាំងអស់ (Retry All)</span>
                </button>
              )}
            </div>
          )}

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5f6368]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Name, ID, Gang, or Interviewer..."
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
                <option value="Other">Other</option>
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
                <option value="At Night">At Night</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                <option value="ALL">All Statuses</option>
                <option value="NEW">NEW</option>
                <option value="INTERVIEWING">INTERVIEWING</option>
                <option value="PASSED">PASSED</option>
                <option value="FAILED">FAILED</option>
              </select>

              <select
                value={telegramFilter}
                onChange={(e) => setTelegramFilter(e.target.value)}
                className="rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                <option value="ALL">All Telegram</option>
                <option value="delivered">Telegram: Sent</option>
                <option value="failed">Telegram: Failed</option>
              </select>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                <option value="ALL">All Ratings</option>
                <option value="3">⭐⭐⭐ (Good CV)</option>
                <option value="2">⭐⭐</option>
                <option value="1">⭐</option>
              </select>

              {onRefreshApplications && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onRefreshApplications();
                    showToast(
                      res?.synced
                        ? 'បានទាញទិន្នន័យបេក្ខជនពី Server!'
                        : 'កំពុងបង្ហាញទិន្នន័យលើ Browser'
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded border border-[#dadce0] bg-white px-3 py-2 text-xs font-medium text-[#5f6368] hover:bg-gray-50 hover:text-[#202124]"
                  title="Refresh applications from server"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              )}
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
                      <th className="px-4 py-3">បំពង់ក</th>
                      <th className="px-4 py-3">Work Shift</th>
                      <th className="px-4 py-3">ពិន្ទុ</th>
                      <th className="px-4 py-3">Telegram</th>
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
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#202124]">
                            {app.nameAndId}
                          </div>
                          <div className="text-xs text-[#5f6368]">
                            {app.gender} · {app.age} yrs
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#5f6368]">
                          {app.throatClarity || '—'}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#5f6368]">
                          {app.workShift}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono text-xs font-semibold text-[#202124]">
                            {app.interviewScore || '—'}
                          </div>
                          <div className="mt-1 flex items-center gap-0.5">
                            {[1, 2, 3].map((star) => {
                              const currentStars = getCvStarCount(app);
                              const active = star <= currentStars;
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={async () => {
                                    if (!onUpdateApplication) return;
                                    const nextStars = currentStars === star ? 0 : star;
                                    const res = await onUpdateApplication(
                                      app.id,
                                      { cvStars: nextStars },
                                      nextStars > 0
                                    );
                                    showToast(
                                      nextStars === 3
                                        ? res?.telegramResult?.ok
                                          ? `⭐⭐⭐ បានផ្តល់ផ្កាយ ៣ (Good CV) និងផ្ញើទៅ Telegram ជូន ${app.nameAndId}`
                                          : `⭐⭐⭐ បានផ្តល់ផ្កាយ ៣ (Good CV) ជូន ${app.nameAndId}`
                                        : nextStars > 0
                                        ? `បានកំណត់ផ្កាយ ${nextStars} ជូន ${app.nameAndId}`
                                        : `បានដកផ្កាយចេញពី ${app.nameAndId}`
                                    );
                                  }}
                                  className={`text-xs leading-none transition hover:scale-110 ${
                                    active ? 'opacity-100' : 'opacity-25 grayscale'
                                  }`}
                                  title={`Rate ${star} star(s)`}
                                >
                                  ⭐
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {app.telegramStatus === 'delivered' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" />
                                Sent
                              </span>
                            ) : app.telegramStatus === 'failed' ? (
                              <span
                                className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-[#d93025]"
                                title={app.telegramError || 'Telegram delivery failed'}
                              >
                                <AlertTriangle className="h-3 w-3" />
                                Failed
                              </span>
                            ) : app.telegramStatus === 'demo' ? (
                              <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                Demo
                              </span>
                            ) : (
                              <span className="text-xs text-[#5f6368]">—</span>
                            )}

                            {onRetryTelegram && app.telegramStatus !== 'delivered' && (
                              <button
                                type="button"
                                disabled={retryingId === app.id}
                                onClick={async () => {
                                  setRetryingId(app.id);
                                  try {
                                    const res = await onRetryTelegram(app);
                                    showToast(
                                      res.delivered
                                        ? `✓ បានផ្ញើ ${app.nameAndId} ទៅ Telegram ជោគជ័យ!`
                                        : `✕ ផ្ញើមិនបានសម្រេច៖ ${res.reason}`
                                    );
                                  } finally {
                                    setRetryingId(null);
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2 py-0.5 text-[11px] font-medium text-[#d93025] hover:bg-red-50 disabled:opacity-60"
                                title="Resend to Telegram"
                              >
                                {retryingId === app.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Send className="h-3 w-3" />
                                )}
                                <span>ផ្ញើ</span>
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={app.status || 'NEW'}
                            onChange={(e) => onUpdateStatus(app.id, e.target.value)}
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer ${
                              STATUS_BADGE_CLASSES[app.status] || STATUS_BADGE_CLASSES.NEW
                            }`}
                          >
                            <option value="NEW">NEW</option>
                            <option value="INTERVIEWING">INTERVIEWING</option>
                            <option value="PASSED">PASSED</option>
                            <option value="FAILED">FAILED</option>
                          </select>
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
                            {onUpdateApplication && (
                              <button
                                type="button"
                                onClick={() => setEditTarget(app)}
                                className="rounded p-1.5 text-blue-600 transition hover:bg-blue-50"
                                title="Edit Application"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                            )}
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
        </>
      )}

      {/* TAB 2: MANAGE INTERVIEW QUESTIONS */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          {/* Section 1 Title Editor */}
          <div className="rounded-lg border-l-4 border-[#ff0000] border border-[#dadce0] bg-white p-4 shadow-sm">
            <label className="block text-xs font-semibold text-[#202124]">
              កែចំណងជើងផ្នែកទី ១ (Personal Information Header)
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={section1Title}
                onChange={(e) => setSection1Title(e.target.value)}
                className="flex-1 rounded border border-[#dadce0] px-3 py-2 text-sm text-[#202124] outline-none focus:border-[#ff0000]"
                placeholder={DEFAULT_SECTION1_TITLE}
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const saved = saveSection1Title(section1Title);
                    setSection1Title(saved);
                    showToast('បានរក្សាទុកចំណងជើងផ្នែកទី ១ រួចរាល់');
                  }}
                  className="inline-flex items-center gap-1.5 rounded bg-[#ff0000] px-3 py-2 text-xs font-medium text-white transition hover:bg-red-700"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const reset = saveSection1Title(DEFAULT_SECTION1_TITLE);
                    setSection1Title(reset);
                    showToast('បានកំណត់ចំណងជើងផ្នែកទី ១ ទៅដើមវិញ');
                  }}
                  className="inline-flex items-center gap-1.5 rounded border border-[#dadce0] bg-white px-3 py-2 text-xs font-medium text-[#5f6368] transition hover:bg-gray-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dadce0] bg-white p-4 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-[#202124]">
                  ការគ្រប់គ្រងសំណួរសម្ភាសន៍ (Manage Interview Questions)
                </h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    questionsSyncStatus === 'synced'
                      ? 'bg-emerald-50 text-emerald-700'
                      : questionsSyncStatus === 'syncing'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {questionsSyncStatus === 'synced' ? (
                    <>
                      <Cloud className="h-3 w-3" />
                      <span>Synced All Devices</span>
                    </>
                  ) : questionsSyncStatus === 'syncing' ? (
                    <>
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      <span>Syncing...</span>
                    </>
                  ) : (
                    <>
                      <CloudOff className="h-3 w-3" />
                      <span>Local Cache</span>
                    </>
                  )}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#5f6368]">
                រាល់ការបន្ថែម កែប្រែ ឬលុប នឹង Sync ទៅ Backend ដើម្បីផ្លាស់ប្តូរសម្រាប់អ្នកប្រើប្រាស់គ្រប់គ្នាលើគ្រប់ទូរស័ព្ទ និងកុំព្យូទ័រ។
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onRefreshQuestions && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onRefreshQuestions();
                    showToast(
                      res?.synced
                        ? 'បានទាញយកសំណួរចុងក្រោយពី Server!'
                        : 'មិនអាចភ្ជាប់ Server បានទេ (កំពុងប្រើ Local Cache)'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded border border-[#dadce0] bg-white px-3 py-2 text-xs font-medium text-[#5f6368] transition hover:bg-gray-50 hover:text-[#202124]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>ទាញពី Server</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 rounded border border-[#dadce0] bg-white px-3 py-2 text-xs font-medium text-[#5f6368] transition hover:bg-gray-50 hover:text-[#202124]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ស្តារសំណួរដើមវិញ</span>
              </button>

              <button
                type="button"
                onClick={openAddQuestion}
                className="inline-flex items-center gap-1.5 rounded bg-[#ff0000] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#cc0000]"
              >
                <Plus className="h-4 w-4" />
                <span>បន្ថែមសំណួរថ្មី</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const isEnabled = q.enabled !== false;
              return (
                <div
                  key={q.id}
                  className={`rounded-lg border bg-white p-4 shadow-sm transition ${
                    isEnabled ? 'border-[#dadce0]' : 'border-gray-200 bg-gray-50/70 opacity-75'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-red-50 px-2 text-xs font-bold text-[#ff0000]">
                          #{idx + 1}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isEnabled
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {isEnabled ? 'កំពុងបង្ហាញ (Active)' : 'បានបិទ (Hidden)'}
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold text-[#202124] sm:text-base">
                        {q.title}
                      </h4>
                      {q.subtitle && (
                        <p className="text-xs text-[#5f6368]">{q.subtitle}</p>
                      )}
                      {q.purpose && (
                        <p className="text-xs text-[#5f6368]">
                          <span className="font-semibold text-red-600">🎯 គោលបំណង៖</span>{' '}
                          {q.purpose}
                        </p>
                      )}
                      {q.tip && (
                        <p className="text-xs text-[#3c4043]">
                          <span className="font-semibold text-emerald-600">💡 គន្លឹះឆ្លើយ៖</span>{' '}
                          {q.tip}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] text-[#5f6368]">ជម្រើស៖</span>
                        {(q.options || DEFAULT_RADIO_OPTIONS).map((opt) => (
                          <span
                            key={opt}
                            className="rounded border border-[#dadce0] bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-[#202124]"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, -1)}
                        disabled={idx === 0}
                        className="rounded border border-[#dadce0] p-1.5 text-[#5f6368] hover:bg-gray-100 disabled:opacity-40"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, 1)}
                        disabled={idx === questions.length - 1}
                        className="rounded border border-[#dadce0] p-1.5 text-[#5f6368] hover:bg-gray-100 disabled:opacity-40"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleQuestion(idx)}
                        className="rounded border border-[#dadce0] px-2.5 py-1.5 text-xs font-medium text-[#202124] hover:bg-gray-100"
                      >
                        {isEnabled ? 'បិទ' : 'បើក'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditQuestion(idx)}
                        className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>កែប្រែ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteQuestionIdx(idx)}
                        className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-[#d93025] hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>លុប</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Delete Application Confirmation Modal */}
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

      {/* Add/Edit Question Modal */}
      {questionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#dadce0] pb-3">
              <h3 className="text-base font-semibold text-[#202124]">
                {editingIndex !== null
                  ? 'កែប្រែសំណួរសម្ភាសន៍ (Edit Question)'
                  : 'បន្ថែមសំណួរសម្ភាសន៍ថ្មី (Add New Question)'}
              </h3>
              <button
                type="button"
                onClick={() => setQuestionModalOpen(false)}
                className="rounded p-1 text-[#5f6368] hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestionModal} className="mt-4 space-y-4">
              {questionError && (
                <p className="rounded bg-red-50 px-3 py-2 text-xs text-[#d93025]">
                  {questionError}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  ចំណងជើងសំណួរ (Question Title) <span className="text-[#d93025]">*</span>
                </label>
                <input
                  type="text"
                  value={questionForm.title}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="ឧទាហរណ៍៖ សំណួរទី ៩៖ ..."
                  className="mt-1.5 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  ពាក្យពន្យល់ក្រោមសំណួរ (Subtitle / Hint)
                </label>
                <input
                  type="text"
                  value={questionForm.subtitle}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  placeholder="(ការពន្យល់បន្ថែមលើ Form)"
                  className="mt-1.5 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  🎯 គោលបំណងនៃសំណួរ (Purpose)
                </label>
                <input
                  type="text"
                  value={questionForm.purpose}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, purpose: e.target.value }))
                  }
                  placeholder="បង្ហាញលើទំព័រមគ្គុទ្ទេសក៍សំណួរ"
                  className="mt-1.5 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  💡 គន្លឹះឆ្លើយ (Answer Tip)
                </label>
                <textarea
                  rows="2"
                  value={questionForm.tip}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, tip: e.target.value }))
                  }
                  placeholder="គន្លឹះសម្រាប់បេក្ខជនត្រៀមឆ្លើយ"
                  className="mt-1.5 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  ជម្រើស Radio (ដាក់ក្បៀស , ផ្តាច់គ្នា)
                </label>
                <input
                  type="text"
                  value={questionForm.optionsText}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, optionsText: e.target.value }))
                  }
                  placeholder="ត្រូវ, ខុស, ពាក់កណ្តាល"
                  className="mt-1.5 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#202124]">
                <input
                  type="checkbox"
                  checked={questionForm.enabled}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#ff0000]"
                />
                <span>បង្ហាញសំណួរនេះលើ Application Form (Active)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuestionModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-gray-100"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#ff0000] px-5 py-2 text-xs font-medium text-white shadow-sm hover:bg-[#cc0000]"
                >
                  រក្សាទុក (Save)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Question Confirmation Modal */}
      {deleteQuestionIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl animate-fade-in">
            <h3 className="text-base font-semibold text-[#202124]">
              លុបសំណួរនេះ? (Delete Question?)
            </h3>
            <p className="mt-2 text-xs text-[#5f6368]">
              តើអ្នកប្រាកដជាចង់លុបសំណួរ{' '}
              <span className="font-semibold text-[#202124]">
                {questions[deleteQuestionIdx]?.title}
              </span>{' '}
              មែនទេ?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteQuestionIdx(null)}
                className="rounded px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-gray-100"
              >
                បោះបង់
              </button>
              <button
                type="button"
                onClick={handleDeleteQuestionConfirm}
                className="rounded bg-[#d93025] px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
              >
                លុប (Delete)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Default Questions Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl animate-fade-in">
            <h3 className="text-base font-semibold text-[#202124]">
              ស្តារសំណួរដើមវិញ?
            </h3>
            <p className="mt-2 text-xs text-[#5f6368]">
              សំណួរទាំងអស់នឹងត្រឡប់ទៅសំណួរគំរូដើមទាំង ៨ វិញ។ តើអ្នកយល់ព្រមទេ?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-gray-100"
              >
                បោះបង់
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await onResetQuestions();
                  setConfirmResetOpen(false);
                  showToast(
                    res?.synced
                      ? 'បានស្តារសំណួរដើមទាំង ៨ វិញ និង Sync ទៅ Server!'
                      : 'បានស្តារសំណួរដើមទាំង ៨ វិញលើ Browser!'
                  );
                }}
                className="rounded bg-[#ff0000] px-4 py-2 text-xs font-medium text-white hover:bg-[#cc0000]"
              >
                ស្តារឡើងវិញ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Admin Password Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#dadce0] pb-3">
              <h3 className="text-base font-semibold text-[#202124]">
                ប្តូរ Username / ពាក្យសម្ងាត់ Admin
              </h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="rounded p-1 text-[#5f6368] hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (passwordForm.newPassword !== passwordForm.confirmPassword) {
                  setPasswordError('ពាក្យសម្ងាត់ថ្មីទាំងពីរមិនដូចគ្នាទេ (Passwords do not match)');
                  return;
                }
                const res = await changeAdminCredentials(
                  passwordForm.currentPassword,
                  passwordForm.newUsername,
                  passwordForm.newPassword
                );
                if (!res.ok) {
                  setPasswordError(res.error);
                  return;
                }
                setPasswordModalOpen(false);
                showToast(`បានប្តូរព័ត៌មានចូលគណនី "${res.username}" ដោយជោគជ័យ!`);
              }}
              className="mt-4 space-y-3.5"
            >
              {passwordError && (
                <p className="rounded bg-red-50 px-3 py-2 text-xs text-[#d93025]">
                  {passwordError}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  ពាក្យសម្ងាត់បច្ចុប្បន្ន (Current Password)
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      currentPassword: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  Username ថ្មី
                </label>
                <input
                  type="text"
                  value={passwordForm.newUsername}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      newUsername: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  ពាក្យសម្ងាត់ថ្មី (New Password)
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202124]">
                  បញ្ជាក់ពាក្យសម្ងាត់ថ្មី (Confirm Password)
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-gray-100"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#ff0000] px-4 py-2 text-xs font-medium text-white hover:bg-[#cc0000]"
                >
                  រក្សាទុក (Save)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Application Modal */}
      {editTarget && onUpdateApplication && (
        <EditApplicationModal
          application={editTarget}
          questions={questions}
          onClose={() => setEditTarget(null)}
          onSave={async (id, patch, resendTelegram) => {
            const res = await onUpdateApplication(id, patch, resendTelegram);
            if (resendTelegram) {
              showToast(
                res?.delivered
                  ? '✓ បានកែប្រែ និងផ្ញើទៅ Telegram ជោគជ័យ!'
                  : `✓ បានកែប្រែទិន្នន័យ (Telegram: ${res?.reason || 'Failed'})`
              );
            } else {
              showToast('✓ បានកែប្រែព័ត៌មានបេក្ខជនដោយជោគជ័យ!');
            }
          }}
        />
      )}
    </div>
  );
}
