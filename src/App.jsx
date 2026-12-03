import React, { useState } from 'react';
import {
  ClipboardList,
  HelpCircle,
  LayoutDashboard,
} from 'lucide-react';
import ApplicationForm from './components/ApplicationForm';
import SuccessPage from './components/SuccessPage';
import AdminDashboard from './components/AdminDashboard';
import ApplicationDetails from './components/ApplicationDetails';
import TelegramSettings from './components/TelegramSettings';
import InterviewQuestions from './components/InterviewQuestions';
import {
  deleteApplication,
  getApplications,
  getTelegramConfig,
  updateApplicationStatus,
} from './utils/storage';
import {
  getQuestions,
  resetDefaultQuestions,
  saveQuestions,
} from './utils/questions';

export default function App() {
  const [page, setPage] = useState('form'); // 'form' | 'questions' | 'success' | 'admin' | 'details' | 'settings'
  const [applications, setApplications] = useState(() => getApplications());
  const [questions, setQuestions] = useState(() => getQuestions());
  const [telegramConfig, setTelegramConfig] = useState(() => getTelegramConfig());
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [lastTelegramResult, setLastTelegramResult] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const handleFormSuccess = (savedApp, telegramResult) => {
    setApplications(getApplications());
    setLastSubmitted(savedApp);
    setLastTelegramResult(telegramResult);
    setPage('success');
  };

  const handleDelete = (id) => {
    const updated = deleteApplication(id);
    setApplications(updated);
    if (selectedApp?.id === id) {
      setSelectedApp(null);
      setPage('admin');
    }
  };

  const handleUpdateStatus = (id, status) => {
    const updated = updateApplicationStatus(id, status);
    setApplications(updated);
    if (selectedApp?.id === id) {
      setSelectedApp((prev) => (prev ? { ...prev, status } : prev));
    }
  };

  const handleSaveQuestions = (updatedQuestions) => {
    const saved = saveQuestions(updatedQuestions);
    setQuestions(saved);
  };

  const handleResetQuestions = () => {
    const defaults = resetDefaultQuestions();
    setQuestions(defaults);
  };

  const activeQuestionsCount = questions.filter((q) => q.enabled !== false).length;

  const navItems = [
    { id: 'form', label: 'Application Form', icon: ClipboardList },
    {
      id: 'questions',
      label:
        activeQuestionsCount === 8
          ? '៨សំនួរក្នុងការសម្ភាសន៍'
          : `${activeQuestionsCount} សំនួរក្នុងការសម្ភាសន៍`,
      icon: HelpCircle,
    },
    { id: 'admin', label: 'Admin Dashboard', icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-[#fde8e8] text-[#202124]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#dadce0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5">
          <button
            type="button"
            onClick={() => setPage('form')}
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
                  onClick={() => setPage(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'bg-red-50 text-[#ff0000]'
                      : 'text-[#5f6368] hover:bg-gray-100 hover:text-[#202124]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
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
            onGoToForm={() => setPage('form')}
            questions={questions}
          />
        )}

        {page === 'success' && (
          <SuccessPage
            application={lastSubmitted}
            telegramResult={lastTelegramResult}
            onSubmitAnother={() => setPage('form')}
            onGoToAdmin={() => setPage('admin')}
          />
        )}

        {page === 'admin' && (
          <AdminDashboard
            applications={applications}
            telegramConfig={telegramConfig}
            questions={questions}
            onSaveQuestions={handleSaveQuestions}
            onResetQuestions={handleResetQuestions}
            onUpdateStatus={handleUpdateStatus}
            onViewDetails={(app) => {
              setSelectedApp(app);
              setPage('details');
            }}
            onDeleteApplication={handleDelete}
            onGoToSettings={() => setPage('settings')}
          />
        )}

        {page === 'details' && (
          <ApplicationDetails
            application={selectedApp}
            onBack={() => setPage('admin')}
            onDelete={handleDelete}
          />
        )}

        {page === 'settings' && (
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
