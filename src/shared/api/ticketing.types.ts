export interface TicketingHall {
  id: string;
  name?: string;
  address?: string;
}

export interface TicketingSchedule {
  id: string;
  eventId?: string;
  startDate: string | Date;
  endDate?: string | Date;
  duration?: number;
}

export interface TicketingEvent {
  id: string;
  name: string;
  description?: string;
  startDate?: string;
  hallId?: string;
  hall?: TicketingHall;
  schedules?: TicketingSchedule[];
  cover?: string;
  images?: string[];
  price?: number;
}

export interface TicketingOccupancy {
  totalSeats?: number;
  available?: number;
  reserved?: number;
  occupied?: number;
  availableSeats?: number;
  occupiedSeats?: number;
  seats?: Array<{
    id: string;
    row: number | string;
    number: number | string;
    category?: string;
    status: string;
    eventPrice?: number | null;
    price?: number | string;
    section?: string;
  }>;
  seatsWithStatus?: Array<{
    id: string;
    row: number | string;
    number: number | string;
    category?: string;
    status: string;
    eventPrice?: number | null;
    price?: number | string;
    section?: string;
  }>;
  hall?: TicketingHall | null;
  hallId?: string;
}
