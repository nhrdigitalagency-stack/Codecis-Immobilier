import { createContext, useCallback, useContext, useState } from 'react';
import { dataService } from '../services/dataService';

interface ToastMessage {
  id: string;
  text: string;
}

interface UserListsContextValue {
  favorites: string[];
  toggleFavorite: (id: string, title?: string) => void;
  isFavorite: (id: string) => boolean;
  compareIds: string[];
  toggleCompare: (id: string, title?: string) => void;
  isCompared: (id: string) => boolean;
  clearCompare: () => void;
  notify: (text: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const FAV_KEY = 'codecis_favorites';
const CMP_KEY = 'codecis_compare';

const UserListsContext = createContext<UserListsContextValue | null>(null);

function loadIds(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function UserListsProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => loadIds(FAV_KEY));
  const [compareIds, setCompareIds] = useState<string[]>(() => loadIds(CMP_KEY));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleFavorite = useCallback(
    (id: string, title?: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
        window.localStorage.setItem(FAV_KEY, JSON.stringify(next));
        dataService.trackEvent(exists ? 'favorite_removed' : 'favorite_added', { id });
        notify(
          exists
            ? 'Retiré de vos favoris.'
            : title
              ? `Ajouté aux favoris : ${title}`
              : 'Ajouté à vos favoris.'
        );
        return next;
      });
    },
    [notify]
  );

  const toggleCompare = useCallback(
    (id: string, title?: string) => {
      setCompareIds((prev) => {
        const exists = prev.includes(id);
        if (!exists && prev.length >= 3) {
          notify('Vous pouvez comparer jusqu’à 3 biens simultanément.');
          return prev;
        }
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
        window.localStorage.setItem(CMP_KEY, JSON.stringify(next));
        notify(
          exists
            ? 'Retiré du comparateur.'
            : title
              ? `Ajouté au comparateur : ${title}`
              : 'Ajouté au comparateur.'
        );
        return next;
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    window.localStorage.removeItem(CMP_KEY);
  }, []);

  return (
    <UserListsContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite: (id) => favorites.includes(id),
        compareIds,
        toggleCompare,
        isCompared: (id) => compareIds.includes(id),
        clearCompare,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </UserListsContext.Provider>
  );
}

export function useUserLists() {
  const ctx = useContext(UserListsContext);
  if (!ctx) {
    throw new Error('useUserLists must be used inside UserListsProvider');
  }
  return ctx;
}
