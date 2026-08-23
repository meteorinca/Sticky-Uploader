import React, { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import { UploadSticky } from './UploadSticky';
import { StickyNote } from './StickyNote';
import { NewStickyPage } from './NewStickyPage';
import { StickyViewer } from './StickyViewer';
import { StickyListView } from './StickyListView';
import { ExportImportModal } from './ExportImportModal';
import { Sticky, StickyColor } from '../types';
import { useUser } from '../contexts/UserContext';
import { useStickyStore } from '../stores/stickyStore';
import { DashboardLayout } from './layouts/DashboardLayout';
import {
  Download,
  Upload,
  Search,
  LayoutGrid,
  List,
  Sparkles,
  Filter,
  Plus,
} from 'lucide-react';
import { generateAvatar } from '../utils/avatar';

export const Dashboard: React.FC = () => {
  const { user } = useUser();
  const currentUserId = user?.id || '1';

  const {
    userStickies,
    hydrateStore,
    isHydrated,
    addSticky,
    updateSticky,
    deleteSticky,
    reorderStickies,
    voteSticky,
  } = useStickyStore();

  const [showNewSticky, setShowNewSticky] = useState(false);
  const [selectedSticky, setSelectedSticky] = useState<Sticky | null>(null);
  const [showExportImport, setShowExportImport] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 640);
  const [viewMode, setViewMode] = useState<'canvas' | 'list'>('canvas');

  // Search and Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>('all');

  const canvasScroll = useRef(0);
  const listScroll = useRef(0);

  // Hydrate store from IndexedDB on startup
  useEffect(() => {
    hydrateStore();
  }, [hydrateStore]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const stickies = userStickies[currentUserId] || [];

  // Filter stickies based on search query and color
  const filteredStickies = stickies.filter((s) => {
    const matchesColor = selectedColor === 'all' || s.color === selectedColor;
    if (!matchesColor) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();

    // Check version names and article contents
    const hasMatchingArticle = s.articles?.some(
      (a) =>
        a.versionName.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.authorName?.toLowerCase().includes(q)
    );

    const matchesAuthor = s.author.name.toLowerCase().includes(q);
    const matchesTags = s.tags?.some((t) => t.toLowerCase().includes(q));

    return hasMatchingArticle || matchesAuthor || matchesTags;
  });

  const handleStickyClick = (sticky: Sticky) => {
    setSelectedSticky(sticky);
  };

  const handleNewSticky = (stickyData: any) => {
    const created = addSticky(currentUserId, {
      ...stickyData,
      author: {
        id: user?.id || '1',
        name: user?.name || 'Anonymous',
        avatar: user?.avatar || generateAvatar(user?.name || 'Anonymous'),
      },
    });
    setShowNewSticky(false);
  };

  const handleUpdateSticky = (updatedSticky: Sticky) => {
    updateSticky(currentUserId, updatedSticky);
    setSelectedSticky(null);
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || isMobile) return;
    if (result.source.index === result.destination.index) return;
    reorderStickies(currentUserId, result.source.index, result.destination.index);
  };

  const toggleView = () => {
    if (viewMode === 'canvas') {
      canvasScroll.current = window.scrollY;
      setViewMode('list');
      requestAnimationFrame(() => window.scrollTo(0, listScroll.current));
    } else {
      listScroll.current = window.scrollY;
      setViewMode('canvas');
      requestAnimationFrame(() => window.scrollTo(0, canvasScroll.current));
    }
  };

  const colorFilters = [
    { id: 'all', label: 'All Colors', dotClass: 'bg-gray-400' },
    { id: 'yellow', label: 'Yellow', dotClass: 'bg-yellow-400' },
    { id: 'pink', label: 'Pink', dotClass: 'bg-pink-400' },
    { id: 'blue', label: 'Blue', dotClass: 'bg-blue-400' },
    { id: 'green', label: 'Green', dotClass: 'bg-green-400' },
    { id: 'purple', label: 'Purple', dotClass: 'bg-purple-400' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Action & Filter Toolbar */}
        <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md rounded-2xl p-4 shadow-sm border border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, articles, tags..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-zinc-800 border border-transparent focus:border-indigo-500 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 transition-all outline-none"
            />
          </div>

          {/* Color filter chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {colorFilters.map((cf) => (
              <button
                key={cf.id}
                onClick={() => setSelectedColor(cf.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  selectedColor === cf.id
                    ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200/80 dark:hover:bg-zinc-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${cf.dotClass}`} />
                <span>{cf.label}</span>
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Export / Import Button */}
            <button
              onClick={() => setShowExportImport(true)}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all"
              title="Export & Import Backup"
            >
              <Download className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            {/* View Mode Toggle */}
            <button
              onClick={toggleView}
              className="p-2 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 rounded-xl text-slate-600 dark:text-zinc-300 transition-colors"
              title={`Switch to ${viewMode === 'canvas' ? 'List' : 'Canvas'} view`}
            >
              {viewMode === 'canvas' ? (
                <List className="w-4 h-4" />
              ) : (
                <LayoutGrid className="w-4 h-4" />
              )}
            </button>

            {/* Add Sticky CTA */}
            <button
              onClick={() => setShowNewSticky(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm flex items-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>New Sticky</span>
            </button>
          </div>
        </div>

        {/* Main Sticky Board View */}
        <div className={viewMode === 'canvas' ? '' : 'hidden'}>
          {isMobile ? (
            <div className="grid grid-cols-1 gap-6">
              <div onClick={() => setShowNewSticky(true)}>
                <UploadSticky />
              </div>
              {filteredStickies.map((sticky) => (
                <div key={sticky.id} className="w-full">
                  <StickyNote
                    sticky={sticky}
                    onClick={() => handleStickyClick(sticky)}
                    showVotes={false}
                  />
                </div>
              ))}
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="sticky-board" direction="horizontal">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                  >
                    {/* Add Sticky Card Placeholder */}
                    <div onClick={() => setShowNewSticky(true)}>
                      <UploadSticky />
                    </div>

                    {filteredStickies.map((sticky, index) => (
                      <Draggable key={sticky.id} draggableId={sticky.id} index={index}>
                        {(dragProvided, snapshot) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            {...dragProvided.dragHandleProps}
                            className={`transition-transform duration-200 ${
                              snapshot.isDragging ? 'scale-105 rotate-2 z-50 shadow-2xl' : ''
                            }`}
                          >
                            <StickyNote
                              sticky={sticky}
                              onClick={() => handleStickyClick(sticky)}
                              showVotes={false}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>

        {/* List / Thumbnail View */}
        <div className={viewMode === 'list' ? '' : 'hidden'}>
          <div className="space-y-4">
            <StickyListView
              stickies={filteredStickies}
              onStickyClick={handleStickyClick}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      {showNewSticky && (
        <NewStickyPage
          onClose={() => setShowNewSticky(false)}
          onSave={handleNewSticky}
        />
      )}

      {selectedSticky && (
        <StickyViewer
          sticky={selectedSticky}
          onClose={() => setSelectedSticky(null)}
          onSave={handleUpdateSticky}
        />
      )}

      {showExportImport && (
        <ExportImportModal onClose={() => setShowExportImport(false)} />
      )}
    </DashboardLayout>
  );
};