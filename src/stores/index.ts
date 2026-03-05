// Экспорт всех сторов
export { useEventStore, useEventApi } from './eventStore';
export { useNewsStore, useNewsApi } from './newsStore';
export { useBookingStore, useBookingApi } from './bookingStore';
export { useAudioGuideStore, useAudioGuideApi } from './audioGuideStore';
export { useProductStore, useProductApi } from './productStore';

// Экспорт базовых типов и утилит
export type { BaseEntity, LoadingState, ApiResponse, ListResponse, BaseStore } from './baseStore';
export { createBaseStore, BaseHttpClient, createApiHook, handleApiError } from './baseStore';

// Экспорт типов для бронирований
export type { Booking, BookingItem, BookingType, BookingStatus } from '@/models';
