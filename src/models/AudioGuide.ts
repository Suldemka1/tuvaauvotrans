import { BaseEntity, BaseEntityUtils, BaseEntityMethods } from './BaseEntity';
import { IAsset, FileModel } from './File';

export interface AudioGuide extends BaseEntity {
  language?: string;
  duration?: number;
  price: number;
  availability: boolean;
  category?: string;
  targetAudience?: string;
  difficulty?: string;
  location?: string;
  coordinates?: string;
  workingHours?: string;
  files: IAsset[];
  cover?: IAsset;
  coverId?: string;
  addressId?: string;
  contactId?: string;
}

export class AudioGuideModel {
  static fromJson(json: any): AudioGuide {
    const coordinates = BaseEntityUtils.parseCoordinates(json.coordinates);
    
    return {
      id: json.id || '',
      name: json.name || '',
      description: json.description || '',
      rating: parseFloat(json.rating) || 0,
      reviewCount: parseInt(json.reviewCount || json.review_count) || 0,
      isPopular: Boolean(json.isPopular ?? json.is_active ?? true),
      phone: json.phone,
      email: json.email,
      website: json.website,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      tags: Array.isArray(json.tags) ? json.tags : [],
      files: BaseEntityUtils.parseFiles(json.files || []),
      createdAt: BaseEntityUtils.parseDateTime(json.createdAt || json.created_at),
      updatedAt: BaseEntityUtils.parseDateTime(json.updatedAt || json.updated_at),
      location: json.location,
      language: json.language,
      duration: json.duration ? parseInt(json.duration) : undefined,
      price: parseFloat(json.price) || 0,
      availability: Boolean(json.availability ?? true),
      category: json.category,
      targetAudience: json.targetAudience || json.target_audience,
      difficulty: json.difficulty,
      coordinates: json.coordinates,
      workingHours: json.workingHours || json.working_hours,
      cover: json.cover ? BaseEntityUtils.parseCover(json.cover) : undefined,
      coverId: json.coverId || json.cover_id,
      addressId: json.addressId || json.address_id,
      contactId: json.contactId || json.contact_id,
    };
  }

  static fromList(jsonList: any[]): AudioGuide[] {
    return jsonList.map(json => AudioGuideModel.fromJson(json));
  }

  static toJson(audioGuide: AudioGuide): Record<string, any> {
    return {
      ...BaseEntityMethods.getBaseJsonFields(audioGuide),
      language: audioGuide.language,
      duration: audioGuide.duration,
      price: audioGuide.price,
      availability: audioGuide.availability,
      category: audioGuide.category,
      targetAudience: audioGuide.targetAudience,
      difficulty: audioGuide.difficulty,
      location: audioGuide.location,
      coordinates: audioGuide.coordinates,
      workingHours: audioGuide.workingHours,
      coverId: audioGuide.coverId,
      addressId: audioGuide.addressId,
      contactId: audioGuide.contactId,
    };
  }

  static formatPrice(audioGuide: AudioGuide): string {
    return `${Math.round(audioGuide.price)}₽`;
  }

  static formatDuration(audioGuide: AudioGuide): string {
    if (!audioGuide.duration) return 'Не указано';
    if (audioGuide.duration < 60) {
      return `${audioGuide.duration} мин.`;
    }
    const hours = Math.floor(audioGuide.duration / 60);
    const minutes = audioGuide.duration % 60;
    if (minutes === 0) {
      return `${hours} ч.`;
    }
    return `${hours} ч. ${minutes} мин.`;
  }

  static getCategoryText(audioGuide: AudioGuide): string {
    if (!audioGuide.category) return 'Без категории';
    
    const categories: Record<string, string> = {
      history: 'История',
      art: 'Искусство',
      nature: 'Природа',
      culture: 'Культура',
      religion: 'Религия',
      architecture: 'Архитектура',
    };
    
    return categories[audioGuide.category.toLowerCase()] || audioGuide.category;
  }

  static getDifficultyText(audioGuide: AudioGuide): string {
    if (!audioGuide.difficulty) return 'Не указано';
    
    const difficulties: Record<string, string> = {
      easy: 'Легкий',
      medium: 'Средний',
      hard: 'Сложный',
    };
    
    return difficulties[audioGuide.difficulty.toLowerCase()] || audioGuide.difficulty;
  }

  static getTargetAudienceText(audioGuide: AudioGuide): string {
    if (!audioGuide.targetAudience) return 'Все';
    
    const audiences: Record<string, string> = {
      adults: 'Взрослые',
      children: 'Дети',
      families: 'Семьи',
      seniors: 'Пожилые',
    };
    
    return audiences[audioGuide.targetAudience.toLowerCase()] || audioGuide.targetAudience;
  }

  static isAvailable(audioGuide: AudioGuide): boolean {
    return audioGuide.availability && audioGuide.isPopular;
  }

  static getLanguageText(audioGuide: AudioGuide): string {
    if (!audioGuide.language) return 'Не указан';
    
    const languages: Record<string, string> = {
      ru: 'Русский',
      en: 'Английский',
      mn: 'Монгольский',
      tyv: 'Тувинский',
    };
    
    return languages[audioGuide.language.toLowerCase()] || audioGuide.language.toUpperCase();
  }
}

