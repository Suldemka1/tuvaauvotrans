// Модель зала для системы продажи билетов

import { kopecksToRubles } from '@/utils/money';
import { BaseEntityUtils } from './BaseEntity';

export enum SeatStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  SOLD = 'SOLD',
  BLOCKED = 'BLOCKED',
}

export enum SeatCategory {
  STANDARD = 'STANDARD',
  VIP = 'VIP',
  PREMIUM = 'PREMIUM',
  BALCONY = 'BALCONY',
}

export interface Seat {
  id: string;
  hallId: string;
  row: string;
  number: string | number;
  category?: SeatCategory;
  status: SeatStatus;
  price?: number;
  tickets?: any[]; // Билеты на это место
  isIncludedInEvent?: boolean; // Включено ли место в продажу для события (occupancy)
  createdAt: string;
  updatedAt: string;
}

export interface SeatingPlan {
  id: string;
  hallId: string;
  name: string;
  data: any; // JSON структура плана зала
  createdAt: string;
  updatedAt: string;
}

export interface Hall {
  id: string;
  name: string;
  description?: string;
  address?: HallAddress | null;
  addressString?: string;
  userId: string;
  seats?: Seat[];
  seatingPlan?: SeatingPlan;
  createdAt: string;
  updatedAt: string;
}

export interface HallAddress {
  id?: string;
  region?: string;
  city?: string;
  district?: string;
  street?: string;
  houseNumber?: string;
  apartment?: string;
  latitude?: number;
  longitude?: number;
  postalCode?: string;
  description?: string;
}

export class HallModel {
  static fromJson(data: any): Hall {
    const rawAddress = data.addressString || data.address || '';
    const addressValue = data.address && typeof data.address === 'object' ? data.address : null;
    return {
      id: data.id || '',
      name: data.name || '',
      description: data.description,
      address: addressValue,
      addressString: BaseEntityUtils.parseAddress(rawAddress),
      userId: data.userId || data.user_id || '',
      seats: data.seats ? SeatModel.fromList(data.seats) : undefined,
      seatingPlan: data.seatingPlan || data.seating_plan ? SeatingPlanModel.fromJson(data.seatingPlan || data.seating_plan) : undefined,
      createdAt: data.createdAt || data.created_at || '',
      updatedAt: data.updatedAt || data.updated_at || '',
    };
  }

  static fromList(data: any[]): Hall[] {
    return data.map(item => this.fromJson(item));
  }

  static getSeatCount(hall: Hall): number {
    return hall.seats?.length || 0;
  }

  static getAvailableSeatCount(hall: Hall): number {
    if (!hall.seats) return 0;
    return hall.seats.filter(seat => seat.status === SeatStatus.AVAILABLE).length;
  }

  static getReservedSeatCount(hall: Hall): number {
    if (!hall.seats) return 0;
    return hall.seats.filter(seat => seat.status === SeatStatus.RESERVED).length;
  }

  static getSoldSeatCount(hall: Hall): number {
    if (!hall.seats) return 0;
    return hall.seats.filter(seat => seat.status === SeatStatus.SOLD).length;
  }
}

export class SeatModel {
  static fromJson(data: any): Seat {
    return {
      id: data.id || '',
      hallId: data.hallId || data.hall_id || '',
      row: data.row || '',
      number: data.number || data.seatNumber || '',
      category: data.category,
      status: data.status || SeatStatus.AVAILABLE,
      price: data.price !== undefined && data.price !== null
        ? (kopecksToRubles(parseFloat(data.price)) ?? undefined)
        : undefined,
      createdAt: data.createdAt || data.created_at || '',
      updatedAt: data.updatedAt || data.updated_at || '',
    };
  }

  static fromList(data: any[]): Seat[] {
    return data.map(item => this.fromJson(item));
  }

  static getStatusText(seat: Seat): string {
    switch (seat.status) {
      case SeatStatus.AVAILABLE:
        return 'Доступно';
      case SeatStatus.RESERVED:
        return 'Забронировано';
      case SeatStatus.SOLD:
        return 'Продано';
      case SeatStatus.BLOCKED:
        return 'Заблокировано';
      default:
        return 'Неизвестно';
    }
  }

  static getStatusColor(seat: Seat): string {
    switch (seat.status) {
      case SeatStatus.AVAILABLE:
        return 'green';
      case SeatStatus.RESERVED:
        return 'orange';
      case SeatStatus.SOLD:
        return 'red';
      case SeatStatus.BLOCKED:
        return 'gray';
      default:
        return 'default';
    }
  }

  static getCategoryText(seat: Seat): string {
    if (!seat.category) return 'Стандарт';
    switch (seat.category) {
      case SeatCategory.STANDARD:
        return 'Стандарт';
      default:
        return 'Стандарт';
    }
  }

  static formatPrice(seat: Seat): string {
    if (!seat.price && seat.price !== 0) return 'Цена не указана';
    
    // Преобразуем price в число, если это строка
    const priceValue = typeof seat.price === 'string' 
      ? parseFloat(seat.price) 
      : Number(seat.price);
    
    // Проверяем, что получилось валидное число
    if (isNaN(priceValue)) return 'Цена не указана';
    
    return `${priceValue.toFixed(2)} ₽`;
  }

  static getSeatLabel(seat: Seat): string {
    return `Ряд ${seat.row}, Место ${seat.number}`;
  }
}

export class SeatingPlanModel {
  static fromJson(data: any): SeatingPlan {
    // Приоритет: planData > data
    // planData - это правильная структура с zones, categories, size и т.д.
    let planDataValue = null;
    
    if (data.planData && typeof data.planData === 'object') {
      planDataValue = data.planData;
    } else if (data.data && typeof data.data === 'object') {
      planDataValue = data.data;
    } else {
      planDataValue = {};
    }
    
    return {
      id: data.id || '',
      hallId: data.hallId || data.hall_id || '',
      name: data.name || '',
      data: planDataValue,
      createdAt: data.createdAt || data.created_at || '',
      updatedAt: data.updatedAt || data.updated_at || '',
    };
  }
}
