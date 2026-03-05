import { ticketingService } from '@/services/ticketingService';
import { PurchaseEvent } from '../model/types';

export async function getPurchaseEvent(eventId: string): Promise<PurchaseEvent | null> {
  const event = await ticketingService.getEvent(eventId);
  return (event as unknown as PurchaseEvent) || null;
}
