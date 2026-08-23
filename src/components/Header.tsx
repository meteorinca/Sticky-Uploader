import React, { useState } from 'react';
import { StickyNote, Sun, Moon, Download } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { UserDropdown } from './UserDropdown';
import { ExportImportModal } from './ExportImportModal';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

interface HeaderProps {
  onLogout: () => void;
  onOpenExportImport?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onLogout, onOpenExportImport }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useUser();
  const navigate = useNavigate();
  const [showExportModal, setShowExportModal] = useState(false);

  const handleOpenExport = onOpenExportImport || (() => setShowExportModal(true));

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md shadow-sm border-b border-slate-200/80 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3.5">
            <Link to={user ? "/app" : "/"} className="flex items-center gap-2.5 group">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 rounded-xl group-hover:scale-105 transition-transform">
                <StickyNote className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Sticky Uploader
              </h1>
            </Link>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Quick Export/Import trigger */}
              <button
                onClick={handleOpenExport}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 rounded-xl text-xs font-semibold transition-colors"
                title="Backup / Export Data"
              >
                <Download className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
                <span>Backup Data</span>
              </button>

              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </button>

              {user ? (
                <UserDropdown onLogout={onLogout} onOpenExportImport={handleOpenExport} />
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
                >
                  Log In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {showExportModal && (
        <ExportImportModal onClose={() => setShowExportModal(false)} />
      )}
    </>
  );
};