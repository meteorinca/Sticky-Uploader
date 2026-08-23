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
        <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">Settings</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-600 dark:text-zinc-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
                  Appearance
                </h3>
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl">
                  <div className="flex items-center gap-3">
                    {theme === 'light' ? (
                      <Sun className="w-5 h-5 text-indigo-600" />
                    ) : (
                      <Moon className="w-5 h-5 text-indigo-400" />
                    )}
                    <span className="text-slate-800 dark:text-zinc-200 font-medium">Dark Mode</span>
                  </div>
                  <button
                    onClick={toggleTheme}
                    className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-200 dark:bg-zinc-700 transition-colors"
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
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
                  Data & Storage
                </h3>
                <div className="p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                        Local High-Capacity Storage
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        Export stickies, versioned articles, and image payloads
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowExportModal(true)}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-indigo-600 text-slate-800 hover:text-white dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-indigo-600 rounded-xl text-xs font-semibold transition-all"
                  >
                    Export / Import
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
                  Account
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl">
                    <span className="text-sm text-slate-700 dark:text-zinc-200">Two-Factor Auth</span>
                    <button className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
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