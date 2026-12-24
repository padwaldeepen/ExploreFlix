import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MediaBoard, SavedMediaSnapshot, UserEntryMeta } from '../types/library';
import { MediaItem } from '../types/media';

const DEFAULT_BOARDS: MediaBoard[] = [
  {
    id: 'watchlist',
    name: 'Watchlist',
    description: 'Titles queued for your next cinema session.',
    createdAt: '2026-01-01T00:00:00.000Z',
    itemIds: [],
  },
  {
    id: 'visual-refs',
    name: 'Visual & Color References',
    description: 'Cinematography, lighting, and color palette inspiration for creative work.',
    createdAt: '2026-01-01T00:00:00.000Z',
    itemIds: [],
  },
];

export const toMediaSnapshot = (item: MediaItem): SavedMediaSnapshot => ({
  id: item.id,
  mediaType: item.mediaType,
  source: item.source,
  title: item.title,
  posterUrl: item.posterUrl,
  backdropUrl: item.backdropUrl,
  year: item.year,
  rating: item.rating,
  runtimeMinutes: item.runtimeMinutes,
  genres: item.genres,
  accentHex: item.accentHex,
  palette: item.palette,
  trailerYoutubeId: item.trailerYoutubeId,
  studioOrDirector: item.studioOrDirector,
});

interface LibraryState {
  snapshots: Record<string, SavedMediaSnapshot>;
  boards: MediaBoard[];
  metaById: Record<string, UserEntryMeta>;
  compareIds: string[];
  myServices: string[];
  recentSearches: string[];
  toggleItemInBoard: (boardId: string, item: MediaItem) => boolean;
  createBoard: (name: string, description: string) => MediaBoard;
  deleteBoard: (boardId: string) => void;
  setUserRating: (item: MediaItem, rating: number) => void;
  toggleWatched: (item: MediaItem) => void;
  setUserNote: (item: MediaItem, note: string) => void;
  toggleCompare: (item: MediaItem) => 'added' | 'removed' | 'full';
  clearCompare: () => void;
  toggleService: (serviceName: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      snapshots: {},
      boards: DEFAULT_BOARDS,
      metaById: {},
      compareIds: [],
      myServices: ['Free Streaming', 'Netflix', 'Crunchyroll'],
      recentSearches: [],

      toggleItemInBoard: (boardId, item) => {
        const state = get();
        const board = state.boards.find((b) => b.id === boardId);
        if (!board) return false;
        const exists = board.itemIds.includes(item.id);
        const nextBoards = state.boards.map((b) =>
          b.id === boardId
            ? {
                ...b,
                itemIds: exists
                  ? b.itemIds.filter((id) => id !== item.id)
                  : [item.id, ...b.itemIds],
              }
            : b,
        );
        set({
          boards: nextBoards,
          snapshots: { ...state.snapshots, [item.id]: toMediaSnapshot(item) },
        });
        return !exists;
      },

      createBoard: (name, description) => {
        const board: MediaBoard = {
          id: `board-${Date.now()}`,
          name: name.trim(),
          description: description.trim(),
          createdAt: new Date().toISOString(),
          itemIds: [],
        };
        set((state) => ({ boards: [...state.boards, board] }));
        return board;
      },

      deleteBoard: (boardId) => {
        if (boardId === 'watchlist') return;
        set((state) => ({ boards: state.boards.filter((b) => b.id !== boardId) }));
      },

      setUserRating: (item, rating) => {
        set((state) => {
          const prev = state.metaById[item.id] ?? {
            userRating: 0,
            watched: false,
            note: '',
            updatedAt: new Date().toISOString(),
          };
          return {
            snapshots: { ...state.snapshots, [item.id]: toMediaSnapshot(item) },
            metaById: {
              ...state.metaById,
              [item.id]: {
                ...prev,
                userRating: prev.userRating === rating ? 0 : rating,
                watched: true,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      toggleWatched: (item) => {
        set((state) => {
          const prev = state.metaById[item.id] ?? {
            userRating: 0,
            watched: false,
            note: '',
            updatedAt: new Date().toISOString(),
          };
          return {
            snapshots: { ...state.snapshots, [item.id]: toMediaSnapshot(item) },
            metaById: {
              ...state.metaById,
              [item.id]: { ...prev, watched: !prev.watched, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      setUserNote: (item, note) => {
        set((state) => {
          const prev = state.metaById[item.id] ?? {
            userRating: 0,
            watched: false,
            note: '',
            updatedAt: new Date().toISOString(),
          };
          return {
            snapshots: { ...state.snapshots, [item.id]: toMediaSnapshot(item) },
            metaById: {
              ...state.metaById,
              [item.id]: { ...prev, note, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      toggleCompare: (item) => {
        const state = get();
        if (state.compareIds.includes(item.id)) {
          set({ compareIds: state.compareIds.filter((id) => id !== item.id) });
          return 'removed';
        }
        if (state.compareIds.length >= 3) {
          return 'full';
        }
        set({
          compareIds: [...state.compareIds, item.id],
          snapshots: { ...state.snapshots, [item.id]: toMediaSnapshot(item) },
        });
        return 'added';
      },

      clearCompare: () => set({ compareIds: [] }),

      toggleService: (serviceName) => {
        set((state) => {
          const exists = state.myServices.includes(serviceName);
          return {
            myServices: exists
              ? state.myServices.filter((s) => s !== serviceName)
              : [...state.myServices, serviceName],
          };
        });
      },

      addRecentSearch: (query) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        set((state) => ({
          recentSearches: [trimmed, ...state.recentSearches.filter((q) => q !== trimmed)].slice(
            0,
            6,
          ),
        }));
      },

      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    { name: 'exploreflix-library-v1' },
  ),
);
