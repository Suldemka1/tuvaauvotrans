import type { MediaFile } from '@/types/media';

export interface EventSchedule {
    id?: string;
    eventId?: string;
    startDate: string | Date;
    duration: number; // Продолжительность в минутах
    endDate?: string | Date;
    createdAt?: string | Date;
    updatedAt?: string | Date;
}

export interface Event {
    id: string;
    name: string;
    description: string;
    location?: string;
    coordinates?: string;
    category?: string;
    isActive: boolean;
    startDate?: string;
    endDate?: string;
    schedules?: EventSchedule[]; // Массив расписаний проведения события
    price?: number;
    organizer?: string;
    cover?: MediaFile;
    address?: {
        id: string;
        region?: string;
        city?: string;
        district?: string;
        street?: string;
        houseNumber?: string;
        apartment?: string;
        coordinates?: string;
    };
    addressString?: string;
    locationData?: {
        latitude: number;
        longitude: number;
        address: string;
    };
    images?: MediaFile[];
    audios?: MediaFile[];
    videos?: MediaFile[];
    documents?: MediaFile[];
    files?: MediaFile[];
    externalFiles?: MediaFile[];
    videoTour?: MediaFile;
    assets?: MediaFile[];
    tags?: string[];
    createdAt?: string;
    updatedAt?: string;
    hallId?: string;
    eventType?: 'concert' | 'event';
    capacity?: number;
    soldTickets?: number;
    ticketSaleStartDate?: string | Date;
    ticketSaleEndDate?: string | Date;
}

export type EventCreateInput = {
    name: string;
    description: string;
    location?: string;
    coordinates?: string;
    category?: string;
    isActive: boolean;
    startDate?: string; // @deprecated Используйте schedules
    endDate?: string; // @deprecated Используйте schedules
    schedules?: Array<{
        startDate: string;
        duration: number; // Продолжительность в минутах
    }>;
    price?: number;
    organizer?: string;
    eventType?: 'concert' | 'event';
    capacity?: number;
};

export type EventUpdateInput = Partial<EventCreateInput>;
