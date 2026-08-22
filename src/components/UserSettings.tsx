import React, { useState } from 'react';
import { useUser } from '../contexts/UserContext';
import { useTheme } from '../contexts/ThemeContext';
import { Moon, Sun, X, Download, Database } from 'lucide-react';
import { ExportImportModal } from './ExportImportModal';

export const UserSettings: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { user, updateUser } = useUser();
  const { theme, toggleTheme } = useTheme();
  const [showExportModal, setShowExportModal] = useState(false);

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-yellow-500/20 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Settings</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                  Appearance
                </h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/60 rounded-2xl">
                  <div className="flex items-center gap-3">
                    {theme === 'light' ? (
                      <Sun className="w-5 h-5 text-yellow-500" />
                    ) : (
                      <Moon className="w-5 h-5 text-yellow-400" />
                    )}
                    <span className="text-gray-800 dark:text-gray-200 font-medium">Dark Mode</span>
                  </div>
                  <button
                    onClick={toggleTheme}
                    className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-600 transition-colors"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                  Data & Backup
                </h3>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/60 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-yellow-500" />
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        IndexedDB High-Capacity Storage
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Export stickies, versioned articles, and image payloads
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowExportModal(true)}
                    className="px-3 py-1.5 bg-yellow-500/20 hover:bg-yellow-500 text-yellow-800 dark:text-yellow-300 hover:text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Export / Import
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                  Account
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/60 rounded-2xl">
                    <span className="text-sm text-gray-700 dark:text-gray-200">Two-Factor Auth</span>
                    <button className="text-xs font-semibold text-yellow-600 dark:text-yellow-400 hover:underline">
                      Configure
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {showExportModal && (
        <ExportImportModal onClose={() => setShowExportModal(false)} />
      )}
    </>
  );
};