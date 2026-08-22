import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Edit2,
  Save,
  Eye,
  Plus,
  ChevronDown,
  Trash2,
  FileText,
  Clock,
  User,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Sticky, StickyArticle } from '../types';
import { useStickyStore } from '../stores/stickyStore';
import { useUser } from '../contexts/UserContext';

interface StickyViewerProps {
  sticky: Sticky;
  onClose: () => void;
  onSave?: (updatedSticky: Sticky) => void;
}

export const StickyViewer: React.FC<StickyViewerProps> = ({ sticky, onClose, onSave }) => {
  const { user } = useUser();
  const currentUserId = user?.id || '1';
  const {
    addArticleToSticky,
    updateStickyArticle,
    deleteStickyArticle,
    setActiveStickyArticle,
    updateSticky,
  } = useStickyStore();

  const [currentSticky, setCurrentSticky] = useState<Sticky>(sticky);
  const [isEditing, setIsEditing] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showAddArticleModal, setShowAddArticleModal] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Ensure articles exist
  const articles: StickyArticle[] =
    currentSticky.articles && currentSticky.articles.length > 0
      ? currentSticky.articles
      : [
          {
            id: 'art-default',
            versionName: 'GeminiV2',
            content: currentSticky.content || '# Note\n\nNo content yet.',
            createdAt: currentSticky.createdAt,
          },
        ];

  // Active article
  const activeArticle =
    articles.find((a) => a.id === currentSticky.activeArticleId) || articles[0];

  const [activeContent, setActiveContent] = useState(activeArticle.content);
  const [activeVersionTitle, setActiveVersionTitle] = useState(activeArticle.versionName);

  useEffect(() => {
    setActiveContent(activeArticle.content);
    setActiveVersionTitle(activeArticle.versionName);
  }, [activeArticle.id, activeArticle.content, activeArticle.versionName]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectArticle = (articleId: string) => {
    setActiveStickyArticle(currentUserId, currentSticky.id, articleId);
    setCurrentSticky((prev) => ({
      ...prev,
      activeArticleId: articleId,
    }));
    setIsDropdownOpen(false);
    setIsEditing(false);
  };

  const handleSaveActiveArticle = () => {
    updateStickyArticle(currentUserId, currentSticky.id, activeArticle.id, {
      content: activeContent,
      versionName: activeVersionTitle.trim() || activeArticle.versionName,
    });

    const updatedArticles = articles.map((a) =>
      a.id === activeArticle.id
        ? {
            ...a,
            content: activeContent,
            versionName: activeVersionTitle.trim() || a.versionName,
            updatedAt: new Date().toISOString(),
          }
        : a
    );

    const updated = {
      ...currentSticky,
      articles: updatedArticles,
      updatedAt: new Date().toISOString(),
    };

    setCurrentSticky(updated);
    onSave?.(updated);
    setIsEditing(false);
  };

  const handleCreateNewArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersionName.trim()) return;

    const initialTemplate = `# ${newVersionName.trim()} Article\n\n- Model / Version: ${newVersionName.trim()}\n- Author: ${user?.name || 'User'}\n\nDocument your content and findings here...`;

    const created = addArticleToSticky(
      currentUserId,
      currentSticky.id,
      newVersionName.trim(),
      initialTemplate,
      user?.name
    );

    if (created) {
      setCurrentSticky((prev) => ({
        ...prev,
        articles: [...prev.articles, created],
        activeArticleId: created.id,
      }));
      setActiveContent(initialTemplate);
      setActiveVersionTitle(newVersionName.trim());
      setIsEditing(true);
    }

    setNewVersionName('');
    setShowAddArticleModal(false);
    setIsDropdownOpen(false);
  };

  const handleDeleteArticle = (articleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (articles.length <= 1) {
      alert('A sticky must contain at least one article version.');
      return;
    }
    if (confirm(`Delete version "${articles.find((a) => a.id === articleId)?.versionName}"?`)) {
      deleteStickyArticle(currentUserId, currentSticky.id, articleId);
      const remaining = articles.filter((a) => a.id !== articleId);
      setCurrentSticky((prev) => ({
        ...prev,
        articles: remaining,
        activeArticleId: remaining[0].id,
      }));
    }
  };

  const wordCount = activeContent.trim() ? activeContent.trim().split(/\s+/).length : 0;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4">
      <div
        className={`w-full ${
          isMobile ? 'h-full' : 'h-[85vh] max-w-6xl'
        } bg-white dark:bg-gray-850 dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-yellow-500/20`}
      >
        {/* Header Bar */}
        <div className="flex flex-wrap justify-between items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/50 gap-3">
          {/* Author info & Sticky Meta */}
          <div className="flex items-center gap-3">
            <img
              src={currentSticky.author.avatar}
              alt={currentSticky.author.name}
              className="w-10 h-10 rounded-full border-2 border-yellow-400 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 dark:text-gray-100">
                  {currentSticky.author.name}
                </h3>
                <span className="text-xs px-2.5 py-0.5 bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 font-semibold rounded-full uppercase tracking-wider">
                  {currentSticky.color}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3" />
                {new Date(currentSticky.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Center: Interactive Version Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <div className="flex items-center gap-1.5 bg-white dark:bg-gray-800 border-2 border-yellow-500/40 hover:border-yellow-500 rounded-2xl shadow-sm p-1">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-gray-800 dark:text-gray-200"
              >
                <FileText className="w-4 h-4 text-yellow-500" />
                <span className="max-w-[150px] truncate text-yellow-600 dark:text-yellow-400 font-bold">
                  {activeArticle.versionName}
                </span>
                <span className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md font-mono">
                  {articles.length} v
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setShowAddArticleModal(true)}
                title="Add new article version (e.g. GeminiV2, MoeV5)"
                className="p-1.5 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-600 hover:text-white rounded-xl transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 py-2 z-50 max-h-80 overflow-y-auto">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-gray-400">
                    Article Versions ({articles.length})
                  </span>
                  <button
                    onClick={() => setShowAddArticleModal(true)}
                    className="text-xs text-yellow-600 dark:text-yellow-400 font-semibold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> New Version
                  </button>
                </div>

                {articles.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => handleSelectArticle(art.id)}
                    className={`px-3 py-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                      art.id === activeArticle.id
                        ? 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700/60 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-sm font-semibold truncate flex items-center gap-1.5">
                        {art.versionName}
                        {art.id === activeArticle.id && (
                          <span className="w-2 h-2 rounded-full bg-yellow-500 flex-shrink-0" />
                        )}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {art.authorName || 'Author'} • {art.content.length} chars
                      </p>
                    </div>

                    {articles.length > 1 && (
                      <button
                        onClick={(e) => handleDeleteArticle(art.id, e)}
                        className="p-1 text-gray-400 hover:text-red-500 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        title="Delete this article version"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`px-3 py-1.5 rounded-xl font-medium text-sm flex items-center gap-1.5 transition-all ${
                isEditing
                  ? 'bg-yellow-500 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {isEditing ? (
                <>
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </>
              ) : (
                <>
                  <Edit2 className="w-4 h-4" />
                  <span>Edit Article</span>
                </>
              )}
            </button>

            {isEditing && (
              <button
                onClick={handleSaveActiveArticle}
                className="px-3.5 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 shadow-md transition-all transform active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body: Image (Left) + Markdown / Editor (Right) */}
        <div className={`flex-1 flex ${isMobile ? 'flex-col' : 'flex-row'} overflow-hidden`}>
          {/* Image Section */}
          <div
            className={`${
              isMobile ? 'h-48' : 'w-[45%]'
            } p-6 border-r border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 overflow-auto flex flex-col items-center justify-center relative group`}
          >
            {currentSticky.imageUrl ? (
              <div className="relative max-w-full max-h-full rounded-2xl overflow-hidden shadow-xl border border-black/10 dark:border-white/10">
                <img
                  src={currentSticky.imageUrl}
                  alt="Sticky attachment"
                  className="max-h-[60vh] w-auto object-contain cursor-zoom-in rounded-2xl"
                  onClick={() => setIsImageZoomed(true)}
                />
                <button
                  onClick={() => setIsImageZoomed(true)}
                  className="absolute bottom-3 right-3 p-2 bg-black/60 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                  title="Expand image"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-center p-8 text-gray-400 dark:text-gray-500">
                <p className="text-sm">No image attached to this sticky note</p>
              </div>
            )}
          </div>

          {/* Article & Markdown Section */}
          <div
            className={`${
              isMobile ? 'flex-1' : 'w-[55%]'
            } p-6 overflow-y-auto flex flex-col bg-white dark:bg-gray-800`}
          >
            {/* Version Tag / Info Banner */}
            <div className="mb-4 pb-3 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-600 dark:text-yellow-400">
                  Version: {activeArticle.versionName}
                </span>
                {activeArticle.authorName && (
                  <span className="text-xs text-gray-400">• By {activeArticle.authorName}</span>
                )}
              </div>
              <div className="text-xs text-gray-400 font-mono">
                {wordCount} words • {activeContent.length} chars
              </div>
            </div>

            {isEditing ? (
              <div className="flex-1 flex flex-col space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Version Label Name (e.g. GeminiV2, MoeV5)
                  </label>
                  <input
                    type="text"
                    value={activeVersionTitle}
                    onChange={(e) => setActiveVersionTitle(e.target.value)}
                    placeholder="e.g. GeminiV2, MoeV5, Draft 1"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl font-semibold text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-yellow-500"
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Markdown Content
                  </label>
                  <textarea
                    value={activeContent}
                    onChange={(e) => setActiveContent(e.target.value)}
                    rows={12}
                    className="flex-1 w-full p-4 border-2 rounded-2xl font-mono text-sm bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-gray-900 dark:text-gray-100 resize-none leading-relaxed"
                    placeholder="# Article Title&#10;&#10;Write markdown content here..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => {
                      setActiveContent(activeArticle.content);
                      setActiveVersionTitle(activeArticle.versionName);
                      setIsEditing(false);
                    }}
                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveActiveArticle}
                    className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl text-sm font-bold shadow-md flex items-center gap-2 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    Save Version Changes
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsEditing(true)}
                className="flex-1 cursor-text prose prose-sm sm:prose dark:prose-invert max-w-none hover:bg-gray-50/50 dark:hover:bg-gray-900/30 p-4 rounded-2xl transition-colors border border-transparent hover:border-yellow-500/20"
                title="Click to edit this article version"
              >
                <ReactMarkdown>{activeContent}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add New Article Modal */}
      {showAddArticleModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-2xl border border-yellow-500/30 space-y-5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  New Article Version
                </h3>
              </div>
              <button
                onClick={() => setShowAddArticleModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Create a new version for this sticky note (e.g. GeminiV2, MoeV5, Summary).
            </p>

            <form onSubmit={handleCreateNewArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">
                  Version Label Name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newVersionName}
                  onChange={(e) => setNewVersionName(e.target.value)}
                  placeholder="e.g. GeminiV2 or MoeV5"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl font-medium focus:ring-2 focus:ring-yellow-500 text-gray-900 dark:text-gray-100"
                />
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap gap-2 pt-1">
                {['GeminiV2', 'MoeV5', 'DeepDive', 'Summary', 'PromptV1'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setNewVersionName(preset)}
                    className="text-xs px-2.5 py-1 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-700 dark:text-yellow-300 hover:text-white rounded-lg font-medium transition-colors"
                  >
                    +{preset}
                  </button>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowAddArticleModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl text-sm font-bold shadow-md"
                >
                  Create Version
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Lightbox Zoom Modal */}
      {isImageZoomed && currentSticky.imageUrl && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-md z-[70] flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsImageZoomed(false)}
        >
          <img
            src={currentSticky.imageUrl}
            alt="Full size attachment"
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
          />
          <button
            onClick={() => setIsImageZoomed(false)}
            className="absolute top-6 right-6 p-3 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};