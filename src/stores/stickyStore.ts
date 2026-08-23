import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { Sticky, StickyArticle, StickyExportData } from '../types';
import { publicStickies as initialPublicStickies, userStickies as initialUserStickies } from '../data/mockStickies';
import { idbStorage } from '../utils/idbStorage';
import { generateAvatar, generateSampleIllustration } from '../utils/avatar';

const IDB_PUBLIC_STICKIES_KEY = 'public_stickies_data';
const IDB_USER_STICKIES_KEY = 'user_stickies_data';

// Helper to normalize any legacy sticky to include proper articles array and sanitize external URLs
export function normalizeSticky(raw: any, defaultAuthor?: { id: string; name: string; avatar: string }): Sticky {
  const rawAuthor = raw.author || defaultAuthor || { id: '1', name: 'Anonymous' };
  const author = {
    id: rawAuthor.id || '1',
    name: rawAuthor.name || 'Anonymous',
    avatar: rawAuthor.avatar && !rawAuthor.avatar.includes('dicebear')
      ? rawAuthor.avatar
      : generateAvatar(rawAuthor.name || 'Anonymous'),
  };

  let articles: StickyArticle[] = [];

  if (Array.isArray(raw.articles) && raw.articles.length > 0) {
    articles = raw.articles.map((art: any, index: number) => ({
      id: art.id || `art-${Date.now()}-${index}`,
      versionName: art.versionName || (index === 0 ? 'GeminiV2' : `Version ${index + 1}`),
      content: typeof art.content === 'string' ? art.content : '',
      createdAt: art.createdAt || new Date().toISOString(),
      updatedAt: art.updatedAt,
      authorName: art.authorName || author.name,
    }));
  } else if (typeof raw.content === 'string' && raw.content.trim().length > 0) {
    // Migrate legacy sticky with single content string
    articles = [
      {
        id: `art-${Date.now()}-migrated`,
        versionName: 'GeminiV2',
        content: raw.content,
        createdAt: raw.createdAt instanceof Date ? raw.createdAt.toISOString() : (raw.createdAt || new Date().toISOString()),
        authorName: author.name,
      },
    ];
  } else {
    articles = [
      {
        id: `art-${Date.now()}-default`,
        versionName: 'GeminiV2',
        content: '# New Note\n\nStart typing your content here...',
        createdAt: new Date().toISOString(),
        authorName: author.name,
      },
    ];
  }

  const activeArticleId = raw.activeArticleId && articles.some(a => a.id === raw.activeArticleId)
    ? raw.activeArticleId
    : articles[0]?.id;

  let imageUrl = raw.imageUrl || '';
  if (imageUrl.includes('picsum.photos')) {
    imageUrl = generateSampleIllustration(articles[0]?.versionName || 'Sticky');
  }

  return {
    id: raw.id || Math.random().toString(36).substring(2, 11),
    title: raw.title || '',
    imageUrl: imageUrl,
    color: raw.color || 'yellow',
    createdAt: raw.createdAt instanceof Date ? raw.createdAt.toISOString() : (raw.createdAt || new Date().toISOString()),
    updatedAt: raw.updatedAt,
    votes: typeof raw.votes === 'number' ? raw.votes : 0,
    userVote: raw.userVote || null,
    isPublic: Boolean(raw.isPublic),
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    author,
    articles,
    activeArticleId,
  };
}

interface StickyState {
  publicStickies: Sticky[];
  userStickies: Record<string, Sticky[]>;
  isHydrated: boolean;
  isLoading: boolean;
  
  // Actions
  hydrateStore: () => Promise<void>;
  setPublicStickies: (stickies: Sticky[]) => void;
  setUserStickies: (userId: string, stickies: Sticky[]) => void;
  addSticky: (userId: string, sticky: Partial<Sticky> & { imageUrl?: string; color?: any }) => Sticky;
  updateSticky: (userId: string, sticky: Sticky) => void;
  deleteSticky: (userId: string, stickyId: string) => void;
  reorderStickies: (userId: string, startIndex: number, endIndex: number) => void;
  voteSticky: (stickyId: string, direction: 'up' | 'down', userId?: string) => void;
  
  // Multi-Article Actions
  addArticleToSticky: (userId: string, stickyId: string, versionName: string, content: string, authorName?: string) => StickyArticle | null;
  updateStickyArticle: (userId: string, stickyId: string, articleId: string, updates: Partial<StickyArticle>) => void;
  deleteStickyArticle: (userId: string, stickyId: string, articleId: string) => void;
  setActiveStickyArticle: (userId: string, stickyId: string, articleId: string) => void;

  // Bulk Export & Import (Supports MBs of images/articles)
  exportData: (userId?: string) => StickyExportData;
  importData: (
    data: any,
    mode: 'merge' | 'replace',
    currentUserId?: string
  ) => { stickiesAdded: number; articlesAdded: number; totalStickies: number };
}

// Background sync helper to IndexedDB
const persistToIdb = (publicStickies: Sticky[], userStickies: Record<string, Sticky[]>) => {
  idbStorage.set(IDB_PUBLIC_STICKIES_KEY, publicStickies).catch(err =>
    console.error('Failed to persist public stickies to IndexedDB:', err)
  );
  idbStorage.set(IDB_USER_STICKIES_KEY, userStickies).catch(err =>
    console.error('Failed to persist user stickies to IndexedDB:', err)
  );
};

export const useStickyStore = create<StickyState>()(
  immer((set, get) => ({
    publicStickies: initialPublicStickies.map(s => normalizeSticky(s)),
    userStickies: Object.fromEntries(
      Object.entries(initialUserStickies).map(([uid, stickies]) => [
        uid,
        stickies.map(s => normalizeSticky(s)),
      ])
    ),
    isHydrated: false,
    isLoading: true,

    hydrateStore: async () => {
      try {
        const [cachedPublic, cachedUsers] = await Promise.all([
          idbStorage.get<Sticky[]>(IDB_PUBLIC_STICKIES_KEY),
          idbStorage.get<Record<string, Sticky[]>>(IDB_USER_STICKIES_KEY),
        ]);

        let publicList: Sticky[];
        let userMap: Record<string, Sticky[]>;

        if (cachedPublic && cachedPublic.length > 0) {
          publicList = cachedPublic.map(s => normalizeSticky(s));
        } else {
          publicList = initialPublicStickies.map(s => normalizeSticky(s));
          await idbStorage.set(IDB_PUBLIC_STICKIES_KEY, publicList);
        }

        if (cachedUsers && Object.keys(cachedUsers).length > 0) {
          userMap = Object.fromEntries(
            Object.entries(cachedUsers).map(([uid, stickies]) => [
              uid,
              stickies.map(s => normalizeSticky(s)),
            ])
          );
        } else {
          userMap = Object.fromEntries(
            Object.entries(initialUserStickies).map(([uid, stickies]) => [
              uid,
              stickies.map(s => normalizeSticky(s)),
            ])
          );
          await idbStorage.set(IDB_USER_STICKIES_KEY, userMap);
        }

        set((state) => {
          state.publicStickies = publicList;
          state.userStickies = userMap;
          state.isHydrated = true;
          state.isLoading = false;
        });
      } catch (err) {
        console.error('Hydration error from IndexedDB:', err);
        set((state) => {
          state.isHydrated = true;
          state.isLoading = false;
        });
      }
    },

    setPublicStickies: (stickies) =>
      set((state) => {
        state.publicStickies = stickies.map(s => normalizeSticky(s));
        persistToIdb(state.publicStickies, state.userStickies);
      }),

    setUserStickies: (userId, stickies) =>
      set((state) => {
        state.userStickies[userId] = stickies.map(s => normalizeSticky(s));
        persistToIdb(state.publicStickies, state.userStickies);
      }),

    addSticky: (userId, stickyData) => {
      const newSticky = normalizeSticky({
        ...stickyData,
        createdAt: new Date().toISOString(),
      });

      set((state) => {
        if (!state.userStickies[userId]) {
          state.userStickies[userId] = [];
        }
        state.userStickies[userId].unshift(newSticky);

        // Also add to public list if marked public
        if (newSticky.isPublic) {
          state.publicStickies.unshift(newSticky);
        }

        persistToIdb(state.publicStickies, state.userStickies);
      });

      return newSticky;
    },

    updateSticky: (userId, updatedSticky) =>
      set((state) => {
        const normalized = normalizeSticky(updatedSticky);
        
        // Update user stickies
        if (state.userStickies[userId]) {
          const index = state.userStickies[userId].findIndex((s) => s.id === normalized.id);
          if (index !== -1) {
            state.userStickies[userId][index] = normalized;
          }
        }

        // Update public stickies if present
        const pubIndex = state.publicStickies.findIndex((s) => s.id === normalized.id);
        if (pubIndex !== -1) {
          state.publicStickies[pubIndex] = normalized;
        }

        persistToIdb(state.publicStickies, state.userStickies);
      }),

    deleteSticky: (userId, stickyId) =>
      set((state) => {
        if (state.userStickies[userId]) {
          state.userStickies[userId] = state.userStickies[userId].filter(
            (s) => s.id !== stickyId
          );
        }
        state.publicStickies = state.publicStickies.filter((s) => s.id !== stickyId);
        persistToIdb(state.publicStickies, state.userStickies);
      }),

    reorderStickies: (userId, startIndex, endIndex) =>
      set((state) => {
        if (!state.userStickies[userId]) return;
        const stickies = state.userStickies[userId];
        const [removed] = stickies.splice(startIndex, 1);
        stickies.splice(endIndex, 0, removed);
        persistToIdb(state.publicStickies, state.userStickies);
      }),

    voteSticky: (stickyId, direction, userId) =>
      set((state) => {
        const updateVote = (sticky: Sticky) => {
          if (sticky.userVote === direction) {
            sticky.votes += direction === 'up' ? -1 : 1;
            sticky.userVote = null;
          } else if (sticky.userVote === null) {
            sticky.votes += direction === 'up' ? 1 : -1;
            sticky.userVote = direction;
          } else {
            sticky.votes += direction === 'up' ? 2 : -2;
            sticky.userVote = direction;
          }
        };

        const pubSticky = state.publicStickies.find((s) => s.id === stickyId);
        if (pubSticky) updateVote(pubSticky);

        // Sync across user boards
        Object.values(state.userStickies).forEach((board) => {
          const userSticky = board.find((s) => s.id === stickyId);
          if (userSticky) updateVote(userSticky);
        });

        persistToIdb(state.publicStickies, state.userStickies);
      }),

    // Multi-Article Operations
    addArticleToSticky: (userId, stickyId, versionName, content, authorName) => {
      let createdArticle: StickyArticle | null = null;

      set((state) => {
        const findAndAdd = (sticky: Sticky) => {
          const newArt: StickyArticle = {
            id: `art-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            versionName: versionName.trim() || `Version ${sticky.articles.length + 1}`,
            content: content || '',
            createdAt: new Date().toISOString(),
            authorName: authorName || sticky.author.name,
          };
          sticky.articles.push(newArt);
          sticky.activeArticleId = newArt.id;
          sticky.updatedAt = new Date().toISOString();
          createdArticle = newArt;
        };

        const userBoard = state.userStickies[userId];
        if (userBoard) {
          const target = userBoard.find((s) => s.id === stickyId);
          if (target) findAndAdd(target);
        }

        const pubTarget = state.publicStickies.find((s) => s.id === stickyId);
        if (pubTarget) findAndAdd(pubTarget);

        persistToIdb(state.publicStickies, state.userStickies);
      });

      return createdArticle;
    },

    updateStickyArticle: (userId, stickyId, articleId, updates) =>
      set((state) => {
        const findAndUpdate = (sticky: Sticky) => {
          const art = sticky.articles.find((a) => a.id === articleId);
          if (art) {
            Object.assign(art, updates, { updatedAt: new Date().toISOString() });
            sticky.updatedAt = new Date().toISOString();
          }
        };

        if (state.userStickies[userId]) {
          const target = state.userStickies[userId].find((s) => s.id === stickyId);
          if (target) findAndUpdate(target);
        }

        const pubTarget = state.publicStickies.find((s) => s.id === stickyId);
        if (pubTarget) findAndUpdate(pubTarget);

        persistToIdb(state.publicStickies, state.userStickies);
      }),

    deleteStickyArticle: (userId, stickyId, articleId) =>
      set((state) => {
        const findAndDelete = (sticky: Sticky) => {
          if (sticky.articles.length <= 1) return; // Keep at least 1 article
          sticky.articles = sticky.articles.filter((a) => a.id !== articleId);
          if (sticky.activeArticleId === articleId) {
            sticky.activeArticleId = sticky.articles[0]?.id;
          }
          sticky.updatedAt = new Date().toISOString();
        };

        if (state.userStickies[userId]) {
          const target = state.userStickies[userId].find((s) => s.id === stickyId);
          if (target) findAndDelete(target);
        }

        const pubTarget = state.publicStickies.find((s) => s.id === stickyId);
        if (pubTarget) findAndDelete(pubTarget);

        persistToIdb(state.publicStickies, state.userStickies);
      }),

    setActiveStickyArticle: (userId, stickyId, articleId) =>
      set((state) => {
        const findAndSetActive = (sticky: Sticky) => {
          if (sticky.articles.some((a) => a.id === articleId)) {
            sticky.activeArticleId = articleId;
          }
        };

        if (state.userStickies[userId]) {
          const target = state.userStickies[userId].find((s) => s.id === stickyId);
          if (target) findAndSetActive(target);
        }

        const pubTarget = state.publicStickies.find((s) => s.id === stickyId);
        if (pubTarget) findAndSetActive(pubTarget);

        persistToIdb(state.publicStickies, state.userStickies);
      }),

    // High-Capacity Data Export
    exportData: (userId) => {
      const state = get();
      let exportStickiesList: Sticky[] = [];

      if (userId && state.userStickies[userId]) {
        exportStickiesList = state.userStickies[userId];
      } else {
        // Collect all distinct stickies across public and all users
        const map = new Map<string, Sticky>();
        state.publicStickies.forEach((s) => map.set(s.id, s));
        Object.values(state.userStickies).forEach((board) => {
          board.forEach((s) => map.set(s.id, s));
        });
        exportStickiesList = Array.from(map.values());
      }

      const totalArticles = exportStickiesList.reduce(
        (sum, s) => sum + (s.articles ? s.articles.length : 0),
        0
      );

      const exportPayload: StickyExportData = {
        version: '2.0.0',
        appName: 'Sticky Uploader',
        exportedAt: new Date().toISOString(),
        stickiesCount: exportStickiesList.length,
        articlesCount: totalArticles,
        stickies: exportStickiesList,
      };

      return exportPayload;
    },

    // High-Capacity Data Import
    importData: (rawData, mode, currentUserId = '1') => {
      let rawStickies: any[] = [];

      if (rawData && typeof rawData === 'object') {
        if (Array.isArray(rawData.stickies)) {
          rawStickies = rawData.stickies;
        } else if (Array.isArray(rawData)) {
          rawStickies = rawData;
        }
      }

      if (!Array.isArray(rawStickies) || rawStickies.length === 0) {
        throw new Error('Invalid backup file: No sticky items found in payload.');
      }

      const normalizedList = rawStickies.map((s) => normalizeSticky(s));
      let stickiesAdded = 0;
      let articlesAdded = 0;

      normalizedList.forEach((s) => {
        stickiesAdded++;
        articlesAdded += s.articles.length;
      });

      set((state) => {
        if (mode === 'replace') {
          state.userStickies[currentUserId] = normalizedList;
          // Also refresh public stickies with those marked public
          const importedPublic = normalizedList.filter((s) => s.isPublic);
          if (importedPublic.length > 0) {
            state.publicStickies = importedPublic;
          }
        } else {
          // Merge mode: append non-duplicates or update existing
          const currentBoard = state.userStickies[currentUserId] || [];
          const existingMap = new Map(currentBoard.map((s) => [s.id, s]));

          normalizedList.forEach((importedSticky) => {
            if (existingMap.has(importedSticky.id)) {
              // Merge articles into existing sticky
              const existing = existingMap.get(importedSticky.id)!;
              const articleMap = new Map(existing.articles.map((a) => [a.id, a]));
              importedSticky.articles.forEach((art) => {
                if (!articleMap.has(art.id)) {
                  existing.articles.push(art);
                }
              });
              existing.imageUrl = importedSticky.imageUrl || existing.imageUrl;
              existing.color = importedSticky.color || existing.color;
            } else {
              currentBoard.unshift(importedSticky);
              existingMap.set(importedSticky.id, importedSticky);
            }
          });

          state.userStickies[currentUserId] = currentBoard;
        }

        persistToIdb(state.publicStickies, state.userStickies);
      });

      const currentBoard = get().userStickies[currentUserId] || [];
      return {
        stickiesAdded,
        articlesAdded,
        totalStickies: currentBoard.length,
      };
    },
  }))
);