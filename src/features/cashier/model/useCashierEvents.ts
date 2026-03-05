import useSWR from 'swr';
import { fetchCashierEvents } from '../api/fetch-cashier-events';
import { CashierDateGroup, CashierDateRange, CashierEvent } from './types';
import { groupEventsByDate } from '../lib/groupEventsByDate';

interface UseCashierEventsParams {
  searchQuery: string;
  selectedDateRange: CashierDateRange;
}

interface UseCashierEventsResult {
  events: CashierEvent[];
  groupedEvents: CashierDateGroup[];
  isLoading: boolean;
  error?: Error;
  refresh: () => void;
}

export function useCashierEvents({
  searchQuery,
  selectedDateRange,
}: UseCashierEventsParams): UseCashierEventsResult {
  const { data, error, isLoading, mutate } = useSWR<CashierEvent[]>(
    'cashier-events',
    fetchCashierEvents,
    {
      revalidateOnFocus: false,
      keepPreviousData: true,
      shouldRetryOnError: false,
    }
  );
  const groupedEvents = groupEventsByDate({
    events: data || [],
    searchQuery,
    dateRange: selectedDateRange,
  });
  return {
    events: data || [],
    groupedEvents,
    isLoading,
    error,
    refresh: () => void mutate(),
  };
}
