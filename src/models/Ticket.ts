// Модель билета для системы продажи билетов

import { kopecksToRubles } from '@/utils/money';

export enum TicketStatus {
  ACTIVE = 0,
  USED = 1,
  CANCELLED = 2,
  EXPIRED = 3,
  RESERVED = 4,
}

export enum TicketType {
  EVENT = 'EVENT',
  CONCERT = 'CONCERT',
}

export interface Ticket {
  id: string;
  eventId: string;
  scheduleId?: string;
  event?: {
    id: string;
    name: string;
    location?: string;
    startDate?: string;
    endDate?: string;
  };
  type: TicketType;
  userId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  seatId?: string;
  seat?: {
    id: string;
    row: string;
    number: string;
    category?: string;
  };
  status: TicketStatus;
  price: number;
  category?: string;
  ticketNumber: string;
  qrCode?: string;
  reservedUntil?: string;
  validatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export class TicketModel {
  static fromJson(data: any): Ticket {
    const eventId = data.eventId || data.event_id || '';
    const scheduleId = data.scheduleId || data.schedule_id || data.schedule?.id;
    const eventName = data.event?.name || data.event?.title || data.event_title || '';
    const eventLocation = data.event?.location || data.event_location || '';
    const eventStartDate = data.event?.startDate || data.event?.start_date || data.event_date || '';
    const eventEndDate = data.event?.endDate || data.event?.end_date || '';
    
    return {
      id: data.id || '',
      eventId,
      scheduleId,
      event: eventName ? {
        id: eventId,
        name: eventName,
        location: eventLocation,
        startDate: eventStartDate,
        endDate: eventEndDate,
      } : undefined,
      type: data.type || TicketType.EVENT,
      userId: data.userId || data.user_id,
      customerName: data.customerName || data.customer_name,
      customerEmail: data.customerEmail || data.customer_email,
      customerPhone: data.customerPhone || data.customer_phone,
      seatId: data.seatId || data.seat_id || data.seat?.id,
      seat: data.seat ? {
        id: data.seat.id || data.seatId || data.seat_id || '',
        row: data.seat.row || '',
        number: data.seat.number || data.seat.seatNumber || '',
        category: data.seat.category,
      } : undefined,
      status: data.status ?? TicketStatus.ACTIVE,
      price: kopecksToRubles(parseFloat(data.price || '0')) ?? 0,
      category: data.category,
      ticketNumber: data.ticketNumber || data.ticket_number || '',
      qrCode: data.qrCode || data.qr_code,
      reservedUntil: data.reservedUntil || data.reserved_until,
      validatedAt: data.validatedAt || data.validated_at,
      createdAt: data.createdAt || data.created_at || '',
      updatedAt: data.updatedAt || data.updated_at || '',
    };
  }

  static fromList(data: any[]): Ticket[] {
    return data.map(item => this.fromJson(item));
  }

  static getStatusText(ticket: Ticket): string {
    switch (ticket.status) {
      case TicketStatus.ACTIVE:
        return 'Активен';
      case TicketStatus.USED:
        return 'Использован';
      case TicketStatus.CANCELLED:
        return 'Отменен';
      case TicketStatus.EXPIRED:
        return 'Истек';
      case TicketStatus.RESERVED:
        return 'Забронирован';
      default:
        return 'Неизвестно';
    }
  }

  static getStatusColor(ticket: Ticket): string {
    switch (ticket.status) {
      case TicketStatus.ACTIVE:
        return 'green';
      case TicketStatus.USED:
        return 'blue';
      case TicketStatus.CANCELLED:
        return 'red';
      case TicketStatus.EXPIRED:
        return 'orange';
      case TicketStatus.RESERVED:
        return 'purple';
      default:
        return 'default';
    }
  }

  static getTypeText(ticket: Ticket): string {
    switch (ticket.type) {
      case TicketType.EVENT:
        return 'Событие';
      case TicketType.CONCERT:
        return 'Концерт';
      default:
        return 'Неизвестно';
    }
  }

  static formatPrice(ticket: Ticket): string {
    return `${ticket.price.toFixed(2)} ₽`;
  }

  static isActive(ticket: Ticket): boolean {
    return ticket.status === TicketStatus.ACTIVE;
  }

  static isReserved(ticket: Ticket): boolean {
    return ticket.status === TicketStatus.RESERVED;
  }

  static isUsed(ticket: Ticket): boolean {
    return ticket.status === TicketStatus.USED;
  }

  static isCancelled(ticket: Ticket): boolean {
    return ticket.status === TicketStatus.CANCELLED;
  }

  static isExpired(ticket: Ticket): boolean {
    return ticket.status === TicketStatus.EXPIRED;
  }

  static hasSeat(ticket: Ticket): boolean {
    return !!ticket.seatId || !!ticket.seat;
  }

  static getSeatInfo(ticket: Ticket): string {
    if (!this.hasSeat(ticket)) return 'Без места';
    const seat = ticket.seat;
    if (!seat) return 'Место не указано';
    return `Ряд ${seat.row}, Место ${seat.number}`;
  }
}
