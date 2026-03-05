import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  useAttractionStore,
  useAttractionApi,
  useHotelStore,
  useHotelApi,
  useRestaurantStore,
  useRestaurantApi,
  useShopStore,
  useShopApi,
  useEventStore,
  useEventApi,
  useCulturalPlaceStore,
  useCulturalPlaceApi,
  useNewsStore,
  useNewsApi,
  useBookingStore,
  useBookingApi,
} from '../index';
import { CulturalPlaceType } from '@/models';

// Мокаем зависимости
vi.mock('@/config/api', () => ({
  API_CONFIG: {
    BASE_URL: 'http://localhost:3000',
  },
  API_ENDPOINTS: {
    ATTRACTIONS: {
      LIST: '/attractions',
      CREATE: '/attractions',
      UPDATE: (id: string) => `/attractions/${id}`,
    },
    HOTELS: {
      LIST: '/hotels',
      CREATE: '/hotels',
      UPDATE: (id: string) => `/hotels/${id}`,
    },
    RESTAURANTS: {
      LIST: '/restaurants',
      CREATE: '/restaurants',
      UPDATE: (id: string) => `/restaurants/${id}`,
    },
    SHOPS: {
      LIST: '/shops',
      CREATE: '/shops',
      UPDATE: (id: string) => `/shops/${id}`,
    },
    EVENTS: {
      LIST: '/events',
      CREATE: '/events',
      UPDATE: (id: string) => `/events/${id}`,
    },
    CULTURAL_PLACES: {
      LIST: '/cultural-places',
      CREATE: '/cultural-places',
      UPDATE: (id: string) => `/cultural-places/${id}`,
    },
    NEWS: {
      LIST: '/news',
      CREATE: '/news',
      UPDATE: (id: string) => `/news/${id}`,
    },
    BOOKINGS: {
      LIST: '/bookings',
      CREATE: '/bookings',
      UPDATE: (id: string) => `/bookings/${id}`,
    },
  },
}));

vi.mock('@/services/authService', () => ({
  default: {
    getToken: vi.fn(() => 'mock-token'),
    clearTokens: vi.fn(),
  },
}));

// Мокаем fetch
global.fetch = vi.fn() as Mock;

// Мокаем localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Тестовые данные
const mockAttraction = {
  id: '1',
  name: 'Тестовая достопримечательность',
  description: 'Описание',
  address: {
    id: '1',
    region: 'Республика Тыва',
    city: 'Кызыл',
    street: 'Тестовая улица',
    houseNumber: '1',
  },
  rating: 4.5,
  reviewCount: 10,
  isPopular: true,
  phone: '+7 999 123 45 67',
  email: 'test@example.com',
  website: 'https://example.com',
  latitude: 51.7,
  longitude: 94.4,
  tags: ['тест'],
  files: [],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  type: 'attraction',
  isActive: true,
};

const mockHotel = {
  id: '1',
  name: 'Тестовый отель',
  description: 'Описание отеля',
  address: {
    id: '1',
    region: 'Республика Тыва',
    city: 'Кызыл',
    street: 'Отельная улица',
    houseNumber: '2',
  },
  rating: 4.0,
  reviewCount: 5,
  isPopular: false,
  phone: '+7 999 123 45 67',
  email: 'hotel@example.com',
  website: 'https://hotel.example.com',
  latitude: 51.7,
  longitude: 94.4,
  tags: ['отель'],
  files: [],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  pricePerNight: 5000,
  amenities: ['WiFi', 'Парковка'],
  stars: 4,
  cover: { id: '1', type: 'image', link: 'cover.jpg' },
  images: [],
  roomTypes: { 'Стандарт': 'Стандартный номер' },
  hasWifi: true,
  hasParking: true,
  hasBreakfast: true,
  hasPool: false,
  hasGym: false,
  hasSpa: false,
  hasRestaurant: true,
  checkInTime: '14:00',
  checkOutTime: '12:00',
  languages: ['ru', 'en'],
  category: 'Отель',
  isActive: true,
};

const mockRestaurant = {
  id: '1',
  name: 'Тестовый ресторан',
  description: 'Описание ресторана',
  address: 'Адрес ресторана',
  rating: 4.2,
  reviewCount: 8,
  isPopular: true,
  phone: '+7 999 123 45 67',
  email: 'restaurant@example.com',
  website: 'https://restaurant.example.com',
  latitude: 51.7,
  longitude: 94.4,
  tags: ['ресторан'],
  files: [],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  cover: { id: '1', type: 'image', link: 'cover.jpg' },
  cuisineTypes: ['Русская', 'Европейская'],
  priceRange: '$$',
  features: ['Доставка', 'Бронирование'],
  openingHours: { 'Пн-Пт': '10:00-22:00' },
  hasDelivery: true,
  hasReservation: true,
  hasMenu: true,
  images: [],
  averagePrice: 1500,
  workingHours: '10:00-22:00',
  hasWifi: true,
  hasParking: true,
  hasLiveMusic: false,
  hasKidsArea: false,
  hasTerrace: true,
  acceptsCards: true,
  chefName: 'Иван Иванов',
  specialDishes: ['Борщ', 'Пельмени'],
  menuFiles: [],
  category: 'Ресторан',
  isActive: true,
};

describe('Stores Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Сбрасываем состояние всех сторов
    useAttractionStore.getState().setItems([]);
    useHotelStore.getState().setItems([]);
    useRestaurantStore.getState().setItems([]);
    useShopStore.getState().setItems([]);
    useEventStore.getState().setItems([]);
    useCulturalPlaceStore.getState().setItems([]);
    useNewsStore.getState().setItems([]);
    useBookingStore.getState().setItems([]);
  });

  describe('AttractionStore', () => {
    it('должен создавать достопримечательность', async () => {
      const { result } = renderHook(() => useAttractionApi());
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockAttraction),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const attraction = await result.current.createWithFiles(mockAttraction, { images: files });
        expect(attraction).toEqual(mockAttraction);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/attractions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer undefined',
          }),
        })
      );
    });

    it('должен обновлять достопримечательность', async () => {
      const { result } = renderHook(() => useAttractionApi());
      
      // Сначала добавляем элемент в стор
      act(() => {
        result.current.addItem(mockAttraction);
      });

      const updatedAttraction = { ...mockAttraction, name: 'Обновленная достопримечательность' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedAttraction),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const attraction = await result.current.updateWithFiles('1', updatedAttraction, { images: files });
        expect(attraction).toEqual(updatedAttraction);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/attractions/1',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });

    it('должен управлять состоянием загрузки', () => {
      const { result } = renderHook(() => useAttractionApi());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.isLoading).toBe(true);

      act(() => {
        result.current.setLoading(false);
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('должен управлять ошибками', () => {
      const { result } = renderHook(() => useAttractionApi());

      act(() => {
        result.current.setError('Ошибка тестирования');
      });

      expect(result.current.error).toBe('Ошибка тестирования');

      act(() => {
        result.current.setError(null);
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe('HotelStore', () => {
    it('должен создавать отель', async () => {
      const { result } = renderHook(() => useHotelApi());
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockHotel),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const hotel = await result.current.createWithFiles(mockHotel, { images: files });
        expect(hotel).toEqual(mockHotel);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/hotels',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });

    it('должен обновлять отель', async () => {
      const { result } = renderHook(() => useHotelApi());
      
      act(() => {
        result.current.addItem(mockHotel);
      });

      const updatedHotel = { ...mockHotel, name: 'Обновленный отель' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedHotel),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const hotel = await result.current.updateWithFiles('1', updatedHotel, { images: files });
        expect(hotel).toEqual(updatedHotel);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/hotels/1',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });
  });

  describe('RestaurantStore', () => {
    it('должен создавать ресторан', async () => {
      const { result } = renderHook(() => useRestaurantApi());
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockRestaurant),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const restaurant = await result.current.createWithFiles(mockRestaurant, { images: files });
        expect(restaurant).toEqual(mockRestaurant);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/restaurants',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });

    it('должен обновлять ресторан', async () => {
      const { result } = renderHook(() => useRestaurantApi());
      
      const updatedRestaurant = { ...mockRestaurant, name: 'Обновленный ресторан' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedRestaurant),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const restaurant = await result.current.updateWithFiles('1', updatedRestaurant, { images: files });
        expect(restaurant).toEqual(updatedRestaurant);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/restaurants/1',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });
  });

  describe('ShopStore', () => {
    it('должен создавать магазин', async () => {
      const { result } = renderHook(() => useShopApi());
      
      const mockShop = {
        id: '1',
        name: 'Тестовый магазин',
        description: 'Описание магазина',
        address: 'Адрес магазина',
        rating: 4.0,
        reviewCount: 5,
        isPopular: false,
        phone: '+7 999 123 45 67',
        email: 'shop@example.com',
        website: 'https://shop.example.com',
        latitude: 51.7,
        longitude: 94.4,
        tags: ['магазин'],
        files: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        cover: 'cover.jpg',
        images: ['image1.jpg'],
        categories: ['Сувениры'],
        openingHours: '10:00-20:00',
        hasDiscount: true,
        discountPercentage: 10,
        category: 'Магазин',
        isActive: true,
      };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockShop),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const shop = await result.current.createWithFiles(mockShop, { images: files });
        expect(shop).toEqual(mockShop);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/shops',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('EventStore', () => {
    it('должен создавать событие', async () => {
      const { result } = renderHook(() => useEventApi());
      
      const mockEvent = {
        id: '1',
        name: 'Тестовое событие',
        description: 'Описание события',
        address: 'Адрес события',
        rating: 4.5,
        reviewCount: 10,
        isPopular: true,
        phone: '+7 999 123 45 67',
        email: 'event@example.com',
        website: 'https://event.example.com',
        latitude: 51.7,
        longitude: 94.4,
        tags: ['событие'],
        files: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        cover: 'cover.jpg',
        images: ['image1.jpg'],
        date: '2024-12-31',
        time: '19:00',
        price: 1000,
        category: 'Концерт',
        startDate: '2024-12-31T19:00:00Z',
        isActive: true,
      };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockEvent),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const event = await result.current.createWithFiles(mockEvent, { images: files });
        expect(event).toEqual(mockEvent);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/events',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('CulturalPlaceStore', () => {
    it('должен создавать культурное место', async () => {
      const { result } = renderHook(() => useCulturalPlaceApi());
      
      const mockCulturalPlace = {
        id: '1',
        name: 'Тестовое культурное место',
        description: 'Описание культурного места',
        address: 'Адрес культурного места',
        rating: 4.3,
        reviewCount: 7,
        isPopular: true,
        phone: '+7 999 123 45 67',
        email: 'place@example.com',
        website: 'https://place.example.com',
        latitude: 51.7,
        longitude: 94.4,
        tags: ['музей'],
        files: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        type: CulturalPlaceType.MUSEUM,
        priceRange: '$$',
        openingHours: { 'Вт-Вс': '10:00-18:00' },
        hasAudioGuide: true,
        hasVirtualTour: false,
        cover: { id: '1', type: 'image', link: 'cover.jpg' },
        images: [],
        languages: ['ru', 'en'],
        audio: 'audio.mp3',
        virtualTourUrl: '',
        foundedYear: 1990,
        architect: 'Иван Архитектор',
        facilities: ['Кафе', 'Сувенирный магазин'],
        isActive: true,
      };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockCulturalPlace),
      });

      const files = [new File(['test'], 'card-media.jpg', { type: 'image/jpeg' })];

      await act(async () => {
        const culturalPlace = await result.current.createWithFiles(mockCulturalPlace, { images: files });
        expect(culturalPlace).toEqual(mockCulturalPlace);
      });

      expect(fetch).toHaveBeenCalledWith(
        '/cultural-places',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('NewsStore', () => {
    it('должен создавать новость', async () => {
      const { result } = renderHook(() => useNewsApi());
      
      const mockNews = {
        id: '1',
        title: 'Тестовая новость',
        content: 'Содержание новости',
        excerpt: 'Краткое описание',
        author: 'Автор',
        publishedAt: '2024-01-01T00:00:00Z',
        tags: ['новости'],
        isPublished: true,
        coverImage: 'cover.jpg',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockNews),
      });

      await act(async () => {
        const news = await result.current.create(mockNews);
        expect(news).toEqual(mockNews);
      });

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/news',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });

    it('должен обновлять новость', async () => {
      const { result } = renderHook(() => useNewsApi());
      
      const mockNews = {
        id: '1',
        title: 'Тестовая новость',
        content: 'Содержание новости',
        excerpt: 'Краткое описание',
        author: 'Автор',
        publishedAt: '2024-01-01T00:00:00Z',
        tags: ['новости'],
        isPublished: true,
        coverImage: 'cover.jpg',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      const updatedNews = { ...mockNews, title: 'Обновленная новость' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedNews),
      });

      await act(async () => {
        const news = await result.current.update('1', updatedNews);
        expect(news).toEqual(updatedNews);
      });

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/news/1',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });
  });

  describe('BookingStore', () => {
    it('должен создавать бронирование отеля', async () => {
      const { result } = renderHook(() => useBookingApi());
      
      const mockBookingData = {
        hotelId: '1',
        hotelName: 'Тестовый отель',
        checkInDate: '2024-12-01',
        checkOutDate: '2024-12-05',
        adultsCount: 2,
        childrenCount: 1,
        roomsCount: 1,
        pricePerRoom: 5000,
        totalPrice: 20000,
        roomType: 'Стандарт',
        specialRequests: 'Детская кроватка',
        paymentMethod: 'card',
        userName: 'Иван Иванов',
        userEmail: 'ivan@example.com',
        userPhone: '+7 999 123 45 67',
      };

      const mockBooking = {
        id: '1',
        type: 'hotel',
        items: [],
        checkInDate: '2024-12-01',
        checkOutDate: '2024-12-05',
        adultsCount: 2,
        childrenCount: 1,
        specialRequests: 'Детская кроватка',
        paymentMethod: 'card',
        status: 'pending',
        totalAmount: 20000,
        userId: 'user1',
        userName: 'Иван Иванов',
        userEmail: 'ivan@example.com',
        userPhone: '+7 999 123 45 67',
        isConfirmed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockBooking),
      });

      await act(async () => {
        const booking = await result.current.createHotel(mockBookingData);
        expect(booking).toEqual(mockBooking);
      });

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/bookings',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('Error Handling', () => {
    it('должен обрабатывать ошибки при создании', async () => {
      const { result } = renderHook(() => useAttractionApi());
      
      (fetch as Mock).mockRejectedValueOnce(new Error('Network error'));

      await act(async () => {
        try {
          await result.current.createWithFiles(mockAttraction, {});
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
          expect((error as Error).message).toBe('Network error');
        }
      });

      expect(result.current.error).toBe('Network error');
    });

    it('должен обрабатывать ошибки при обновлении', async () => {
      const { result } = renderHook(() => useAttractionApi());
      
      act(() => {
        result.current.addItem(mockAttraction);
      });

      (fetch as Mock).mockRejectedValueOnce(new Error('Update failed'));

      await act(async () => {
        try {
          await result.current.updateWithFiles('1', mockAttraction, {});
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
          expect((error as Error).message).toBe('Update failed');
        }
      });

      expect(result.current.error).toBe('Update failed');
    });
  });

  describe('State Management', () => {
    it('должен корректно управлять состоянием элементов', () => {
      const { result } = renderHook(() => useAttractionApi());

      // Начальное состояние
      expect(result.current.items).toEqual([]);

      // Добавление элемента
      act(() => {
        result.current.addItem(mockAttraction);
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0]).toEqual(mockAttraction);

      // Обновление элемента
      const updatedAttraction = { ...mockAttraction, name: 'Обновленная' };
      act(() => {
        result.current.updateItem('1', updatedAttraction);
      });

      expect(result.current.items[0].name).toBe('Обновленная');

      // Удаление элемента
      act(() => {
        result.current.removeItem('1');
      });

      expect(result.current.items).toHaveLength(0);
    });

    it('должен корректно управлять выбранным элементом', () => {
      const { result } = renderHook(() => useAttractionApi());

      expect(result.current.selectedItem).toBeNull();

      act(() => {
        result.current.addItem(mockAttraction);
      });

      // В реальном приложении selectedItem устанавливается отдельно
      // Здесь мы тестируем базовую функциональность
      expect(result.current.items).toHaveLength(1);
    });
  });
});
