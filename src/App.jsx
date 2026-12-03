import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
} from 'lucide-react';
import ApplicationForm from './components/ApplicationForm';
import SuccessPage from './components/SuccessPage';
import AdminDashboard from './components/AdminDashboard';
import ApplicationDetails from './components/ApplicationDetails';
import TelegramSettings from './components/TelegramSettings';
import InterviewQuestions from './components/InterviewQuestions';
import AdminLogin from './components/AdminLogin';
import {
  deleteApplication,
  deleteApplicationOnBackend,
  fetchApplicationsFromBackend,
  getApplications,
  getTelegramConfig,
  syncApplicationPatchToBackend,
  updateApplicationRecord,
  updateApplicationStatus,
} from './utils/storage';
import { sendApplicationToTelegram } from './utils/telegram';
import {
  fetchQuestionsFromBackend,
  getQuestions,
  resetQuestionsOnBackend,
  syncQuestionsToBackend,
} from './utils/questions';
import { isAdminAuthenticated, logoutAdmin } from './utils/auth';

function getInitialPage() {
  if (typeof window === 'undefined') return 'form';
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/admin' || hash === '#admin') return 'admin';
  if (path === '/questions' || hash === '#questions') return 'questions';
  return 'form';
}

export default function App() {
  const [page, setPage] = useState(() => getInitialPage()); // 'form' | 'questions' | 'success' | 'admin' | 'details' | 'settings'
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => isAdminAuthenticated());
  const [applications, setApplications] = useState(() => getApplications());
  const [questions, setQuestions] = useState(() => getQuestions());
  const [questionsSyncStatus, setQuestionsSyncStatus] = useState('syncing'); // 'syncing' | 'synced' | 'offline'
  const [telegramConfig, setTelegramConfig] = useState(() => getTelegramConfig());
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [lastTelegramResult, setLastTelegramResult] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const refreshQuestions = async () => {
    setQuestionsSyncStatus('syncing');
    const result = await fetchQuestionsFromBackend();
    setQuestions(result.questions);
    setQuestionsSyncStatus(result.synced ? 'synced' : 'offline');
    return result;
  };

  const refreshApplications = async () => {
    const result = await fetchApplicationsFromBackend();
    setApplications(result.applications);
    return result;
  };

  useEffect(() => {
    let cancelled = false;
    fetchQuestionsFromBackend().then((result) => {
      if (cancelled) return;
      setQuestions(result.questions);
      setQuestionsSyncStatus(result.synced ? 'synced' : 'offline');
    });
    fetchApplicationsFromBackend().then((result) => {
      if (cancelled) return;
      setApplications(result.applications);
    });

    const handleRouteChange = () => {
      setPage(getInitialPage());
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);

    return () => {
      cancelled = true;
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const handleFormSuccess = (savedApp, telegramResult) => {
    setApplications(getApplications());
    setLastSubmitted(savedApp);
    setLastTelegramResult(telegramResult);
    setPage('success');
  };

  const handleDelete = async (id) => {
    const updated = deleteApplication(id);
    setApplications(updated);
    if (selectedApp?.id === id) {
      setSelectedApp(null);
      setPage('admin');
    }
    await deleteApplicationOnBackend(id);
  };

  const handleUpdateStatus = async (id, status) => {
    const updated = updateApplicationStatus(id, status);
    setApplications(updated);
    if (selectedApp?.id === id) {
      setSelectedApp((prev) => (prev ? { ...prev, status } : prev));
    }
    await syncApplicationPatchToBackend(id, { status });
  };

  const handleUpdateApplication = async (id, patch, resendTelegram = false) => {
    const { updated, updatedItem } = updateApplicationRecord(id, patch);
    setApplications(updated);
    if (selectedApp?.id === id && updatedItem) {
      setSelectedApp(updatedItem);
    }
    await syncApplicationPatchToBackend(id, patch);

    if (resendTelegram && updatedItem) {
      return await handleRetryTelegram(updatedItem);
    }
    return { delivered: false, skipped: true };
  };

  const handleRetryTelegram = async (app) => {
    const res = await sendApplicationToTelegram(app);
    const telegramStatus = res.delivered
      ? 'delivered'
      : res.mode === 'demo'
      ? 'demo'
      : 'failed';
    const telegramError = res.delivered ? '' : res.reason || '';

    const { updated, updatedItem } = updateApplicationRecord(app.id, {
      telegramStatus,
      telegramError,
    });
    setApplications(updated);
    if (selectedApp?.id === app.id && updatedItem) {
      setSelectedApp(updatedItem);
    }
    await syncApplicationPatchToBackend(app.id, {
      telegramStatus,
      telegramError,
    });
    return res;
  };

  const handleRetryAllFailedTelegram = async () => {
    const targets = applications.filter(
      (app) => app.telegramStatus === 'failed' || app.telegramStatus === 'demo'
    );
    let successCount = 0;
    for (const app of targets) {
      const res = await handleRetryTelegram(app);
      if (res.delivered) successCount += 1;
    }
    return { total: targets.length, successCount };
  };

  const handleSaveQuestions = async (updatedQuestions) => {
    setQuestions(updatedQuestions);
    setQuestionsSyncStatus('syncing');
    const result = await syncQuestionsToBackend(updatedQuestions);
    setQuestions(result.questions);
    setQuestionsSyncStatus(result.synced ? 'synced' : 'offline');
    return result;
  };

  const handleResetQuestions = async () => {
    setQuestionsSyncStatus('syncing');
    const result = await resetQuestionsOnBackend();
    setQuestions(result.questions);
    setQuestionsSyncStatus(result.synced ? 'synced' : 'offline');
    return result;
  };

  const handleNavClick = (targetPage) => {
    setPage(targetPage);
    if (typeof window !== 'undefined') {
      const nextUrl = targetPage === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    }
    if (targetPage === 'form' || targetPage === 'questions' || targetPage === 'admin') {
      refreshQuestions();
    }
    if (targetPage === 'admin') {
      refreshApplications();
    }
  };

  const activeQuestionsCount = questions.filter((q) => q.enabled !== false).length;

  const navItems = [
    { id: 'form', label: 'Application Form', iconSrc: '/form-icon.jpg' },
    {
      id: 'questions',
      label:
        activeQuestionsCount === 8
          ? '៨សំនួរក្នុងការសម្ភាសន៍'
          : `${activeQuestionsCount} សំនួរក្នុងការសម្ភាសន៍`,
      icon: HelpCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-[#fde8e8] text-[#202124]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#dadce0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5">
          <button
            type="button"
            onClick={() => handleNavClick('form')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 items-center justify-center rounded-lg bg-black px-2 py-1 shadow-sm transition hover:opacity-90">
              <img
                src="/vtb-logo.png"
                alt="VTB Roleplay"
                className="h-6 w-auto object-contain"
              />
            </div>
            <span className="text-sm font-bold tracking-tight text-[#202124] sm:text-base">
              EMS ONTOP
            </span>
          </button>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                page === item.id ||
                (item.id === 'admin' && (page === 'details' || page === 'settings')) ||
                (item.id === 'form' && page === 'success');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'bg-red-50 text-[#ff0000]'
                      : 'text-[#5f6368] hover:bg-gray-100 hover:text-[#202124]'
                  }`}
                >
                  {item.iconSrc ? (
                    <img
                      src={item.iconSrc}
                      alt=""
                      className="h-5 w-5 rounded object-cover mix-blend-multiply"
                    />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 pt-6">
        {page === 'form' && (
          <ApplicationForm onSuccess={handleFormSuccess} questions={questions} />
        )}

        {page === 'questions' && (
          <InterviewQuestions
            onGoToForm={() => handleNavClick('form')}
            questions={questions}
          />
        )}

        {page === 'success' && (
          <SuccessPage
            application={lastSubmitted}
            telegramResult={lastTelegramResult}
            onSubmitAnother={() => handleNavClick('form')}
          />
        )}

        {(page === 'admin' || page === 'details' || page === 'settings') &&
          !isAdminLoggedIn && (
            <AdminLogin
              onSuccess={() => setIsAdminLoggedIn(true)}
              onBackToForm={() => handleNavClick('form')}
            />
          )}

        {page === 'admin' && isAdminLoggedIn && (
          <AdminDashboard
            applications={applications}
            telegramConfig={telegramConfig}
            questions={questions}
            questionsSyncStatus={questionsSyncStatus}
            onRefreshQuestions={refreshQuestions}
            onRefreshApplications={refreshApplications}
            onRetryTelegram={handleRetryTelegram}
            onRetryAllFailed={handleRetryAllFailedTelegram}
            onSaveQuestions={handleSaveQuestions}
            onResetQuestions={handleResetQuestions}
            onUpdateStatus={handleUpdateStatus}
            onUpdateApplication={handleUpdateApplication}
            onViewDetails={(app) => {
              setSelectedApp(app);
              setPage('details');
            }}
            onDeleteApplication={handleDelete}
            onGoToSettings={() => setPage('settings')}
            onLogout={() => {
              logoutAdmin();
              setIsAdminLoggedIn(false);
            }}
          />
        )}

        {page === 'details' && isAdminLoggedIn && (
          <ApplicationDetails
            application={selectedApp}
            questions={questions}
            onBack={() => setPage('admin')}
            onDelete={handleDelete}
            onRetryTelegram={handleRetryTelegram}
            onUpdateApplication={handleUpdateApplication}
          />
        )}

        {page === 'settings' && isAdminLoggedIn && (
          <TelegramSettings
            config={telegramConfig}
            onSaveConfig={(updated) => setTelegramConfig(updated)}
          />
        )}
      </main>

      <footer className="pb-6 text-center text-xs text-[#5f6368]">
        &copy; 2026 EMS CV Application Form . All rights reserved. Dev by{' '}
        <span className="font-medium text-[#202124]">EMSGANG</span>
      </footer>
    </div>
  );
}
