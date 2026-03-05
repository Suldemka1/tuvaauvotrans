import BookingsClient from './BookingsClient';
import { API_ENDPOINTS } from '@/config/api';
import httpClient from '@/lib/httpClient';
import { Booking, BookingModel } from '@/models';

async function fetchBookings(): Promise<Booking[]> {
  try {
    const data = await httpClient.get(API_ENDPOINTS.BOOKINGS.LIST);
    const list = Array.isArray(data) ? data : (data?.data || []);
    return BookingModel.fromList(list);
  } catch {
    return [];
  }
}

export default async function Page() {
  const items = await fetchBookings();
  return <BookingsClient items={items} />;
}

