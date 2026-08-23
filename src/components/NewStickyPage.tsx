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
    yellow: 'bg-amber-50/95 dark:bg-zinc-900 border-amber-200 dark:border-amber-500/30',
    pink: 'bg-rose-50/95 dark:bg-zinc-900 border-rose-200 dark:border-rose-500/30',
    blue: 'bg-sky-50/95 dark:bg-zinc-900 border-sky-200 dark:border-sky-500/30',
    green: 'bg-emerald-50/95 dark:bg-zinc-900 border-emerald-200 dark:border-emerald-500/30',
    purple: 'bg-indigo-50/95 dark:bg-zinc-900 border-indigo-200 dark:border-indigo-500/30',
    orange: 'bg-orange-50/95 dark:bg-zinc-900 border-orange-200 dark:border-orange-500/30',
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div
        className={`w-full max-w-3xl ${colorThemes[color]} rounded-3xl shadow-2xl border p-6 sm:p-8 max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">Create New Sticky</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-slate-600 dark:text-zinc-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload & Drag-Drop */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
              Attached Image (Optional)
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
                className="w-full sm:w-1/2 p-4 border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer bg-white/70 dark:bg-zinc-800/70 transition-colors"
              >
                <Upload className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mb-1" />
                <p className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
                  Upload / Drop local image file
                </p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500">PNG, JPG, WebP, GIF</p>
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
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white/90 dark:bg-zinc-800 text-sm dark:text-white outline-none"
                />
                {imageUrl && (
                  <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
                    <span>Image preview ready</span>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-rose-500 hover:underline"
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
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
              Sticky Note Tone
            </label>
            <div className="flex gap-3">
              {colors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-8 h-8 rounded-full ${c.bgClass} shadow-sm transition-transform ${
                    color === c.value
                      ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-zinc-900'
                      : 'hover:scale-110 opacity-70 hover:opacity-100'
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Article Version Header */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                Primary Version Name
              </label>
              <div className="flex gap-1.5">
                {['GeminiV2', 'MoeV5', 'DeepDive', 'PromptV1'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setVersionName(preset)}
                    className="text-[11px] px-2 py-0.5 bg-slate-100 hover:bg-indigo-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md font-medium transition-colors"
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
              className="w-full px-4 py-2 border border-slate-300 dark:border-zinc-700 rounded-xl font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white/90 dark:bg-zinc-800 dark:text-white text-sm outline-none"
            />
          </div>

          {/* Article Markdown Content */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
              Note Content (Markdown Supported)
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={7}
              required
              className="w-full p-4 border border-slate-300 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white/90 dark:bg-zinc-800 font-mono text-sm dark:text-white resize-none leading-relaxed outline-none"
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
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">
                Share on Community Home Page
              </span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-slate-700 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm flex items-center gap-2 transition-all transform active:scale-95"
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