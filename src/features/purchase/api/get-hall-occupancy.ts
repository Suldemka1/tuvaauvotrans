import publicHttpClient from '@/lib/publicHttpClient';
import { API_ENDPOINTS } from '@/config/api';
import { PurchaseHallOccupancy } from '../model/types';
import { kopecksToRubles } from '@/utils/money';

export async function getHallOccupancy(
  hallId: string,
  eventId: string,
  scheduleId?: string
): Promise<PurchaseHallOccupancy | null> {
  const params = new URLSearchParams();
  if (eventId) params.append('eventId', eventId);
  if (scheduleId) params.append('scheduleId', scheduleId);
  const query = params.toString() ? `?${params.toString()}` : '';
  const response = await publicHttpClient.get(
    `${API_ENDPOINTS.TICKETING.HALLS.GET_OCCUPANCY_PUBLIC(hallId)}${query}`
  );
  
  // Обрабатываем ответ: может быть { success: true, data: {...} } или прямой объект
  let data = response;
  if ((response as any)?.success && (response as any)?.data) {
    data = (response as any).data;
  } else if ((response as any)?.data) {
    data = (response as any).data;
  }
  
  // Если есть seatsWithStatus, но нет seats, копируем для совместимости
  if (data && (data as any).seatsWithStatus && !(data as any).seats) {
    (data as any).seats = (data as any).seatsWithStatus;
  }

  const normalizeSeats = (seats?: any[]) =>
    Array.isArray(seats)
      ? seats.map((seat: any) => ({
          ...seat,
          price: kopecksToRubles(seat.price),
          eventPrice: kopecksToRubles(seat.eventPrice),
        }))
      : seats;

  if (data && typeof data === 'object') {
    (data as any).seats = normalizeSeats((data as any).seats);
    (data as any).seatsWithStatus = normalizeSeats((data as any).seatsWithStatus);
  }
  
  console.log('getHallOccupancy - response:', response);
  console.log('getHallOccupancy - processed data:', data);
  console.log('getHallOccupancy - seatsWithStatus:', (data as any)?.seatsWithStatus?.length);
  console.log('getHallOccupancy - seats:', (data as any)?.seats?.length);
  
  return data || null;
}
