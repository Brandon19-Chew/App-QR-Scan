import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HistoryItem {
  id: string;
  url: string;
  type: string;
  timestamp: number;
}

const HISTORY_STORAGE_KEY = 'qr_scanner_history';
const MAX_HISTORY_ITEMS = 50;

/**
 * Hook for managing QR scan history with AsyncStorage persistence
 */
export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load history from AsyncStorage on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      const stored = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as HistoryItem[];
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addToHistory = useCallback(
    async (url: string, type: string) => {
      try {
        const newItem: HistoryItem = {
          id: `${Date.now()}-${Math.random()}`,
          url,
          type,
          timestamp: Date.now(),
        };

        const updated = [newItem, ...history].slice(0, MAX_HISTORY_ITEMS);
        setHistory(updated);
        await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Error adding to history:', error);
      }
    },
    [history]
  );

  const removeFromHistory = useCallback(
    async (id: string) => {
      try {
        const updated = history.filter((item) => item.id !== id);
        setHistory(updated);
        await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Error removing from history:', error);
      }
    },
    [history]
  );

  const clearHistory = useCallback(async () => {
    try {
      setHistory([]);
      await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }, []);

  const formatTimestamp = useCallback((timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  return {
    history,
    isLoading,
    addToHistory,
    removeFromHistory,
    clearHistory,
    formatTimestamp,
  };
}
