import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  X,
  FileJson,
  CheckCircle,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
  Layers,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { useStickyStore } from '../stores/stickyStore';
import { useUser } from '../contexts/UserContext';

interface ExportImportModalProps {
  onClose: () => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const { user } = useUser();
  const { exportData, importData, userStickies, publicStickies } = useStickyStore();

  // Export State
  const [exportScope, setExportScope] = useState<'all' | 'user'>('user');
  const [copied, setCopied] = useState(false);

  // Import State
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<{
    stickiesCount: number;
    articlesCount: number;
    hasImages: boolean;
    appVersion?: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    stats?: { stickiesAdded: number; articlesAdded: number; totalStickies: number };
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute live export stats
  const currentUserId = user?.id || '1';
  const stickiesToExport =
    exportScope === 'user'
      ? userStickies[currentUserId] || []
      : (() => {
          const map = new Map();
          publicStickies.forEach((s) => map.set(s.id, s));
          Object.values(userStickies).forEach((list) => list.forEach((s) => map.set(s.id, s)));
          return Array.from(map.values());
        })();

  const totalArticles = stickiesToExport.reduce(
    (sum, s) => sum + (s.articles?.length || 1),
    0
  );
  const totalImages = stickiesToExport.filter((s) => Boolean(s.imageUrl)).length;

  const getExportJsonString = () => {
    const payload = exportData(exportScope === 'user' ? currentUserId : undefined);
    return JSON.stringify(payload, null, 2);
  };

  const handleDownloadExport = () => {
    const jsonString = getExportJsonString();
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dateStr = new Date().toISOString().split('T')[0];
    const link = document.createElement('a');
    link.href = url;
    link.download = `sticky-uploader-backup-${exportScope}-${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyExport = async () => {
    try {
      const jsonString = getExportJsonString();
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  // Handle File Selection
  const handleFileChange = (file: File) => {
    if (!file) return;
    setSelectedFile(file);
    setImportStatus(null);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        setFileContent(text);
        const parsed = JSON.parse(text);

        let stickiesList: any[] = [];
        if (Array.isArray(parsed.stickies)) {
          stickiesList = parsed.stickies;
        } else if (Array.isArray(parsed)) {
          stickiesList = parsed;
        } else {
          throw new Error('Unrecognized format: Expected a "stickies" array or JSON array of sticky notes.');
        }

        const articlesCount = stickiesList.reduce((sum: number, s: any) => {
          if (Array.isArray(s.articles)) return sum + s.articles.length;
          return sum + 1; // legacy content
        }, 0);

        const hasImages = stickiesList.some((s: any) => Boolean(s.imageUrl));

        setParsedPreview({
          stickiesCount: stickiesList.length,
          articlesCount,
          hasImages,
          appVersion: parsed.version || '1.0 (legacy)',
        });
      } catch (err: any) {
        setImportStatus({
          type: 'error',
          message: err.message || 'Invalid JSON file. Please check file format.',
        });
        setParsedPreview(null);
      } finally {
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      setIsProcessing(false);
      setImportStatus({
        type: 'error',
        message: 'Failed to read file from disk.',
      });
    };

    reader.readAsText(file);
  };

  const handleExecuteImport = () => {
    if (!fileContent) return;
    try {
      setIsProcessing(true);
      const parsed = JSON.parse(fileContent);
      const result = importData(parsed, importMode, currentUserId);

      setImportStatus({
        type: 'success',
        message: `Successfully imported ${result.stickiesAdded} sticky notes with ${result.articlesAdded} articles!`,
        stats: result,
      });
      setSelectedFile(null);
      setFileContent(null);
      setParsedPreview(null);
    } catch (err: any) {
      setImportStatus({
        type: 'error',
        message: err.message || 'Error occurred while importing stickies data.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-zinc-800 flex justify-between items-center bg-slate-50/70 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-sm">
              <FileJson className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
                Data Backup & Restore
              </h2>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Export and import all stickies, versioned articles, and image payloads
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-zinc-800 px-6 bg-slate-50/50 dark:bg-zinc-900/50">
          <button
            onClick={() => {
              setActiveTab('export');
              setImportStatus(null);
            }}
            className={`py-3 px-6 font-semibold text-sm border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'export'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-zinc-900'
                : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            <Download className="w-4 h-4" />
            Export Data
          </button>
          <button
            onClick={() => {
              setActiveTab('import');
              setImportStatus(null);
            }}
            className={`py-3 px-6 font-semibold text-sm border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'import'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-zinc-900'
                : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            Import Backup
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Status Message */}
          {importStatus && (
            <div
              className={`p-4 rounded-2xl flex items-start gap-3 border ${
                importStatus.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
              }`}
            >
              {importStatus.type === 'success' ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              )}
              <div className="text-sm">
                <p className="font-semibold">{importStatus.message}</p>
                {importStatus.stats && (
                  <p className="mt-1 opacity-90 text-xs">
                    Board now has {importStatus.stats.totalStickies} stickies ready.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* EXPORT TAB */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              {/* Scope selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-2">
                  Select Export Scope
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setExportScope('user')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${
                      exportScope === 'user'
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    <p className="font-bold text-slate-900 dark:text-zinc-100">My Stickies</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Export notes created in your personal workspace ({userStickies[currentUserId]?.length || 0} items)
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExportScope('all')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${
                      exportScope === 'all'
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    <p className="font-bold text-slate-900 dark:text-zinc-100">All Stickies</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Full repository backup including community and user boards
                    </p>
                  </button>
                </div>
              </div>

              {/* Live Payload Summary Stats */}
              <div className="bg-slate-50 dark:bg-zinc-800/60 rounded-2xl p-5 border border-slate-200 dark:border-zinc-700">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-4">
                  Export Package Summary
                </h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-700">
                    <Layers className="w-5 h-5 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
                    <p className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                      {stickiesToExport.length}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">Stickies</p>
                  </div>

                  <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-700">
                    <FileText className="w-5 h-5 mx-auto text-sky-500 mb-1" />
                    <p className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                      {totalArticles}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">Article Versions</p>
                  </div>

                  <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-700">
                    <ImageIcon className="w-5 h-5 mx-auto text-violet-500 mb-1" />
                    <p className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                      {totalImages}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">Image Payloads</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleDownloadExport}
                  className="flex-1 py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-sm flex items-center justify-center gap-2 transition-all transform active:scale-95"
                >
                  <Download className="w-5 h-5" />
                  Download JSON Backup
                </button>

                <button
                  onClick={handleCopyExport}
                  className="py-3.5 px-6 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-5 h-5 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      Copy JSON
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* IMPORT TAB */}
          {activeTab === 'import' && (
            <div className="space-y-6">
              {/* Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileChange(e.dataTransfer.files[0]);
                  }
                }}
                className="border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-indigo-500 bg-slate-50/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 rounded-3xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3"
              >
                <div className="p-4 bg-indigo-50 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 rounded-full">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-zinc-100 text-base">
                    {selectedFile ? selectedFile.name : 'Click to select or drag and drop backup file'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Accepts .json backup files containing multi-MB stickies, base64 images, and articles
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                />
              </div>

              {/* Inspection Preview */}
              {parsedPreview && (
                <div className="bg-slate-50 dark:bg-zinc-800/60 rounded-2xl p-5 border border-slate-200 dark:border-zinc-700 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      Backup File Validated
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full font-medium">
                      Schema v{parsedPreview.appVersion}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-slate-200 dark:border-zinc-700">
                      <p className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                        {parsedPreview.stickiesCount}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Stickies to Import</p>
                    </div>

                    <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-slate-200 dark:border-zinc-700">
                      <p className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                        {parsedPreview.articlesCount}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Articles Found</p>
                    </div>

                    <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl border border-slate-200 dark:border-zinc-700">
                      <p className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                        {parsedPreview.hasImages ? 'Yes' : 'None'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Images Included</p>
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div className="pt-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
                      Import Strategy
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setImportMode('merge')}
                        className={`p-3 rounded-xl border-2 text-left transition-all ${
                          importMode === 'merge'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                            : 'border-slate-200 dark:border-zinc-700'
                        }`}
                      >
                        <p className="font-bold text-sm text-slate-900 dark:text-zinc-100">Merge & Combine</p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          Keep existing stickies and add new imported items
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setImportMode('replace')}
                        className={`p-3 rounded-xl border-2 text-left transition-all ${
                          importMode === 'replace'
                            ? 'border-rose-600 bg-rose-50/50 dark:bg-rose-950/30'
                            : 'border-slate-200 dark:border-zinc-700'
                        }`}
                      >
                        <p className="font-bold text-sm text-rose-600 dark:text-rose-400">Replace Workspace</p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          Clean slate: overwrite board with backup
                        </p>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleExecuteImport}
                    disabled={isProcessing}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Processing Payloads...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Confirm and Import Data
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
