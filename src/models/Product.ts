import { BaseEntity } from './BaseEntity';
import { AudioGuide } from './AudioGuide';

export enum ProductCategory {
  AUDIO = 'audio',
  HOTEL = 'hotel',
  RESTAURANT = 'restaurant',
  SHOP = 'shop',
  EVENT = 'event',
  CULTURAL_PLACE = 'cultural_place',
}

export interface Product extends BaseEntity {
  category: ProductCategory;
  price: number;
  availability: boolean;
  audioGuideId?: string;
  audioGuide?: AudioGuide;
}

export class ProductModel {
  static fromJson(json: any): Product {
    return {
      id: json.id || '',
      name: json.name || '',
      description: json.description || '',
      address: json.address || '',
      location: json.location,
      rating: parseFloat(json.rating) || 0,
      reviewCount: parseInt(json.reviewCount || json.review_count) || 0,
      isPopular: Boolean(json.isPopular ?? json.is_active ?? true),
      phone: json.phone,
      email: json.email,
      website: json.website,
      latitude: json.latitude ? parseFloat(json.latitude) : undefined,
      longitude: json.longitude ? parseFloat(json.longitude) : undefined,
      tags: Array.isArray(json.tags) ? json.tags : [],
      files: json.files ? (Array.isArray(json.files) ? json.files : []) : [],
      createdAt: json.createdAt || json.created_at || '',
      updatedAt: json.updatedAt || json.updated_at || '',
      category: ProductModel.parseCategory(json.category),
      price: parseFloat(json.price) || 0,
      availability: Boolean(json.availability ?? true),
      audioGuideId: json.audioGuideId || json.audio_guide_id,
      audioGuide: json.audioGuide ? (json.audioGuide.id ? json.audioGuide : undefined) : undefined,
    };
  }

  static fromList(jsonList: any[]): Product[] {
    return jsonList.map(json => ProductModel.fromJson(json));
  }

  static toJson(product: Product): Record<string, any> {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      availability: product.availability,
      audioGuideId: product.audioGuideId,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private static parseCategory(category: any): ProductCategory {
    if (typeof category === 'string') {
      switch (category.toLowerCase()) {
        case 'audio': return ProductCategory.AUDIO;
        case 'hotel': return ProductCategory.HOTEL;
        case 'restaurant': return ProductCategory.RESTAURANT;
        case 'shop': return ProductCategory.SHOP;
        case 'event': return ProductCategory.EVENT;
        case 'cultural_place': return ProductCategory.CULTURAL_PLACE;
        default: return ProductCategory.AUDIO;
      }
    }
    return ProductCategory.AUDIO;
  }

  static formatPrice(product: Product): string {
    return `${Math.round(product.price)}₽`;
  }

  static getCategoryText(product: Product): string {
    const categories: Record<ProductCategory, string> = {
      [ProductCategory.AUDIO]: 'Аудиогид',
      [ProductCategory.HOTEL]: 'Отель',
      [ProductCategory.RESTAURANT]: 'Ресторан',
      [ProductCategory.SHOP]: 'Магазин',
      [ProductCategory.EVENT]: 'Событие',
      [ProductCategory.CULTURAL_PLACE]: 'Культурное место',
    };
    
    return categories[product.category] || product.category;
  }

  static getCategoryIcon(product: Product): string {
    const icons: Record<ProductCategory, string> = {
      [ProductCategory.AUDIO]: '🎵',
      [ProductCategory.HOTEL]: '🏨',
      [ProductCategory.RESTAURANT]: '🍽️',
      [ProductCategory.SHOP]: '🛍️',
      [ProductCategory.EVENT]: '🎉',
      [ProductCategory.CULTURAL_PLACE]: '🏛️',
    };
    
    return icons[product.category] || '📦';
  }

  static isAvailable(product: Product): boolean {
    return product.availability && product.isPopular;
  }

  static hasAudioGuide(product: Product): boolean {
    return product.category === ProductCategory.AUDIO && !!product.audioGuideId;
  }

  static getRelatedEntityName(product: Product): string {
    if (product.audioGuide) {
      return product.audioGuide.name;
    }
    return 'Не связан';
  }
}

