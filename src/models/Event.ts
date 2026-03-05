import { BaseEntity, BaseEntityUtils, BaseEntityMethods } from './BaseEntity';
import { IAsset } from './File';
import { kopecksToRubles } from '@/utils/money';

// Интерфейс для расписания события
export interface EventSchedule {
  id?: string;
  eventId?: string;
  startDate: string | Date;
  duration: number; // Продолжительность в минутах
  endDate?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

// Интерфейс для события
export interface Event extends BaseEntity {
  cover?: IAsset;
  images: IAsset[];
  audios?: IAsset[];
  videos?: IAsset[];
  documents?: IAsset[];
  date: string;
  time: string;
  price: number;
  category: string;
  startDate: string;
  endDate?: string; // @deprecated Используйте schedules
  schedules?: EventSchedule[]; // Массив расписаний проведения события
  isActive: boolean;
  isPopular: boolean;
  hallId?: string;
  videoTour?: string; // Видеотур для события
}

// Класс для работы с событиями
export class EventModel {
  // Парсинг даты из JSON в человекочитаемый формат
  private static formatDate(dateData: any): string {
    const date = EventModel.parseDateObject(dateData);
    if (!date) {
      return '';
    }

    try {
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}.${month}.${year}`;
    } catch (e) {
      return '';
    }
  }

  // Парсинг времени из JSON
  private static parseTime(timeData: any): string {
    if (!timeData) return '';

    if (typeof timeData === 'string') {
      // Если строка уже в формате HH:mm, возвращаем как есть
      if (/^\d{1,2}:\d{2}$/.test(timeData.trim())) {
        const [hours, minutes] = timeData.trim().split(':');
        return `${hours.padStart(2, '0')}:${minutes}`;
      }

      const date = EventModel.parseDateObject(timeData);
      if (date) {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
      }

      return '';
    }

    if (timeData instanceof Date) {
      const hours = timeData.getHours().toString().padStart(2, '0');
      const minutes = timeData.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }

    return '';
  }

  private static parseDateObject(dateData: any): Date | null {
    if (!dateData) {
      return null;
    }

    const date = dateData instanceof Date ? dateData : new Date(dateData);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  private static parseIsoDate(dateData: any): string {
    const date = EventModel.parseDateObject(dateData);
    return date ? date.toISOString() : '';
  }

  // Парсинг цены из JSON
  private static parsePrice(priceData: any): number {
    if (!priceData) return 0.0;
    
    if (typeof priceData === 'number') return kopecksToRubles(priceData) ?? 0.0;
    if (typeof priceData === 'string') {
      const parsed = parseFloat(priceData);
      return isNaN(parsed) ? 0.0 : (kopecksToRubles(parsed) ?? 0.0);
    }
    
    return 0.0;
  }

  // Создание из JSON
  static fromJson(json: any): Event {
    const rawStartDate = json.startDate || json.start_date || json.startDateTime || json.date;
    const rawEndDate = json.endDate || json.end_date || json.finishDate || json.finish_date;
    const rawAddress = json.location || json.addressString || json.address || '';

    const rawLatitude =
      json.latitude ??
      json.locationData?.latitude ??
      json.address?.latitude ??
      json.hallAddress?.latitude;
    const rawLongitude =
      json.longitude ??
      json.locationData?.longitude ??
      json.address?.longitude ??
      json.hallAddress?.longitude;

    return {
      id: json.id || '',
      name: json.name || '',
      description: json.description || '',
      rating: json.rating !== undefined ? parseFloat(json.rating) || 0 : 4.5,
      reviewCount: json.reviewCount !== undefined ? parseInt(json.reviewCount) || 0 : 0,
      phone: json.phone,
      email: json.email,
      website: json.website,
      latitude: rawLatitude !== undefined && rawLatitude !== null ? parseFloat(rawLatitude) : undefined,
      longitude: rawLongitude !== undefined && rawLongitude !== null ? parseFloat(rawLongitude) : undefined,
      tags: Array.isArray(json.tags) ? json.tags : [],
      files: BaseEntityUtils.parseFiles(json.files),
      createdAt: BaseEntityUtils.parseDateTime(json.createdAt ?? json.created_at),
      updatedAt: BaseEntityUtils.parseDateTime(json.updatedAt ?? json.updated_at),
      cover: BaseEntityUtils.parseCover(json.cover ?? json.coverUrl ?? json.cover_url),
      images: BaseEntityUtils.parseMediaList(json.images, 'image'),
      audios: BaseEntityUtils.parseMediaList(json.audios, 'audio'),
      videos: BaseEntityUtils.parseMediaList(json.videos, 'video'),
      documents: BaseEntityUtils.parseMediaList(json.documents, 'application'),
      date: EventModel.formatDate(rawStartDate || rawEndDate),
      time: EventModel.parseTime(json.time || rawStartDate || rawEndDate),
      price: EventModel.parsePrice(json.price),
      category: json.category || 'Разное',
      startDate: EventModel.parseIsoDate(rawStartDate || rawEndDate),
      endDate: EventModel.parseIsoDate(rawEndDate),
      schedules: json.schedules && Array.isArray(json.schedules) && json.schedules.length > 0
        ? json.schedules.map((s: any) => ({
            id: s.id,
            eventId: s.eventId,
            startDate: s.startDate,
            duration: s.duration || 60,
            endDate: s.endDate,
            createdAt: s.createdAt,
            updatedAt: s.updatedAt,
          }))
        : undefined,
      isActive: Boolean(json.visibility ?? json.isActive ?? json.is_active ?? true),
      isPopular: Boolean(json.isPopular ?? json.is_popular),
      hallId: json.hallId || json.hall_id || json.hall?.id,
      // ticketSaleStartDate и ticketSaleEndDate не включены в интерфейс Event, поэтому убираем их
    };
  }

  // Создание из списка JSON
  static fromList(jsonList: any[]): Event[] {
    return jsonList.map(json => EventModel.fromJson(json));
  }

  // Сериализация в JSON
  static toJson(event: Event): Record<string, any> {
    return {
      ...BaseEntityMethods.getBaseJsonFields(event),
      cover: event.cover,
      images: event.images,
      location: event.address,
      date: event.date,
      time: event.time,
      price: event.price,
      category: event.category,
    };
  }

  // Создание копии с обновленными полями
  static copyWith(event: Event, updates: Partial<Event>): Event {
    return {
      ...event,
      ...updates,
    };
  }

  // Дополнительные методы для событий
  static isFree(event: Event): boolean {
    return event.price === 0;
  }

  static getDateTime(event: Event): string {
    return `${event.date} в ${event.time}`;
  }

  static getDateDisplay(event: Event): string {
    return event.date;
  }

  static getTimeDisplay(event: Event): string {
    return event.time;
  }

  static getImagesCount(event: Event): number {
    return event.images.length;
  }

  static hasImages(event: Event): boolean {
    return event.images.length > 0;
  }

  static getCoverImage(event: Event): string {
    const coverLink = event.cover?.link;
    const firstImageLink = event.images.length > 0 ? event.images[0]?.link : '';
    return coverLink || firstImageLink || '';
  }

  static getImageGallery(event: Event): string[] {
    const images = event.images.map((img) => img.link).filter(Boolean);
    if (event.cover?.link && !images.includes(event.cover.link)) {
      images.unshift(event.cover.link);
    }
    return images;
  }

  static getCategoryIcon(event: Event): string {
    const category = event.category.toLowerCase();
    
    if (category.includes('концерт') || category.includes('музык')) {
      return '🎵';
    }
    if (category.includes('театр') || category.includes('спектакль')) {
      return '🎭';
    }
    if (category.includes('выставк') || category.includes('галерея')) {
      return '🖼️';
    }
    if (category.includes('фестиваль') || category.includes('праздник')) {
      return '🎉';
    }
    if (category.includes('спорт') || category.includes('соревнование')) {
      return '⚽';
    }
    if (category.includes('лекция') || category.includes('семинар')) {
      return '📚';
    }
    if (category.includes('кино') || category.includes('фильм')) {
      return '🎬';
    }
    if (category.includes('танц') || category.includes('балет')) {
      return '💃';
    }
    
    return '🎪';
  }

  static getCategoryColor(event: Event): string {
    const category = event.category.toLowerCase();
    
    if (category.includes('концерт') || category.includes('музык')) {
      return '#FF9800';
    }
    if (category.includes('театр') || category.includes('спектакль')) {
      return '#9C27B0';
    }
    if (category.includes('выставк') || category.includes('галерея')) {
      return '#2196F3';
    }
    if (category.includes('фестиваль') || category.includes('праздник')) {
      return '#F44336';
    }
    if (category.includes('спорт') || category.includes('соревнование')) {
      return '#4CAF50';
    }
    if (category.includes('лекция') || category.includes('семинар')) {
      return '#607D8B';
    }
    if (category.includes('кино') || category.includes('фильм')) {
      return '#795548';
    }
    if (category.includes('танц') || category.includes('балет')) {
      return '#E91E63';
    }
    
    return '#9E9E9E';
  }

  static isUpcoming(event: Event): boolean {
    try {
      const eventDate = new Date(`${event.date} ${event.time}`);
      const now = new Date();
      return eventDate > now;
    } catch (e) {
      return false;
    }
  }

  static isPast(event: Event): boolean {
    try {
      const eventDate = new Date(`${event.date} ${event.time}`);
      const now = new Date();
      return eventDate < now;
    } catch (e) {
      return false;
    }
  }

  static getTimeUntilEvent(event: Event): string {
    try {
      const eventDate = new Date(`${event.date} ${event.time}`);
      const now = new Date();
      const diffTime = eventDate.getTime() - now.getTime();
      
      if (diffTime <= 0) {
        return 'Прошло';
      }
      
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        return 'Завтра';
      } else if (diffDays <= 7) {
        return `Через ${diffDays} дней`;
      } else if (diffDays <= 30) {
        const weeks = Math.ceil(diffDays / 7);
        return `Через ${weeks} ${weeks === 1 ? 'неделю' : 'недель'}`;
      } else {
        const months = Math.ceil(diffDays / 30);
        return `Через ${months} ${months === 1 ? 'месяц' : 'месяцев'}`;
      }
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static getEventStatus(event: Event): string {
    if (EventModel.isPast(event)) {
      return 'Прошло';
    } else if (EventModel.isUpcoming(event)) {
      return 'Предстоящее';
    } else {
      return 'Сегодня';
    }
  }

  static getEventStatusColor(event: Event): string {
    if (EventModel.isPast(event)) {
      return '#9E9E9E';
    } else if (EventModel.isUpcoming(event)) {
      return '#4CAF50';
    } else {
      return '#FF9800';
    }
  }

  static getTicketsAvailable(event: Event): number {
    // В реальном приложении это значение должно приходить с сервера
    return 2;
  }

  static hasTicketsAvailable(event: Event): boolean {
    return EventModel.getTicketsAvailable(event) > 0;
  }

  static getTicketsStatus(event: Event): string {
    const available = EventModel.getTicketsAvailable(event);
    if (available === 0) {
      return 'Билетов нет';
    } else if (available <= 5) {
      return `Осталось ${available} билетов`;
    } else {
      return 'Билеты доступны';
    }
  }

  static formatPrice(event: Event): string {
    return event.price === 0 ? 'Бесплатно' : `${Math.round(event.price)}₽`;
  }
}
