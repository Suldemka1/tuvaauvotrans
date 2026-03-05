import { create } from 'zustand';
import { Booking, BookingItem, BookingType, BookingStatus } from '@/models';
import { BaseHttpClient } from './baseStore';

// Расширенный интерфейс для бронирований
export interface BookingStore {
  items: Booking[];
  selectedItem: Booking | null;
  isLoading: boolean;
  error: string | null;
  setItems: (items: Booking[]) => void;
  addItem: (item: Booking) => void;
  updateItem: (id: string, item: Booking) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  // Дополнительные состояния
  searchQuery: string;
  filteredItems: Booking[];
  activeItems: Booking[];
  upcomingItems: Booking[];
  statistics: any;
  
  // Дополнительные действия
  setSearchQuery: (query: string) => void;
  getActiveBookings: () => Promise<Booking[]>;
  getUpcomingBookings: () => Promise<Booking[]>;
  getBookingsByStatus: (status: BookingStatus) => Promise<Booking[]>;
  cancelBooking: (bookingId: string, reason: string, notes?: string) => Promise<boolean>;
  createHotelBooking: (bookingData: any) => Promise<Booking>;
  createRestaurantBooking: (bookingData: any) => Promise<Booking>;
  createEventBooking: (bookingData: any) => Promise<Booking>;
  getBookingStatistics: () => Promise<any>;
}

// Создание стора для бронирований
export const useBookingStore = create<BookingStore>((set, get) => ({

  items: [],
  selectedItem: null,
  isLoading: false,
  error: null,

  setItems: (items: Booking[]) => set({ items }),
  addItem: (item: Booking) => set((state) => ({ items: [item, ...state.items] })),
  updateItem: (id: string, item: Booking) => set((state) => ({ items: state.items.map((it) => (it.id === id ? item : it)) })),
  removeItem: (id: string) => set((state) => ({ items: state.items.filter((it) => it.id !== id) })),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error }),
  
  // Дополнительные состояния
  searchQuery: '',
  filteredItems: [],
  activeItems: [],
  upcomingItems: [],
  statistics: {},
  
  // Дополнительные действия
  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
    const { items } = get();
    const filtered = items.filter(item =>
      item.id.toLowerCase().includes(query.toLowerCase()) ||
      item.items.some(item => 
        item.entityTitle.toLowerCase().includes(query.toLowerCase())
      )
    );
    set({ filteredItems: filtered });
  },
  
  getActiveBookings: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ bookings: Booking[] }>('/bookings');
      const activeItems = response.bookings.filter(item => item.status === BookingStatus.CONFIRMED);
      
      set({ activeItems });
      return activeItems;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки активных бронирований';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getUpcomingBookings: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ bookings: Booking[] }>(
        '/bookings',
        { upcoming_only: 'true' }
      );
      
      set({ upcomingItems: response.bookings });
      return response.bookings;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки предстоящих бронирований';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getBookingsByStatus: async (status: BookingStatus) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ bookings: Booking[] }>('/bookings');
      const filteredItems = response.bookings.filter(item => item.status === status);
      
      return filteredItems;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки бронирований';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  cancelBooking: async (bookingId: string, reason: string, notes?: string) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      // В REST API бэкенда пока нет метода для отмены бронирования
      // Можно реализовать через изменение статуса
      console.log(`Отмена бронирования ${bookingId} - функция пока не реализована в бэкенде`);
      
      return false;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка отмены бронирования';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  createHotelBooking: async (bookingData: any) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const bookingItem: BookingItem = {
        id: `item_${Date.now()}`,
        entityId: bookingData.hotelId,
        entityTitle: bookingData.hotelName,
        entityType: 'hotel',
        bookingType: BookingType.HOTEL,
        quantity: bookingData.roomsCount,
        pricePerUnit: 0.0,
        totalPrice: 0.0,
        notes: bookingData.roomType,
        specialRequests: bookingData.specialRequests,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const booking: Partial<Booking> = {
        type: BookingType.HOTEL,
        items: [bookingItem],
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        adultsCount: bookingData.adultsCount,
        childrenCount: bookingData.childrenCount || 0,
        specialRequests: bookingData.specialRequests,
        paymentMethod: bookingData.paymentMethod,
        status: BookingStatus.PENDING,
        totalAmount: 0.0,
        userId: bookingData.userId || '',
        userName: bookingData.userName || '',
        userEmail: bookingData.userEmail || '',
        userPhone: bookingData.userPhone,
        isConfirmed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await httpClient.post<Booking>('/bookings', booking);
      get().addItem(response);
      
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания бронирования отеля';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  createRestaurantBooking: async (bookingData: any) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const bookingItem: BookingItem = {
        id: `item_${Date.now()}`,
        entityId: bookingData.restaurantId,
        entityTitle: bookingData.restaurantName,
        entityType: 'restaurant',
        bookingType: BookingType.RESTAURANT,
        quantity: bookingData.guestsCount,
        pricePerUnit: 0.0,
        totalPrice: 0.0,
        specialRequests: bookingData.specialRequests,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const booking: Partial<Booking> = {
        type: BookingType.RESTAURANT,
        items: [bookingItem],
        checkInDate: bookingData.reservationDate,
        checkOutDate: bookingData.reservationDate,
        checkInTime: bookingData.reservationTime,
        adultsCount: bookingData.guestsCount,
        childrenCount: 0,
        specialRequests: bookingData.specialRequests,
        paymentMethod: bookingData.paymentMethod,
        status: BookingStatus.PENDING,
        totalAmount: 0.0,
        userId: bookingData.userId || '',
        userName: bookingData.userName || '',
        userEmail: bookingData.userEmail || '',
        userPhone: bookingData.userPhone,
        isConfirmed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await httpClient.post<Booking>('/bookings', booking);
      get().addItem(response);
      
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания бронирования ресторана';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  createEventBooking: async (bookingData: any) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const bookingItem: BookingItem = {
        id: `item_${Date.now()}`,
        entityId: bookingData.eventId,
        entityTitle: bookingData.eventName,
        entityType: 'event',
        bookingType: BookingType.EVENT,
        quantity: bookingData.ticketsCount,
        pricePerUnit: 0.0,
        totalPrice: 0.0,
        specialRequests: bookingData.specialRequests,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const today = new Date().toISOString().split('T')[0];
      const booking: Partial<Booking> = {
        type: BookingType.EVENT,
        items: [bookingItem],
        checkInDate: today,
        checkOutDate: today,
        adultsCount: bookingData.ticketsCount,
        childrenCount: 0,
        specialRequests: bookingData.specialRequests,
        paymentMethod: bookingData.paymentMethod,
        status: BookingStatus.PENDING,
        totalAmount: 0.0,
        userId: bookingData.userId || '',
        userName: bookingData.userName || '',
        userEmail: bookingData.userEmail || '',
        userPhone: bookingData.userPhone,
        isConfirmed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await httpClient.post<Booking>('/bookings', booking);
      get().addItem(response);
      
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания бронирования события';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getBookingStatistics: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ bookings: Booking[] }>('/bookings');
      const bookings = response.bookings;
      
      const statistics = {
        total_bookings: bookings.length,
        confirmed_bookings: bookings.filter(b => b.status === BookingStatus.CONFIRMED).length,
        pending_bookings: bookings.filter(b => b.status === BookingStatus.PENDING).length,
        cancelled_bookings: bookings.filter(b => b.status === BookingStatus.CANCELLED).length,
      };
      
      set({ statistics });
      return statistics;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки статистики';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

// Хук для работы с API бронирований
export const useBookingApi = () => {
  const store = useBookingStore();
  const httpClient = new BaseHttpClient();
  
  return {
    // Специфичные методы для бронирований
    fetchAll: () => {
      const httpClient = new BaseHttpClient();
      return httpClient.get<{ bookings: Booking[] }>('/bookings').then(response => response.bookings);
    },
    fetchById: (id: string) => {
      const httpClient = new BaseHttpClient();
      return httpClient.get<Booking>(`/bookings/${id}`);
    },
    getActive: () => store.getActiveBookings(),
    getUpcoming: () => store.getUpcomingBookings(),
    getByStatus: (status: BookingStatus) => store.getBookingsByStatus(status),
    cancel: (bookingId: string, reason: string, notes?: string) => 
      store.cancelBooking(bookingId, reason, notes),
    createHotel: (bookingData: any) => store.createHotelBooking(bookingData),
    createRestaurant: (bookingData: any) => store.createRestaurantBooking(bookingData),
    createEvent: (bookingData: any) => store.createEventBooking(bookingData),
    getStatistics: () => store.getBookingStatistics(),
  };
};
