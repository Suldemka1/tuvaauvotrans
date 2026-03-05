import { SeatCategory, SeatStatus, Seat } from '@/models';
import { CashierManageOccupancy, CashierManageSeat } from '../model/types';
import { Ticket } from '@/models/Ticket';
import { kopecksToRubles } from '@/utils/money';

const isSeatStatus = (value: string): value is SeatStatus => Object.values(SeatStatus).includes(value as SeatStatus);
const isSeatCategory = (value?: string): value is SeatCategory =>
  Boolean(value) && Object.values(SeatCategory).includes(value as SeatCategory);

export function normalizeSeatStatus(status: string): SeatStatus {
  const raw = String(status || '').trim();
  const lower = raw.toLowerCase();
  if (lower === 'available') return SeatStatus.AVAILABLE;
  if (lower === 'reserved') return SeatStatus.RESERVED;
  if (lower === 'blocked') return SeatStatus.BLOCKED;
  if (lower === 'occupied' || lower === 'sold' || lower === 'used') return SeatStatus.SOLD;
  const normalized = raw.toUpperCase();
  if (isSeatStatus(normalized)) return normalized as SeatStatus;
  return SeatStatus.AVAILABLE;
}

export function normalizeSeatCategory(category?: string): SeatCategory | undefined {
  if (isSeatCategory(category)) {
    return category as SeatCategory;
  }
  return undefined;
}

export function mapOccupancySeatsToModel(
  occupancy: CashierManageOccupancy,
  hallId: string,
  tickets?: Ticket[],
  scheduleId?: string
): Seat[] {
  const seatsSource = occupancy?.seatsWithStatus || occupancy?.seats || [];
  const resolvedHallId = hallId || occupancy?.hallId || occupancy?.hall?.id || '';
  const ticketsBySeatId = new Map<string, Ticket[]>();
  (tickets || []).forEach((ticket) => {
    if (!ticket.seatId) return;
    if (scheduleId && ticket.scheduleId && ticket.scheduleId !== scheduleId) return;
    const list = ticketsBySeatId.get(ticket.seatId) || [];
    list.push(ticket);
    ticketsBySeatId.set(ticket.seatId, list);
  });
  return seatsSource.map(
    (seat): Seat => ({
      id: seat.id,
      hallId: resolvedHallId,
      row: String(seat.row),
      number: seat.number,
      category: normalizeSeatCategory(seat.category),
      status: normalizeSeatStatus(seat.status),
      price: kopecksToRubles(seat.eventPrice ?? seat.price),
      isIncludedInEvent: (seat as any).isIncludedInEvent,
      tickets: ticketsBySeatId.get(seat.id) || [],
      createdAt: '',
      updatedAt: '',
    })
  ) as Seat[];
}

export function toManageSeat(seat: Seat, hallId: string): CashierManageSeat {
  return {
    id: seat.id,
    row: seat.row,
    number: seat.number,
    category: seat.category,
    status: seat.status,
    eventPrice: seat.price,
    price: seat.price,
  };
}
