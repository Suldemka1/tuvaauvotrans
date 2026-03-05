import { SeatStatus, SeatCategory } from '@/models';
import { CashierEvent, CashierEventSchedule } from '@/features/cashier/model/types';

export interface CashierManageEvent extends CashierEvent {
  schedules?: CashierEventSchedule[];
}

export interface CashierManageSeatingPlan {
  planData?: unknown;
  data?: unknown;
  [key: string]: unknown;
}

export interface CashierManageSeat {
  id: string;
  row: string;
  number: number | string;
  category?: SeatCategory;
  status: SeatStatus;
  eventPrice?: number;
  price?: number;
}

export interface CashierManageOccupancy {
  totalSeats: number;
  available: number;
  reserved: number;
  occupied: number;
  seats?: Array<{
    id: string;
    row: number | string;
    number: number | string;
    category?: string;
    status: string;
    eventPrice?: number;
    price?: number;
    isIncludedInEvent?: boolean;
  }>;
  seatsWithStatus?: Array<{
    id: string;
    row: number | string;
    number: number | string;
    category?: string;
    status: string;
    eventPrice?: number;
    price?: number;
    isIncludedInEvent?: boolean;
  }>;
  hallId?: string;
  hall?: {
    id: string;
  } | null;
}
