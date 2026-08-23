import React, { useState, memo } from 'react';
import { Sticky, StickyArticle } from '../types';
import ReactMarkdown from 'react-markdown';
import { Pin, ArrowUp, ArrowDown, FileText, ChevronDown, Layers } from 'lucide-react';
import { useStickyStore } from '../stores/stickyStore';
import { useUser } from '../contexts/UserContext';

interface StickyNoteProps {
  sticky: Sticky;
  onClick?: () => void;
  onVote?: (direction: 'up' | 'down') => void;
  showVotes?: boolean;
}

const colorClasses = {
  yellow: {
    light: 'bg-amber-50/90 hover:bg-amber-50 border-amber-200/90 shadow-sm',
    dark: 'dark:bg-zinc-900/90 dark:hover:bg-zinc-900 dark:border-amber-500/30',
    badge: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
  },
  pink: {
    light: 'bg-rose-50/90 hover:bg-rose-50 border-rose-200/90 shadow-sm',
    dark: 'dark:bg-zinc-900/90 dark:hover:bg-zinc-900 dark:border-rose-500/30',
    badge: 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300',
  },
  blue: {
    light: 'bg-sky-50/90 hover:bg-sky-50 border-sky-200/90 shadow-sm',
    dark: 'dark:bg-zinc-900/90 dark:hover:bg-zinc-900 dark:border-sky-500/30',
    badge: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300',
  },
  green: {
    light: 'bg-emerald-50/90 hover:bg-emerald-50 border-emerald-200/90 shadow-sm',
    dark: 'dark:bg-zinc-900/90 dark:hover:bg-zinc-900 dark:border-emerald-500/30',
    badge: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  purple: {
    light: 'bg-indigo-50/90 hover:bg-indigo-50 border-indigo-200/90 shadow-sm',
    dark: 'dark:bg-zinc-900/90 dark:hover:bg-zinc-900 dark:border-indigo-500/30',
    badge: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  orange: {
    light: 'bg-orange-50/90 hover:bg-orange-50 border-orange-200/90 shadow-sm',
    dark: 'dark:bg-zinc-900/90 dark:hover:bg-zinc-900 dark:border-orange-500/30',
    badge: 'bg-orange-100 text-orange-900 dark:bg-orange-950/60 dark:text-orange-300',
  },
};

export const StickyNote: React.FC<StickyNoteProps> = memo(({
  sticky,
  onClick,
  onVote,
  showVotes = true,
}) => {
  const { user } = useUser();
  const currentUserId = user?.id || '1';
  const { setActiveStickyArticle } = useStickyStore();

  const [isVersionDropdownOpen, setIsVersionDropdownOpen] = useState(false);

  const color = (sticky.color || 'yellow') as keyof typeof colorClasses;
  const colorClass = colorClasses[color] || colorClasses.yellow;

  // Extract articles with legacy fallback
  const articles: StickyArticle[] =
    sticky.articles && sticky.articles.length > 0
      ? sticky.articles
      : [
          {
            id: 'art-default',
            versionName: 'GeminiV2',
            content: sticky.content || '',
            createdAt: sticky.createdAt,
          },
        ];

  const activeArticle =
    articles.find((a) => a.id === sticky.activeArticleId) || articles[0];

  const handleVote = (e: React.MouseEvent, direction: 'up' | 'down') => {
    e.stopPropagation();
    onVote?.(direction);
  };

  const handleSwitchArticle = (e: React.MouseEvent, articleId: string) => {
    e.stopPropagation();
    setActiveStickyArticle(currentUserId, sticky.id, articleId);
    setIsVersionDropdownOpen(false);
  };

  return (
    <div className="relative group select-none">
      <div
        className={`relative transform transition-all duration-200 hover:-translate-y-1 cursor-pointer h-[340px] rounded-2xl border shadow-sm hover:shadow-md backdrop-blur-md flex flex-col overflow-hidden ${colorClass.light} ${colorClass.dark}`}
        onClick={onClick}
      >
        {/* Card Header: Version Switcher Pill */}
        <div className="px-5 pt-4 pb-2 flex justify-between items-center z-10">
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsVersionDropdownOpen(!isVersionDropdownOpen);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border border-black/5 dark:border-white/10 ${colorClass.badge}`}
              title="Click to switch version (e.g. GeminiV2, MoeV5)"
            >
              <FileText className="w-3.5 h-3.5 opacity-70" />
              <span className="truncate max-w-[110px]">{activeArticle.versionName}</span>
              {articles.length > 1 && (
                <span className="text-[10px] px-1 py-0.2 bg-black/10 dark:bg-white/20 rounded-full font-mono">
                  {articles.length}
                </span>
              )}
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {/* Quick version selection menu on card */}
            {isVersionDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-48 bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-slate-200 dark:border-zinc-700 py-1.5 z-50 text-left">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-400 border-b border-slate-100 dark:border-zinc-700">
                  Select Article Version
                </div>
                {articles.map((art) => (
                  <button
                    key={art.id}
                    onClick={(e) => handleSwitchArticle(e, art.id)}
                    className={`w-full px-3 py-1.5 text-xs text-left font-medium flex items-center justify-between hover:bg-slate-100 dark:hover:bg-zinc-700 ${
                      art.id === activeArticle.id
                        ? 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/40'
                        : 'text-slate-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className="truncate">{art.versionName}</span>
                    {art.id === activeArticle.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
            {new Date(sticky.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>

        {/* Card Body */}
        <div className="px-5 pb-5 flex-1 flex flex-col overflow-hidden">
          {/* Optional Image thumbnail */}
          {sticky.imageUrl && (
            <div className="mb-3 overflow-hidden rounded-xl h-28 flex-shrink-0 bg-black/5 dark:bg-black/20">
              <img
                src={sticky.imageUrl}
                alt="Sticky note thumbnail"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}

          {/* Markdown Content Excerpt */}
          <div className="prose prose-sm dark:prose-invert flex-1 overflow-hidden text-xs line-clamp-6 leading-relaxed opacity-90">
            <ReactMarkdown>{activeArticle.content}</ReactMarkdown>
          </div>

          {/* Card Footer */}
          <div className="mt-3 pt-2.5 flex items-center justify-between border-t border-black/5 dark:border-white/10">
            <div className="flex items-center gap-2">
              <img
                src={sticky.author.avatar}
                alt={sticky.author.name}
                className="w-5 h-5 rounded-full border border-black/10"
              />
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 truncate max-w-[100px]">
                {sticky.author.name}
              </span>
            </div>

            {articles.length > 1 && (
              <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400">
                <Layers className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                <span>{articles.length} versions</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Vote Controls */}
      {showVotes && (
        <div className="absolute -left-3.5 top-1/2 transform -translate-y-1/2 flex flex-col items-center gap-1 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl shadow-xl p-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-30 border border-gray-200/50 dark:border-gray-700/50">
          <button
            onClick={(e) => handleVote(e, 'up')}
            className={`p-1.5 rounded-xl hover:bg-green-500/20 transition-colors ${
              sticky.userVote === 'up' ? 'text-green-500 bg-green-500/10' : 'text-gray-400'
            }`}
            title="Upvote"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
            {sticky.votes}
          </span>
          <button
            onClick={(e) => handleVote(e, 'down')}
            className={`p-1.5 rounded-xl hover:bg-red-500/20 transition-colors ${
              sticky.userVote === 'down' ? 'text-red-500 bg-red-500/10' : 'text-gray-400'
            }`}
            title="Downvote"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
});