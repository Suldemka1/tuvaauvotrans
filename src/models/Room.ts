export enum RoomType {
  SINGLE = 'single',
  DOUBLE = 'double',
  TWIN = 'twin',
  TRIPLE = 'triple',
  QUAD = 'quad',
  SUITE = 'suite',
  FAMILY = 'family',
}

export enum RoomStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  MAINTENANCE = 'maintenance',
  OUT_OF_ORDER = 'out_of_order',
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  hotelId: string;
  type: RoomType;
  maxOccupancy: number;
  bedCount: number;
  bedType?: string;
  pricePerNight: number;
  pricePerWeek?: number;
  pricePerMonth?: number;
  roomCount: number;
  isActive: boolean;
  status: RoomStatus;
  hasWifi: boolean;
  hasTv: boolean;
  hasMinibar: boolean;
  hasAirConditioning: boolean;
  hasBalcony: boolean;
  hasBathroom: boolean;
  hasKitchen: boolean;
  hasJacuzzi: boolean;
  area?: number;
  floor?: string;
  roomNumber?: string;
  coverId?: string;
  amenities?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RoomCreateInput {
  name: string;
  description?: string;
  type?: RoomType;
  maxOccupancy: number;
  bedCount: number;
  bedType?: string;
  pricePerNight: number;
  pricePerWeek?: number;
  pricePerMonth?: number;
  roomCount: number;
  isActive?: boolean;
  status?: RoomStatus;
  hasWifi?: boolean;
  hasTv?: boolean;
  hasMinibar?: boolean;
  hasAirConditioning?: boolean;
  hasBalcony?: boolean;
  hasBathroom?: boolean;
  hasKitchen?: boolean;
  hasJacuzzi?: boolean;
  area?: number;
  floor?: string;
  roomNumber?: string;
  coverId?: string;
  amenities?: string[];
}

export class RoomModel {
  static fromJson(json: any): Room {
    return {
      id: json.id || '',
      name: json.name || '',
      description: json.description,
      hotelId: json.hotelId || json.hotel_id || '',
      type: RoomModel.parseRoomType(json.type),
      maxOccupancy: parseInt(json.maxOccupancy || json.max_occupancy) || 1,
      bedCount: parseInt(json.bedCount || json.bed_count) || 1,
      bedType: json.bedType || json.bed_type,
      pricePerNight: parseFloat(json.pricePerNight || json.price_per_night) || 0,
      pricePerWeek: json.pricePerWeek || json.price_per_week ? parseFloat(json.pricePerWeek || json.price_per_week) : undefined,
      pricePerMonth: json.pricePerMonth || json.price_per_month ? parseFloat(json.pricePerMonth || json.price_per_month) : undefined,
      roomCount: parseInt(json.roomCount || json.room_count) || 1,
      isActive: Boolean(json.isActive ?? json.is_active ?? true),
      status: RoomModel.parseRoomStatus(json.status),
      hasWifi: Boolean(json.hasWifi ?? json.has_wifi ?? false),
      hasTv: Boolean(json.hasTv ?? json.has_tv ?? false),
      hasMinibar: Boolean(json.hasMinibar ?? json.has_minibar ?? false),
      hasAirConditioning: Boolean(json.hasAirConditioning ?? json.has_air_conditioning ?? false),
      hasBalcony: Boolean(json.hasBalcony ?? json.has_balcony ?? false),
      hasBathroom: Boolean(json.hasBathroom ?? json.has_bathroom ?? false),
      hasKitchen: Boolean(json.hasKitchen ?? json.has_kitchen ?? false),
      hasJacuzzi: Boolean(json.hasJacuzzi ?? json.has_jacuzzi ?? false),
      area: json.area ? parseFloat(json.area) : undefined,
      floor: json.floor,
      roomNumber: json.roomNumber || json.room_number,
      coverId: json.coverId || json.cover_id,
      amenities: Array.isArray(json.amenities) ? json.amenities : [],
      createdAt: json.createdAt || json.created_at || '',
      updatedAt: json.updatedAt || json.updated_at || '',
    };
  }

  static fromList(jsonList: any[]): Room[] {
    return jsonList.map(json => RoomModel.fromJson(json));
  }

  static toJson(room: Room | RoomCreateInput): Record<string, any> {
    return {
      name: room.name,
      description: room.description,
      type: room.type || RoomType.DOUBLE,
      maxOccupancy: room.maxOccupancy,
      bedCount: room.bedCount,
      bedType: room.bedType,
      pricePerNight: room.pricePerNight,
      pricePerWeek: room.pricePerWeek,
      pricePerMonth: room.pricePerMonth,
      roomCount: room.roomCount,
      isActive: room.isActive ?? true,
      status: 'status' in room ? room.status : RoomStatus.AVAILABLE,
      hasWifi: room.hasWifi ?? false,
      hasTv: room.hasTv ?? false,
      hasMinibar: room.hasMinibar ?? false,
      hasAirConditioning: room.hasAirConditioning ?? false,
      hasBalcony: room.hasBalcony ?? false,
      hasBathroom: room.hasBathroom ?? false,
      hasKitchen: room.hasKitchen ?? false,
      hasJacuzzi: room.hasJacuzzi ?? false,
      area: room.area,
      floor: room.floor,
      roomNumber: room.roomNumber,
      coverId: room.coverId,
      amenities: room.amenities || [],
    };
  }

  private static parseRoomType(type: any): RoomType {
    if (typeof type === 'string') {
      switch (type.toLowerCase()) {
        case 'single': return RoomType.SINGLE;
        case 'double': return RoomType.DOUBLE;
        case 'twin': return RoomType.TWIN;
        case 'triple': return RoomType.TRIPLE;
        case 'quad': return RoomType.QUAD;
        case 'suite': return RoomType.SUITE;
        case 'family': return RoomType.FAMILY;
        default: return RoomType.DOUBLE;
      }
    }
    return RoomType.DOUBLE;
  }

  private static parseRoomStatus(status: any): RoomStatus {
    if (typeof status === 'string') {
      switch (status.toLowerCase()) {
        case 'available': return RoomStatus.AVAILABLE;
        case 'occupied': return RoomStatus.OCCUPIED;
        case 'maintenance': return RoomStatus.MAINTENANCE;
        case 'out_of_order': return RoomStatus.OUT_OF_ORDER;
        default: return RoomStatus.AVAILABLE;
      }
    }
    return RoomStatus.AVAILABLE;
  }

  static getTypeText(room: Room): string {
    const types: Record<RoomType, string> = {
      [RoomType.SINGLE]: 'Одноместный',
      [RoomType.DOUBLE]: 'Двухместный',
      [RoomType.TWIN]: 'Две кровати',
      [RoomType.TRIPLE]: 'Трехместный',
      [RoomType.QUAD]: 'Четырехместный',
      [RoomType.SUITE]: 'Люкс',
      [RoomType.FAMILY]: 'Семейный',
    };
    return types[room.type] || room.type;
  }

  static getStatusText(room: Room): string {
    const statuses: Record<RoomStatus, string> = {
      [RoomStatus.AVAILABLE]: 'Доступен',
      [RoomStatus.OCCUPIED]: 'Занят',
      [RoomStatus.MAINTENANCE]: 'На обслуживании',
      [RoomStatus.OUT_OF_ORDER]: 'Вне обслуживания',
    };
    return statuses[room.status] || room.status;
  }

  static getStatusColor(room: Room): string {
    const colors: Record<RoomStatus, string> = {
      [RoomStatus.AVAILABLE]: '#4CAF50',
      [RoomStatus.OCCUPIED]: '#F44336',
      [RoomStatus.MAINTENANCE]: '#FF9800',
      [RoomStatus.OUT_OF_ORDER]: '#9E9E9E',
    };
    return colors[room.status] || '#9E9E9E';
  }

  static formatPrice(room: Room): string {
    return `${Math.round(room.pricePerNight)}₽/ночь`;
  }
}

