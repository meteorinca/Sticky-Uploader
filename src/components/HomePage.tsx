import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { StickyNote } from './StickyNote';
import { StickyViewer } from './StickyViewer';
import { ExportImportModal } from './ExportImportModal';
import { Sticky } from '../types';
import { TrendingUp, Star, Clock, Download } from 'lucide-react';
import { useStickyStore } from '../stores/stickyStore';

type FilterType = 'trending' | 'top' | 'recent';

export const HomePage: React.FC = () => {
  const { publicStickies, voteSticky, hydrateStore, isHydrated } = useStickyStore();
  const [selectedSticky, setSelectedSticky] = useState<Sticky | null>(null);
  const [showExportImport, setShowExportImport] = useState(false);
  const [filter, setFilter] = useState<FilterType>('trending');

  useEffect(() => {
    hydrateStore();
  }, [hydrateStore]);

  const filters: { type: FilterType; label: string; icon: React.FC<any> }[] = [
    { type: 'trending', label: 'Trending', icon: TrendingUp },
    { type: 'top', label: 'Top Rated', icon: Star },
    { type: 'recent', label: 'Recent', icon: Clock },
  ];

  const handleVote = (stickyId: string, direction: 'up' | 'down') => {
    voteSticky(stickyId, direction);
  };

  const sortStickies = (stickies: Sticky[]): Sticky[] => {
    const list = [...stickies];
    switch (filter) {
      case 'top':
        return list.sort((a, b) => b.votes - a.votes);
      case 'recent':
        return list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case 'trending':
      default:
        return list.sort((a, b) => {
          const timeWeight = 0.3;
          const voteWeight = 0.7;
          const timeA = new Date(a.createdAt).getTime();
          const timeB = new Date(b.createdAt).getTime();
          const scoreA = a.votes * voteWeight + (timeA / 1000000000) * timeWeight;
          const scoreB = b.votes * voteWeight + (timeB / 1000000000) * timeWeight;
          return scoreB - scoreA;
        });
    }
  };

  const sortedStickies = sortStickies(publicStickies);

  return (
    <div className="min-h-screen">
      <Header onLogout={() => {}} onOpenExportImport={() => setShowExportImport(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Header Hero */}
        <div className="mb-8 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-3xl font-extrabold bg-gradient-to-r from-yellow-500 to-pink-500 bg-clip-text text-transparent">
              Community Sticky Board
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Explore shared stickies, versioned GeminiV2 & MoeV5 articles, and visual tips
            </p>
          </div>

          {/* Export / Import Button */}
          <button
            onClick={() => setShowExportImport(true)}
            className="px-4 py-2 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 border border-yellow-500/40 text-yellow-800 dark:text-yellow-300 font-semibold rounded-2xl text-sm flex items-center gap-2 shadow-sm transition-all"
          >
            <Download className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            <span>Export / Backup Data</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          {filters.map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all shadow-sm ${
                filter === type
                  ? 'bg-yellow-500 text-white shadow-yellow-500/30'
                  : 'bg-white/80 dark:bg-gray-800/80 hover:bg-white text-gray-700 dark:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Stickies Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {sortedStickies.map((sticky) => (
            <div key={sticky.id}>
              <StickyNote
                sticky={sticky}
                onClick={() => setSelectedSticky(sticky)}
                onVote={(direction) => handleVote(sticky.id, direction)}
                showVotes
              />
            </div>
          ))}
        </div>
      </main>

      {/* Sticky Viewer Modal */}
      {selectedSticky && (
        <StickyViewer
          sticky={selectedSticky}
          onClose={() => setSelectedSticky(null)}
        />
      )}

      {/* Export / Import Modal */}
      {showExportImport && (
        <ExportImportModal onClose={() => setShowExportImport(false)} />
      )}
    </div>
  );
};