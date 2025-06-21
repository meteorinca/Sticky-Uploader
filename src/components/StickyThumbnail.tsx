import React from 'react';
import { Sticky } from '../types';

interface StickyThumbnailProps {
  sticky: Sticky;
  onClick?: () => void;
}

export const StickyThumbnail: React.FC<StickyThumbnailProps> = ({ sticky, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-24 h-24 sm:w-[100px] sm:h-[100px] bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-yellow-500"
      aria-label="Open sticky"
    >
      {sticky.imageUrl ? (
        <img src={sticky.imageUrl} alt="Sticky thumbnail" className="object-cover w-full h-full" />
      ) : (
        <span className="text-xs text-gray-700 dark:text-gray-300 p-1 line-clamp-3">
          {sticky.content}
        </span>
      )}
    </button>
  );
};
