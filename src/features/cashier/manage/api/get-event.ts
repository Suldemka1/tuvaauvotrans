import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';
import { CashierManageEvent } from '../model/types';

export async function getCashierEvent(eventId: string): Promise<CashierManageEvent | null> {
  const response = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.GET(eventId));
  const event = (response.data || response) as CashierManageEvent;
  return event || null;
}
