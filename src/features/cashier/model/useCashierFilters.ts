import { create } from 'zustand';
import { CashierDateRange } from './types';

interface CashierFiltersState {
  searchQuery: string;
  selectedDateRange: CashierDateRange;
  setSearchQuery: (query: string) => void;
  setSelectedDateRange: (range: CashierDateRange) => void;
  reset: () => void;
}

export const useCashierFiltersStore = create<CashierFiltersState>((set) => ({
  searchQuery: '',
  selectedDateRange: null,
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedDateRange: (range: CashierDateRange) => set({ selectedDateRange: range }),
  reset: () => set({ searchQuery: '', selectedDateRange: null }),
}));
