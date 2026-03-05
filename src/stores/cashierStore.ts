'use client';

import { create } from 'zustand';
import { Dayjs } from 'dayjs';
import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';

export interface CashierEventSchedule {
  id: string;
  eventId?: string;
  startDate: string | Date;
  duration: number;
  endDate?: string | Date;
}

export interface CashierEvent {
  id: string;
  name: string;
  description: string;
  startDate: string;
  hallId?: string;
  hall_id?: string;
  hall?: {
    id: string;
    name: string;
    address: string;
  };
  schedules?: CashierEventSchedule[];
  cover?: string;
  images?: string[];
}

interface CashierStoreState {
  events: CashierEvent[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedDateRange: [Dayjs | null, Dayjs | null] | null;
  lastFetchedAt?: number;
  setSearchQuery: (query: string) => void;
  setSelectedDateRange: (range: [Dayjs | null, Dayjs | null] | null) => void;
  setEvents: (items: CashierEvent[]) => void;
  fetchEvents: (force?: boolean) => Promise<CashierEvent[]>;
  reset: () => void;
}

export const useCashierStore = create<CashierStoreState>((set, get) => ({
  events: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedDateRange: null,
  lastFetchedAt: undefined,
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedDateRange: (range) => set({ selectedDateRange: range }),
  setEvents: (items: CashierEvent[]) => set({ events: items }),
  fetchEvents: async (force = false) => {
    const state = get();
    if (!force && state.events.length > 0) {
      return state.events;
    }
    try {
      set({ isLoading: true, error: null });
      const data = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.LIST);
      const list: CashierEvent[] = Array.isArray(data)
        ? data
        : data?.success && Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      set({ events: list, lastFetchedAt: Date.now() });
      return list;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка при загрузке событий';
      set({ error: errorMessage, events: [] });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  reset: () =>
    set({
      events: [],
      isLoading: false,
      error: null,
      searchQuery: '',
      selectedDateRange: null,
      lastFetchedAt: undefined,
    }),
}));

