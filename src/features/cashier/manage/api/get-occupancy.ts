import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';
import { CashierManageOccupancy } from '../model/types';

export async function getCashierOccupancy(
  hallId: string,
  eventId: string,
  scheduleId: string
): Promise<CashierManageOccupancy | null> {
  const params = new URLSearchParams();
  params.append('eventId', eventId);
  params.append('scheduleId', scheduleId);
  const occupancyUrl = `${API_ENDPOINTS.TICKETING.HALLS.GET_OCCUPANCY(hallId)}?${params.toString()}`;
  const response = await httpClient.get(occupancyUrl);
  let data = response;
  if ((response as any)?.success && (response as any)?.data) {
    data = (response as any).data;
  } else if ((response as any)?.data) {
    data = (response as any).data;
  }
  if (data && (data as any).seatsWithStatus && !(data as any).seats) {
    (data as any).seats = (data as any).seatsWithStatus;
  }
  return (data as CashierManageOccupancy) || null;
}
