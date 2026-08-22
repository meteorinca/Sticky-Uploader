import React, { useState, useRef } from 'react';
import { Image as ImageIcon, X, Save, Upload, Sparkles, Plus, Trash2 } from 'lucide-react';
import { StickyColor, StickyArticle } from '../types';
import { useUser } from '../contexts/UserContext';

interface NewStickyPageProps {
  onClose: () => void;
  onSave: (stickyData: {
    color: StickyColor;
    imageUrl?: string;
    articles: StickyArticle[];
    isPublic?: boolean;
    tags?: string[];
  }) => void;
}

export const NewStickyPage: React.FC<NewStickyPageProps> = ({ onClose, onSave }) => {
  const { user } = useUser();
  const [color, setColor] = useState<StickyColor>('yellow');
  const [imageUrl, setImageUrl] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [tagsInput, setTagsInput] = useState('');

  // Multi-article state
  const [versionName, setVersionName] = useState('GeminiV2');
  const [content, setContent] = useState(
    '# Quick Summary\n\n- Key Point 1\n- Key Point 2\n\nAdd your detailed insights here...'
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageFileUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const initialArticle: StickyArticle = {
      id: `art-${Date.now()}-primary`,
      versionName: versionName.trim() || 'GeminiV2',
      content: content.trim(),
      createdAt: new Date().toISOString(),
      authorName: user?.name || 'Author',
    };

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      color,
      imageUrl: imageUrl.trim() || undefined,
      articles: [initialArticle],
      isPublic,
      tags,
    });
  };

  const colors: { value: StickyColor; label: string; bgClass: string }[] = [
    { value: 'yellow', label: 'Yellow', bgClass: 'bg-yellow-400' },
    { value: 'pink', label: 'Pink', bgClass: 'bg-pink-400' },
    { value: 'blue', label: 'Blue', bgClass: 'bg-blue-400' },
    { value: 'green', label: 'Green', bgClass: 'bg-green-400' },
    { value: 'purple', label: 'Purple', bgClass: 'bg-purple-400' },
    { value: 'orange', label: 'Orange', bgClass: 'bg-orange-400' },
  ];

  const colorThemes = {
    yellow: 'bg-yellow-50/90 dark:bg-gray-850 dark:bg-gray-800 border-yellow-400/50',
    pink: 'bg-pink-50/90 dark:bg-gray-850 dark:bg-gray-800 border-pink-400/50',
    blue: 'bg-blue-50/90 dark:bg-gray-850 dark:bg-gray-800 border-blue-400/50',
    green: 'bg-green-50/90 dark:bg-gray-850 dark:bg-gray-800 border-green-400/50',
    purple: 'bg-purple-50/90 dark:bg-gray-850 dark:bg-gray-800 border-purple-400/50',
    orange: 'bg-orange-50/90 dark:bg-gray-850 dark:bg-gray-800 border-orange-400/50',
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div
        className={`w-full max-w-3xl ${colorThemes[color]} rounded-3xl shadow-2xl border-2 p-6 sm:p-8 max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Create New Sticky</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload & Drag-Drop */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
              Attached Image (Optional • Supports MBs)
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) {
                    handleImageFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className="w-full sm:w-1/2 p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-yellow-500 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer bg-white/60 dark:bg-gray-700/60 transition-colors"
              >
                <Upload className="w-6 h-6 text-yellow-500 mb-1" />
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                  Upload / Drop local image file
                </p>
                <p className="text-[10px] text-gray-400">PNG, JPG, WebP, GIF</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleImageFileUpload(e.target.files[0]);
                  }}
                />
              </div>

              <div className="w-full sm:w-1/2 space-y-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste external image URL"
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-yellow-500 bg-white/80 dark:bg-gray-700/80 text-sm dark:text-white"
                />
                {imageUrl && (
                  <div className="flex items-center justify-between text-xs text-green-600 dark:text-green-400">
                    <span>Image preview ready</span>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-red-500 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
              Sticky Note Color
            </label>
            <div className="flex gap-3">
              {colors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-9 h-9 rounded-full ${c.bgClass} shadow-md transition-transform ${
                    color === c.value
                      ? 'scale-125 ring-4 ring-yellow-500/50 dark:ring-yellow-400/50'
                      : 'hover:scale-110 opacity-80'
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Article Version Header */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
                Primary Article Version Name
              </label>
              <div className="flex gap-1.5">
                {['GeminiV2', 'MoeV5', 'DeepDive', 'PromptV1'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setVersionName(preset)}
                    className="text-[11px] px-2 py-0.5 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-700 dark:text-yellow-300 hover:text-white rounded-md font-semibold transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              required
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              placeholder="e.g. GeminiV2 or MoeV5"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl font-semibold focus:ring-2 focus:ring-yellow-500 bg-white/80 dark:bg-gray-700/80 dark:text-white text-sm"
            />
          </div>

          {/* Article Markdown Content */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
              Article Content (Markdown Supported)
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={7}
              required
              className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-yellow-500 bg-white/80 dark:bg-gray-700/80 font-mono text-sm dark:text-white resize-none leading-relaxed"
              placeholder="# Article Heading&#10;&#10;Write note content here..."
            />
          </div>

          {/* Settings: Public & Tags */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2 border-t border-black/5 dark:border-white/10">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="w-4 h-4 text-yellow-500 rounded border-gray-300 focus:ring-yellow-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Share on Community Home Page
              </span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-xl font-bold shadow-lg shadow-yellow-500/20 flex items-center gap-2 transition-all transform active:scale-95"
              >
                <Save className="w-4 h-4" />
                Create Sticky
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};