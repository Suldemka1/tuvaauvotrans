import { FC } from 'react';
import { TicketingEvent, TicketingSchedule } from '@/shared/api/ticketing.types';
import { EventCard } from '@/shared/ui/EventCard';

interface CashierEventCardProps {
  event: TicketingEvent;
  schedules: TicketingSchedule[];
  onSelectSchedule: (eventId: string, scheduleId: string) => void;
}

export const CashierEventCard: FC<CashierEventCardProps> = ({ event, schedules, onSelectSchedule }) => (
  <EventCard event={event} schedules={schedules} onSelectSchedule={onSelectSchedule} />
);
