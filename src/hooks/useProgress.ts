import { STORAGE_KEYS } from '@/utils/storage';
import { useLocalStorage } from './useLocalStorage';

export function useProgress() {
  const [done, setDone] = useLocalStorage<string[]>(STORAGE_KEYS.progress, []);
  const toggle = (id: string) => setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const reset = () => setDone([]);
  return { done, toggle, reset, isDone: (id: string) => done.includes(id) };
}

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<string[]>(STORAGE_KEYS.favorites, []);
  const toggle = (id: string) => setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  return { favorites, toggle, isFavorite: (id: string) => favorites.includes(id) };
}
