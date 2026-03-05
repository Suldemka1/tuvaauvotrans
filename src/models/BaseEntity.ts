import { FileModel, IAsset } from './File';

export interface Address {
  region?: string;
  city?: string;
  district?: string;
  street?: string;
  houseNumber?: string;
  building?: string;
  apartment?: string;
  postalCode?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
}

// Базовый интерфейс для всех сущностей с общими полями
export interface BaseEntity {
  id: string;
  name: string;
  description: string;
  /**
   * Строковое представление адреса либо объект адреса (для совместимости).
   */
  address?: Address | null;
  // Дополнительно для совместимости со старыми сторами
  location?: string;
  rating: number;
  reviewCount: number;
  isPopular: boolean;
  phone?: string;
  email?: string;
  website?: string;
  latitude?: number;
  longitude?: number;
  tags: string[];
  cover?: IAsset;
  images?: IAsset[];
  audios?: IAsset[];
  videos?: IAsset[];
  documents?: IAsset[];
  files: IAsset[];
  createdAt: string;
  updatedAt: string;
}

// Утилиты для парсинга данных
export class BaseEntityUtils {
  // Парсинг cover из JSON - может быть строкой или объектом File
  static parseCover(coverData: any): IAsset {
    try {
      if (typeof coverData === 'string') {
        return {
          id: '',
          type: 'image',
          link: coverData
        };
      } else if (coverData && typeof coverData === 'object') {
        return FileModel.fromJson(coverData);
      }
    } catch (e) {
      // Fallback
    }
    
    return {
      id: "e2be4bf3-1f78-44ed-9f46-40455de36468",
      type: "image",
      link: "http://stage.api.program-kyzyl.ru/files/7df1695c-cab4-40d4-bfe2-e2be44868cff"
    };
  }

  // Парсинг cover как строки из JSON
  static parseCoverAsString(coverData: any): string {
    if (!coverData) return '';

    if (typeof coverData === 'string') {
      return coverData;
    } else if (coverData && typeof coverData === 'object') {
      return coverData.link || '';
    }

    return '';
  }

  // Парсинг images из JSON - может быть списком строк или объектов File
  static parseImagesAsStrings(imagesData: any): string[] {
    if (!imagesData || !Array.isArray(imagesData)) {
      return [];
    }

    const imageLinks: string[] = [];
    for (const item of imagesData) {
      if (typeof item === 'string') {
        imageLinks.push(item);
      } else if (item && typeof item === 'object') {
        const link = item.link;
        if (typeof link === 'string') {
          imageLinks.push(link);
        }
      }
    }

    return imageLinks;
  }

  // Парсинг images как объектов File из JSON
  static parseImagesAsFiles(imagesData: any): IAsset[] {
    return BaseEntityUtils.parseMediaList(imagesData, 'image');
  }

  // Парсинг медиа массивов (images/audios/videos/documents)
  static parseMediaList(mediaData: any, fallbackType = 'unknown'): IAsset[] {
    if (!mediaData || !Array.isArray(mediaData)) {
      return [];
    }

    return mediaData
      .map((item) => {
        if (item && typeof item === 'object') {
          return FileModel.fromJson(item);
        } else if (typeof item === 'string') {
          return { id: '', type: fallbackType, link: item };
        }
        return { id: '', type: fallbackType, link: '' };
      })
      .filter((file) => file.id || file.link);
  }

  // Парсинг files из JSON
  static parseFiles(filesData: any): IAsset[] {
    if (!filesData || !Array.isArray(filesData)) {
      return [];
    }

    return filesData
      .map((fileData) => {
        if (fileData && typeof fileData === 'object') {
          return FileModel.fromJson(fileData);
        } else {
          return { id: '', type: 'unknown', link: '' };
        }
      })
      .filter((file) => file.id);
  }

  // Парсинг address из JSON - может быть строкой или объектом Address
  static parseAddress(addressData: any): string {
    if (!addressData) return '';

    if (typeof addressData === 'string') {
      return addressData;
    } else if (addressData && typeof addressData === 'object') {
      const parts = [
        addressData.region,
        addressData.city,
        addressData.district,
        addressData.street,
        addressData.houseNumber ?? addressData.building,
        addressData.apartment,
      ].filter(Boolean);
      return parts.join(', ');
    }

    return '';
  }

  // Парсинг координат из JSON
  static parseCoordinates(coordinatesData: any): { latitude?: number; longitude?: number } {
    if (!coordinatesData) {
      return { latitude: undefined, longitude: undefined };
    }

    if (typeof coordinatesData === 'string') {
      // Парсинг строки вида "51.7197,94.4378"
      const parts = coordinatesData.split(',');
      if (parts.length === 2) {
        return {
          latitude: parseFloat(parts[0].trim()),
          longitude: parseFloat(parts[1].trim()),
        };
      }
    } else if (coordinatesData && typeof coordinatesData === 'object') {
      return {
        latitude: coordinatesData.latitude ? parseFloat(coordinatesData.latitude) : undefined,
        longitude: coordinatesData.longitude ? parseFloat(coordinatesData.longitude) : undefined,
      };
    }

    return { latitude: undefined, longitude: undefined };
  }

  // Парсинг дат из JSON
  static parseDateTime(dateData: any): string {
    if (!dateData) return '';

    if (typeof dateData === 'string') {
      try {
        return new Date(dateData).toISOString();
      } catch (e) {
        return '';
      }
    }

    return '';
  }
}

// Базовые методы для сущностей
export class BaseEntityMethods {
  // Получить полный адрес
  static getFullAddress(entity: BaseEntity): string {
    return BaseEntityUtils.parseAddress(entity.address);
  }

  // Получить координаты как строку
  static getLocation(entity: BaseEntity): string {
    if (entity.latitude && entity.longitude) {
      return `${entity.latitude},${entity.longitude}`;
    }
    return '';
  }

  // Проверить, есть ли координаты
  static hasCoordinates(entity: BaseEntity): boolean {
    return !!(entity.latitude && entity.longitude);
  }

  // Проверить, есть ли контактная информация
  static hasContactInfo(entity: BaseEntity): boolean {
    return !!(entity.phone || entity.email || entity.website);
  }

  // Получить основной контакт
  static getPrimaryContact(entity: BaseEntity): string {
    if (entity.phone) return entity.phone;
    if (entity.email) return entity.email;
    if (entity.website) return entity.website;
    return '';
  }

  // Проверить, есть ли файлы
  static hasFiles(entity: BaseEntity): boolean {
    return entity.files.length > 0;
  }

  // Проверить, есть ли аудиофайлы
  static hasAudio(entity: BaseEntity): boolean {
    if (entity.audios && entity.audios.length > 0) return true;
    return entity.files.some(file => file.type.startsWith('audio'));
  }

  // Проверить, есть ли видеофайлы
  static hasVideo(entity: BaseEntity): boolean {
    if (entity.videos && entity.videos.length > 0) return true;
    return entity.files.some(file => file.type.startsWith('video'));
  }

  // Проверить, есть ли изображения
  static hasImages(entity: BaseEntity): boolean {
    if (entity.images && entity.images.length > 0) return true;
    return entity.files.some(file => file.type.startsWith('image'));
  }

  // Получить рейтинг в виде строки
  static getRatingString(entity: BaseEntity): string {
    return entity.rating > 0 ? entity.rating.toFixed(1) : 'Нет оценок';
  }

  // Получить количество отзывов в виде строки
  static getReviewCountString(entity: BaseEntity): string {
    if (entity.reviewCount === 0) return 'Нет отзывов';
    if (entity.reviewCount === 1) return '1 отзыв';
    if (entity.reviewCount < 5) return `${entity.reviewCount} отзыва`;
    return `${entity.reviewCount} отзывов`;
  }

  // Получить теги как строку
  static getTagsString(entity: BaseEntity): string {
    return entity.tags.join(', ');
  }

  // Проверить, является ли сущность новой (создана менее 7 дней назад)
  static isNew(entity: BaseEntity): boolean {
    if (!entity.createdAt) return false;
    const createdDate = new Date(entity.createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays < 7;
  }

  // Проверить, была ли сущность недавно обновлена (менее 3 дней назад)
  static isRecentlyUpdated(entity: BaseEntity): boolean {
    if (!entity.updatedAt) return false;
    const updatedDate = new Date(entity.updatedAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - updatedDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays < 3;
  }

  // Получить базовые поля для JSON
  static getBaseJsonFields(entity: BaseEntity): Record<string, any> {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      address: BaseEntityUtils.parseAddress(entity.address),
      rating: entity.rating,
      reviewCount: entity.reviewCount,
      isPopular: entity.isPopular,
      phone: entity.phone,
      email: entity.email,
      website: entity.website,
      latitude: entity.latitude,
      longitude: entity.longitude,
      tags: entity.tags,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
