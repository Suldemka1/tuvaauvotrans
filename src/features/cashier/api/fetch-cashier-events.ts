import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';
import { CashierEvent } from '../model/types';

/**
 * Fetches cashier events from the ticketing API.
 */
export async function fetchCashierEvents(): Promise<CashierEvent[]> {
  const data = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.LIST);
  if (Array.isArray(data)) {
    return data;
  }
  if (Array.isArray(data?.data)) {
    return data.data;
  }
  if (data?.success && Array.isArray(data?.data)) {
    return data.data;
  }
  return [];
}
