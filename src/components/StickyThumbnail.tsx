import React from 'react';
import { Sticky } from '../types';
import { FileText } from 'lucide-react';

interface StickyThumbnailProps {
  sticky: Sticky;
  onClick?: () => void;
}

export const StickyThumbnail: React.FC<StickyThumbnailProps> = ({ sticky, onClick }) => {
  const activeArticle =
    sticky.articles?.find((a) => a.id === sticky.activeArticleId) ||
    sticky.articles?.[0] || {
      versionName: 'GeminiV2',
      content: sticky.content || '',
    };

  return (
    <button
      onClick={onClick}
      className="group relative w-full h-32 bg-white/70 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 rounded-2xl overflow-hidden flex flex-col p-3 border border-gray-200 dark:border-gray-700 hover:border-yellow-500 shadow-sm hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-yellow-500 text-left"
      aria-label={`Open sticky: ${activeArticle.versionName}`}
    >
      <div className="flex justify-between items-center w-full mb-1.5">
        <span className="text-[10px] font-bold px-2 py-0.5 bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 rounded-full truncate max-w-[80px]">
          {activeArticle.versionName}
        </span>
        <span className="text-[10px] text-gray-400">
          {new Date(sticky.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
      </div>

      {sticky.imageUrl ? (
        <div className="w-full flex-1 overflow-hidden rounded-lg bg-black/5">
          <img
            src={sticky.imageUrl}
            alt="Sticky preview"
            loading="lazy"
            className="object-cover w-full h-full group-hover:scale-105 transition-transform"
          />
        </div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-3 leading-snug">
            {activeArticle.content}
          </p>
        </div>
      )}
    </button>
  );
};
