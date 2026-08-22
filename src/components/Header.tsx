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
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm border-b border-black/5 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3.5">
            <Link to={user ? "/app" : "/"} className="flex items-center gap-2.5 group">
              <div className="p-1.5 bg-yellow-500/10 dark:bg-yellow-500/20 rounded-xl group-hover:scale-105 transition-transform">
                <StickyNote className="w-7 h-7 text-yellow-500" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-yellow-500 via-amber-500 to-pink-500 bg-clip-text text-transparent">
                Sticky Uploader 5000
              </h1>
            </Link>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Quick Export/Import trigger */}
              <button
                onClick={handleOpenExport}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 rounded-xl text-xs font-bold transition-colors"
                title="Backup / Export Data"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Backup Data</span>
              </button>

              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                ) : (
                  <Sun className="w-5 h-5 text-gray-300" />
                )}
              </button>

              {user ? (
                <UserDropdown onLogout={onLogout} onOpenExportImport={handleOpenExport} />
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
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