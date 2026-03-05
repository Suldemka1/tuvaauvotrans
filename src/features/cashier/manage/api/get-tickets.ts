import ticketingService from '@/services/ticketingService';
import { Ticket } from '@/models/Ticket';

export async function getCashierTickets(eventId: string, scheduleId?: string): Promise<Ticket[]> {
  const { tickets } = await ticketingService.getTickets({
    event_id: eventId,
    schedule_id: scheduleId,
    limit: 5000,
  });
  return tickets || [];
}
