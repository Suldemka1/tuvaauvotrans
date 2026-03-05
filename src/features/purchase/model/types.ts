import { TicketingEvent, TicketingOccupancy, TicketingSchedule } from '@/shared/api/ticketing.types';

export type PurchaseSchedule = TicketingSchedule;
export type PurchaseEvent = TicketingEvent;

export interface PurchaseSeatingPlan {
  planData?: unknown;
  data?: unknown;
  [key: string]: unknown;
}

export type PurchaseHallOccupancy = TicketingOccupancy;
