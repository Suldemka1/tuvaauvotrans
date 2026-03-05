import { Dayjs } from 'dayjs';
import { TicketingEvent, TicketingSchedule } from '@/shared/api/ticketing.types';

export type CashierEventSchedule = TicketingSchedule;
export type CashierEvent = TicketingEvent;

export type CashierDateRange = [Dayjs | null, Dayjs | null] | null;

export interface CashierGroupedEvent {
  event: CashierEvent;
  schedules: CashierEventSchedule[];
}

export interface CashierDateGroup {
  dateKey: string;
  displayDate: string;
  items: CashierGroupedEvent[];
}
