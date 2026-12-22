"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface MoodBoardItem {
  id: string;
  title: string;
  room: string;
  style?: string;
  budgetTier?: string;
  imageUrl: string;
}

interface MoodBoardContextValue {
  items: MoodBoardItem[];
  addItem: (item: MoodBoardItem) => void;
  removeItem: (id: string) => void;
  toggleItem: (item: MoodBoardItem) => void;
  isSaved: (id: string) => boolean;
  clearBoard: () => void;
}

const MoodBoardContext = createContext<MoodBoardContextValue>({
  items: [],
  addItem: () => {},
  removeItem: () => {},
  toggleItem: () => {},
  isSaved: () => false,
  clearBoard: () => {},
});

const STORAGE_KEY = "kd_mood_board_v1";

export function MoodBoardProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<MoodBoardItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MoodBoardItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persist = (next: MoodBoardItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const addItem = (item: MoodBoardItem) => {
    if (items.some((i) => i.id === item.id)) return;
    persist([...items, item]);
  };

  const removeItem = (id: string) => {
    persist(items.filter((i) => i.id !== id));
  };

  const toggleItem = (item: MoodBoardItem) => {
    if (items.some((i) => i.id === item.id)) {
      removeItem(item.id);
    } else {
      addItem(item);
    }
  };

  const isSaved = (id: string) => items.some((i) => i.id === id);

  const clearBoard = () => persist([]);

  return (
    <MoodBoardContext.Provider value={{ items, addItem, removeItem, toggleItem, isSaved, clearBoard }}>
      {children}
    </MoodBoardContext.Provider>
  );
}

export function useMoodBoard() {
  return useContext(MoodBoardContext);
}
