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
    light: 'bg-yellow-100/90 hover:bg-yellow-100 border-yellow-300',
    dark: 'dark:bg-gray-800/95 dark:hover:bg-gray-800 dark:border-yellow-400/80',
    badge: 'bg-yellow-500/20 text-yellow-800 dark:text-yellow-300',
  },
  pink: {
    light: 'bg-pink-100/90 hover:bg-pink-100 border-pink-300',
    dark: 'dark:bg-gray-800/95 dark:hover:bg-gray-800 dark:border-pink-400/80',
    badge: 'bg-pink-500/20 text-pink-800 dark:text-pink-300',
  },
  blue: {
    light: 'bg-blue-100/90 hover:bg-blue-100 border-blue-300',
    dark: 'dark:bg-gray-800/95 dark:hover:bg-gray-800 dark:border-blue-400/80',
    badge: 'bg-blue-500/20 text-blue-800 dark:text-blue-300',
  },
  green: {
    light: 'bg-green-100/90 hover:bg-green-100 border-green-300',
    dark: 'dark:bg-gray-800/95 dark:hover:bg-gray-800 dark:border-green-400/80',
    badge: 'bg-green-500/20 text-green-800 dark:text-green-300',
  },
  purple: {
    light: 'bg-purple-100/90 hover:bg-purple-100 border-purple-300',
    dark: 'dark:bg-gray-800/95 dark:hover:bg-gray-800 dark:border-purple-400/80',
    badge: 'bg-purple-500/20 text-purple-800 dark:text-purple-300',
  },
  orange: {
    light: 'bg-orange-100/90 hover:bg-orange-100 border-orange-300',
    dark: 'dark:bg-gray-800/95 dark:hover:bg-gray-800 dark:border-orange-400/80',
    badge: 'bg-orange-500/20 text-orange-800 dark:text-orange-300',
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
        className={`relative transform transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 cursor-pointer h-[340px] rounded-3xl border-2 shadow-lg backdrop-blur-md flex flex-col overflow-hidden ${colorClass.light} ${colorClass.dark}`}
        onClick={onClick}
      >
        {/* Pin Header icon */}
        <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 z-20 pointer-events-none">
          <div className="p-1 rounded-full bg-white dark:bg-gray-900 shadow-md">
            <Pin className="w-5 h-5 text-red-500" />
          </div>
        </div>

        {/* Card Header: Version Switcher Pill */}
        <div className="px-5 pt-5 pb-2 flex justify-between items-center z-10">
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsVersionDropdownOpen(!isVersionDropdownOpen);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all shadow-sm ${colorClass.badge} hover:brightness-110`}
              title="Click to switch version (e.g. GeminiV2, MoeV5)"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="truncate max-w-[110px]">{activeArticle.versionName}</span>
              {articles.length > 1 && (
                <span className="text-[10px] px-1 py-0.2 bg-black/10 dark:bg-white/20 rounded-full font-mono">
                  {articles.length}
                </span>
              )}
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {/* Quick version selection menu on card */}
            {isVersionDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-48 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 py-1.5 z-50 text-left">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100 dark:border-gray-700">
                  Select Article Version
                </div>
                {articles.map((art) => (
                  <button
                    key={art.id}
                    onClick={(e) => handleSwitchArticle(e, art.id)}
                    className={`w-full px-3 py-1.5 text-xs text-left font-medium flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      art.id === activeArticle.id
                        ? 'text-yellow-600 dark:text-yellow-400 font-bold bg-yellow-500/10'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="truncate">{art.versionName}</span>
                    {art.id === activeArticle.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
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
              <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                <Layers className="w-3.5 h-3.5 text-yellow-500" />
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