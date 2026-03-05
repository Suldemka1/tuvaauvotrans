// Перечисления для бронирований
export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  NO_SHOW = 'noShow',
  REFUNDED = 'refunded',
}

export enum BookingType {
  HOTEL = 'hotel',
  RESTAURANT = 'restaurant',
  EVENT = 'event',
  TOUR = 'tour',
  ACTIVITY = 'activity',
}

// Интерфейс для адреса
export interface Address {
  id: string;
  city: string;
  street: string;
  building: string;
  postalCode: string;
  coordinates: string;
  region: string;
  country: string;
}

// Интерфейс для элемента бронирования
export interface BookingItem {
  id: string;
  entityId: string;
  entityTitle: string;
  entityType: string;
  bookingType: BookingType;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  notes?: string;
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
}

// Интерфейс для бронирования
export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  status: BookingStatus;
  type: BookingType;
  items: BookingItem[];
  totalAmount: number;
  checkInDate: string;
  checkOutDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  adultsCount: number;
  childrenCount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  transactionId?: string;
  specialRequests?: string;
  cancellationPolicy?: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  billingAddress?: Address;
  emergencyContact?: string;
  isConfirmed: boolean;
  confirmationNumber?: string;
  bookingReference?: string;
}

// Класс для работы с бронированиями
export class BookingModel {
  // Создание из JSON
  static fromJson(json: any): Booking {
    return {
      id: json.id || '',
      userId: json.user_id || '',
      userName: json.user_name || '',
      userEmail: json.user_email || '',
      userPhone: json.user_phone,
      status: BookingModel.parseBookingStatus(json.status),
      type: BookingModel.parseBookingType(json.type),
      items: Array.isArray(json.items) 
        ? json.items.map((item: any) => BookingItemModel.fromJson(item))
        : [],
      totalAmount: parseFloat(json.total_amount) || 0.0,
      checkInDate: json.check_in_date || '',
      checkOutDate: json.check_out_date || '',
      checkInTime: json.check_in_time,
      checkOutTime: json.check_out_time,
      adultsCount: parseInt(json.adults_count) || 0,
      childrenCount: parseInt(json.children_count) || 0,
      paymentMethod: json.payment_method,
      paymentStatus: json.payment_status,
      transactionId: json.transaction_id,
      specialRequests: json.special_requests,
      cancellationPolicy: json.cancellation_policy,
      createdAt: json.createdAt || json.created_at || '',
      updatedAt: json.updatedAt || json.updated_at || '',
      cancelledAt: json.cancelled_at,
      billingAddress: json.billing_address 
        ? AddressModel.fromJson(json.billing_address)
        : undefined,
      emergencyContact: json.emergency_contact,
      isConfirmed: Boolean(json.is_confirmed),
      confirmationNumber: json.confirmation_number,
      bookingReference: json.booking_reference,
    };
  }

  // Создание из списка JSON
  static fromList(jsonList: any[]): Booking[] {
    return jsonList.map(json => BookingModel.fromJson(json));
  }

  // Сериализация в JSON
  static toJson(booking: Booking): Record<string, any> {
    return {
      id: booking.id,
      user_id: booking.userId,
      user_name: booking.userName,
      user_email: booking.userEmail,
      user_phone: booking.userPhone,
      status: booking.status,
      type: booking.type,
      items: booking.items.map(item => BookingItemModel.toJson(item)),
      total_amount: booking.totalAmount,
      check_in_date: booking.checkInDate,
      check_out_date: booking.checkOutDate,
      check_in_time: booking.checkInTime,
      check_out_time: booking.checkOutTime,
      adults_count: booking.adultsCount,
      children_count: booking.childrenCount,
      payment_method: booking.paymentMethod,
      payment_status: booking.paymentStatus,
      transaction_id: booking.transactionId,
      special_requests: booking.specialRequests,
      cancellation_policy: booking.cancellationPolicy,
      created_at: booking.createdAt,
      updated_at: booking.updatedAt,
      cancelled_at: booking.cancelledAt,
      billing_address: booking.billingAddress ? AddressModel.toJson(booking.billingAddress) : undefined,
      emergency_contact: booking.emergencyContact,
      is_confirmed: booking.isConfirmed,
      confirmation_number: booking.confirmationNumber,
      booking_reference: booking.bookingReference,
    };
  }

  // Создание копии с обновленными полями
  static copyWith(booking: Booking, updates: Partial<Booking>): Booking {
    return {
      ...booking,
      ...updates,
    };
  }

  // Парсинг статуса бронирования
  private static parseBookingStatus(status: any): BookingStatus {
    if (typeof status === 'string') {
      switch (status) {
        case 'pending': return BookingStatus.PENDING;
        case 'confirmed': return BookingStatus.CONFIRMED;
        case 'cancelled': return BookingStatus.CANCELLED;
        case 'completed': return BookingStatus.COMPLETED;
        case 'noShow': return BookingStatus.NO_SHOW;
        case 'refunded': return BookingStatus.REFUNDED;
        default: return BookingStatus.PENDING;
      }
    }
    return BookingStatus.PENDING;
  }

  // Парсинг типа бронирования
  private static parseBookingType(type: any): BookingType {
    if (typeof type === 'string') {
      switch (type) {
        case 'hotel': return BookingType.HOTEL;
        case 'restaurant': return BookingType.RESTAURANT;
        case 'event': return BookingType.EVENT;
        case 'tour': return BookingType.TOUR;
        case 'activity': return BookingType.ACTIVITY;
        default: return BookingType.HOTEL;
      }
    }
    return BookingType.HOTEL;
  }

  // Дополнительные методы для бронирований
  static isActive(booking: Booking): boolean {
    return booking.status === BookingStatus.CONFIRMED;
  }

  static isPending(booking: Booking): boolean {
    return booking.status === BookingStatus.PENDING;
  }

  static isCancelled(booking: Booking): boolean {
    return booking.status === BookingStatus.CANCELLED;
  }

  static isCompleted(booking: Booking): boolean {
    return booking.status === BookingStatus.COMPLETED;
  }

  static getStatusText(booking: Booking): string {
    switch (booking.status) {
      case BookingStatus.PENDING:
        return 'Ожидает подтверждения';
      case BookingStatus.CONFIRMED:
        return 'Подтверждено';
      case BookingStatus.CANCELLED:
        return 'Отменено';
      case BookingStatus.COMPLETED:
        return 'Завершено';
      case BookingStatus.NO_SHOW:
        return 'Не явился';
      case BookingStatus.REFUNDED:
        return 'Возвращено';
      default:
        return 'Неизвестно';
    }
  }

  static getStatusColor(booking: Booking): string {
    switch (booking.status) {
      case BookingStatus.PENDING:
        return '#FF9800';
      case BookingStatus.CONFIRMED:
        return '#4CAF50';
      case BookingStatus.CANCELLED:
        return '#F44336';
      case BookingStatus.COMPLETED:
        return '#2196F3';
      case BookingStatus.NO_SHOW:
        return '#9E9E9E';
      case BookingStatus.REFUNDED:
        return '#9C27B0';
      default:
        return '#9E9E9E';
    }
  }

  static getTypeText(booking: Booking): string {
    switch (booking.type) {
      case BookingType.HOTEL:
        return 'Отель';
      case BookingType.RESTAURANT:
        return 'Ресторан';
      case BookingType.EVENT:
        return 'Событие';
      case BookingType.TOUR:
        return 'Экскурсия';
      case BookingType.ACTIVITY:
        return 'Активность';
      default:
        return 'Неизвестно';
    }
  }

  static getTypeIcon(booking: Booking): string {
    switch (booking.type) {
      case BookingType.HOTEL:
        return '🏨';
      case BookingType.RESTAURANT:
        return '🍽️';
      case BookingType.EVENT:
        return '🎉';
      case BookingType.TOUR:
        return '🗺️';
      case BookingType.ACTIVITY:
        return '🎯';
      default:
        return '📋';
    }
  }

  static getTypeColor(booking: Booking): string {
    switch (booking.type) {
      case BookingType.HOTEL:
        return '#2196F3';
      case BookingType.RESTAURANT:
        return '#FF9800';
      case BookingType.EVENT:
        return '#9C27B0';
      case BookingType.TOUR:
        return '#4CAF50';
      case BookingType.ACTIVITY:
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  }

  static formatTotalAmount(booking: Booking): string {
    return `${Math.round(booking.totalAmount)}₽`;
  }

  static getCheckInOutDates(booking: Booking): string {
    return `${booking.checkInDate} - ${booking.checkOutDate}`;
  }

  static getCheckInOutTimes(booking: Booking): string {
    if (booking.checkInTime && booking.checkOutTime) {
      return `${booking.checkInTime} - ${booking.checkOutTime}`;
    }
    return '';
  }

  static getGuestsCount(booking: Booking): string {
    if (booking.childrenCount > 0) {
      return `${booking.adultsCount} взрослых, ${booking.childrenCount} детей`;
    }
    return `${booking.adultsCount} взрослых`;
  }

  static getItemsCount(booking: Booking): number {
    return booking.items.length;
  }

  static getItemsText(booking: Booking): string {
    return booking.items.map(item => item.entityTitle).join(', ');
  }

  static getPaymentMethodText(booking: Booking): string {
    if (!booking.paymentMethod) return 'Не указан';
    
    switch (booking.paymentMethod.toLowerCase()) {
      case 'card': return 'Банковская карта';
      case 'cash': return 'Наличные';
      case 'transfer': return 'Банковский перевод';
      case 'online': return 'Онлайн оплата';
      default: return booking.paymentMethod;
    }
  }

  static getPaymentStatusText(booking: Booking): string {
    if (!booking.paymentStatus) return 'Не указан';
    
    switch (booking.paymentStatus.toLowerCase()) {
      case 'pending': return 'Ожидает оплаты';
      case 'paid': return 'Оплачено';
      case 'failed': return 'Ошибка оплаты';
      case 'refunded': return 'Возвращено';
      default: return booking.paymentStatus;
    }
  }

  static getPaymentStatusColor(booking: Booking): string {
    if (!booking.paymentStatus) return '#9E9E9E';
    
    switch (booking.paymentStatus.toLowerCase()) {
      case 'pending': return '#FF9800';
      case 'paid': return '#4CAF50';
      case 'failed': return '#F44336';
      case 'refunded': return '#9C27B0';
      default: return '#9E9E9E';
    }
  }

  static getConfirmationInfo(booking: Booking): string {
    if (booking.confirmationNumber) {
      return `№ ${booking.confirmationNumber}`;
    }
    if (booking.bookingReference) {
      return `Ref: ${booking.bookingReference}`;
    }
    return 'Номер не присвоен';
  }

  static getDuration(booking: Booking): string {
    try {
      const checkIn = new Date(booking.checkInDate);
      const checkOut = new Date(booking.checkOutDate);
      const diffTime = checkOut.getTime() - checkIn.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        return '1 день';
      } else if (diffDays < 5) {
        return `${diffDays} дня`;
      } else {
        return `${diffDays} дней`;
      }
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static isUpcoming(booking: Booking): boolean {
    try {
      const checkIn = new Date(booking.checkInDate);
      const now = new Date();
      return checkIn > now;
    } catch (e) {
      return false;
    }
  }

  static isPast(booking: Booking): boolean {
    try {
      const checkOut = new Date(booking.checkOutDate);
      const now = new Date();
      return checkOut < now;
    } catch (e) {
      return false;
    }
  }

  static isCurrent(booking: Booking): boolean {
    try {
      const checkIn = new Date(booking.checkInDate);
      const checkOut = new Date(booking.checkOutDate);
      const now = new Date();
      return checkIn <= now && now <= checkOut;
    } catch (e) {
      return false;
    }
  }

  static getTimeStatus(booking: Booking): string {
    if (BookingModel.isUpcoming(booking)) {
      return 'Предстоящее';
    } else if (BookingModel.isCurrent(booking)) {
      return 'Текущее';
    } else if (BookingModel.isPast(booking)) {
      return 'Прошедшее';
    } else {
      return 'Неизвестно';
    }
  }

  static getTimeStatusColor(booking: Booking): string {
    if (BookingModel.isUpcoming(booking)) {
      return '#4CAF50';
    } else if (BookingModel.isCurrent(booking)) {
      return '#FF9800';
    } else if (BookingModel.isPast(booking)) {
      return '#9E9E9E';
    } else {
      return '#9E9E9E';
    }
  }
}

// Класс для работы с элементами бронирования
export class BookingItemModel {
  // Создание из JSON
  static fromJson(json: any): BookingItem {
    return {
      id: json.id || '',
      entityId: json.entity_id || '',
      entityTitle: json.entity_title || '',
      entityType: json.entity_type || '',
      bookingType: json.booking_type || 'general',
      quantity: parseInt(json.quantity) || 0,
      pricePerUnit: parseFloat(json.price_per_unit) || 0.0,
      totalPrice: parseFloat(json.total_price) || 0.0,
      notes: json.notes,
      specialRequests: json.special_requests,
      createdAt: json.createdAt || json.created_at || '',
      updatedAt: json.updatedAt || json.updated_at || '',
    };
  }

  // Сериализация в JSON
  static toJson(bookingItem: BookingItem): Record<string, any> {
    return {
      id: bookingItem.id,
      entity_id: bookingItem.entityId,
      entity_title: bookingItem.entityTitle,
      entity_type: bookingItem.entityType,
      booking_type: bookingItem.bookingType,
      quantity: bookingItem.quantity,
      price_per_unit: bookingItem.pricePerUnit,
      total_price: bookingItem.totalPrice,
      notes: bookingItem.notes,
      special_requests: bookingItem.specialRequests,
      created_at: bookingItem.createdAt,
      updated_at: bookingItem.updatedAt,
    };
  }

  // Создание копии с обновленными полями
  static copyWith(bookingItem: BookingItem, updates: Partial<BookingItem>): BookingItem {
    return {
      ...bookingItem,
      ...updates,
    };
  }

  // Дополнительные методы для элементов бронирования
  static formatPricePerUnit(bookingItem: BookingItem): string {
    return `${Math.round(bookingItem.pricePerUnit)}₽`;
  }

  static formatTotalPrice(bookingItem: BookingItem): string {
    return `${Math.round(bookingItem.totalPrice)}₽`;
  }

  static getQuantityText(bookingItem: BookingItem): string {
    if (bookingItem.quantity === 1) {
      return '1 шт.';
    } else if (bookingItem.quantity < 5) {
      return `${bookingItem.quantity} шт.`;
    } else {
      return `${bookingItem.quantity} шт.`;
    }
  }

  static getEntityTypeText(bookingItem: BookingItem): string {
    switch (bookingItem.entityType) {
      case 'hotel': return 'Отель';
      case 'restaurant': return 'Ресторан';
      case 'event': return 'Событие';
      case 'attraction': return 'Достопримечательность';
      case 'tour': return 'Экскурсия';
      case 'activity': return 'Активность';
      default: return bookingItem.entityType;
    }
  }

  static getBookingTypeText(bookingItem: BookingItem): string {
    switch (bookingItem.bookingType) {
      case BookingType.HOTEL: return 'Отель';
      case BookingType.RESTAURANT: return 'Ресторан';
      case BookingType.EVENT: return 'Событие';
      case BookingType.TOUR: return 'Экскурсия';
      case BookingType.ACTIVITY: return 'Активность';
      default: return 'Неизвестно';
    }
  }

  static getBookingTypeIcon(bookingItem: BookingItem): string {
    switch (bookingItem.bookingType) {
      case BookingType.HOTEL: return '🏨';
      case BookingType.RESTAURANT: return '🍽️';
      case BookingType.EVENT: return '🎉';
      case BookingType.TOUR: return '🗺️';
      case BookingType.ACTIVITY: return '🎯';
      default: return '📋';
    }
  }

  static getBookingTypeColor(bookingItem: BookingItem): string {
    switch (bookingItem.bookingType) {
      case BookingType.HOTEL: return '#2196F3';
      case BookingType.RESTAURANT: return '#FF9800';
      case BookingType.EVENT: return '#9C27B0';
      case BookingType.TOUR: return '#4CAF50';
      case BookingType.ACTIVITY: return '#F44336';
      default: return '#9E9E9E';
    }
  }

  static hasNotes(bookingItem: BookingItem): boolean {
    return !!(bookingItem.notes && bookingItem.notes.trim());
  }

  static hasSpecialRequests(bookingItem: BookingItem): boolean {
    return !!(bookingItem.specialRequests && bookingItem.specialRequests.trim());
  }

  static getNotesText(bookingItem: BookingItem): string {
    return bookingItem.notes || '';
  }

  static getSpecialRequestsText(bookingItem: BookingItem): string {
    return bookingItem.specialRequests || '';
  }

  static getItemSummary(bookingItem: BookingItem): string {
    return `${bookingItem.entityTitle} (${BookingItemModel.getQuantityText(bookingItem)}) - ${BookingItemModel.formatTotalPrice(bookingItem)}`;
  }
}

// Класс для работы с адресами
export class AddressModel {
  // Создание из JSON
  static fromJson(json: any): Address {
    return {
      id: json.id || '',
      city: json.city || '',
      street: json.street || '',
      building: json.building || '',
      postalCode: json.postal_code || '',
      coordinates: json.coordinates || '',
      region: json.region || '',
      country: json.country || '',
    };
  }

  // Сериализация в JSON
  static toJson(address: Address): Record<string, any> {
    return {
      id: address.id,
      city: address.city,
      street: address.street,
      building: address.building,
      postal_code: address.postalCode,
      coordinates: address.coordinates,
      region: address.region,
      country: address.country,
    };
  }

  // Создание копии с обновленными полями
  static copyWith(address: Address, updates: Partial<Address>): Address {
    return {
      ...address,
      ...updates,
    };
  }

  // Дополнительные методы для адресов
  static getFullAddress(address: Address): string {
    return `${address.street}, ${address.building}, ${address.city}, ${address.region}, ${address.country}`;
  }

  static getShortAddress(address: Address): string {
    return `${address.city}, ${address.street}`;
  }

  static getCityRegion(address: Address): string {
    return `${address.city}, ${address.region}`;
  }

  static hasCoordinates(address: Address): boolean {
    return !!(address.coordinates && address.coordinates.trim());
  }

  static getCoordinates(address: Address): string {
    return address.coordinates || '';
  }

  static getPostalCode(address: Address): string {
    return address.postalCode || '';
  }

  static hasPostalCode(address: Address): boolean {
    return !!(address.postalCode && address.postalCode.trim());
  }

  static getCountry(address: Address): string {
    return address.country || '';
  }

  static getRegion(address: Address): string {
    return address.region || '';
  }

  static getCity(address: Address): string {
    return address.city || '';
  }

  static getStreet(address: Address): string {
    return address.street || '';
  }

  static getBuilding(address: Address): string {
    return address.building || '';
  }

  static isValid(address: Address): boolean {
    return !!(address.city && address.street && address.building);
  }

  static getAddressParts(address: Address): string[] {
    return [address.street, address.building, address.city, address.region, address.country]
      .filter(part => part && part.trim());
  }

  static getAddressPartsText(address: Address, separator: string = ', '): string {
    return AddressModel.getAddressParts(address).join(separator);
  }
}
