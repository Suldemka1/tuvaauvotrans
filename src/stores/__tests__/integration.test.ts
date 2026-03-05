import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  useAttractionApi,
  useHotelApi,
  useRestaurantApi,
  useShopApi,
  useEventApi,
  useCulturalPlaceApi,
  useNewsApi,
  useBookingApi,
} from '../index';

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

describe('Stores Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('CRUD Operations Flow', () => {
    it('должен выполнять полный цикл CRUD для достопримечательности', async () => {
      const { result } = renderHook(() => useAttractionApi());

      // 1. Создание
      const newAttraction = {
        name: 'Новая достопримечательность',
        description: 'Описание',
        address: { city: 'Кызыл', street: 'Адрес' },
        rating: 4.5,
        reviewCount: 0,
        isPopular: false,
        isActive: true,
        phone: '+7 999 123 45 67',
        email: 'test@example.com',
        website: 'https://example.com',
        latitude: 51.7,
        longitude: 94.4,
        tags: ['тест'],
        files: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      const createdAttraction = { ...newAttraction, id: '1' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(createdAttraction),
      });

      let attraction: any;
      await act(async () => {
        attraction = await result.current.createWithFiles(newAttraction, {});
      });

      expect(attraction).toEqual(createdAttraction);
      expect(result.current.items).toHaveLength(1);

      // 2. Чтение (получение по ID)
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(createdAttraction),
      });

      let fetchedAttraction: any;
      await act(async () => {
        fetchedAttraction = await result.current.fetchById('1');
      });

      expect(fetchedAttraction).toEqual(createdAttraction);

      // 3. Обновление
      const updatedAttraction = { ...createdAttraction, name: 'Обновленная достопримечательность' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedAttraction),
      });

      let updated: any;
      await act(async () => {
        updated = await result.current.updateWithFiles('1', updatedAttraction, {});
      });

      expect(updated).toEqual(updatedAttraction);
      expect(result.current.items[0].name).toBe('Обновленная достопримечательность');

      // 4. Удаление файла
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedAttraction),
      });

      let afterFileDelete: any;
      await act(async () => {
        afterFileDelete = await result.current.deleteFile('1', 'file1');
      });

      expect(afterFileDelete).toEqual(updatedAttraction);
    });

    it('должен выполнять полный цикл CRUD для отеля', async () => {
      const { result } = renderHook(() => useHotelApi());

      const newHotel = {
        name: 'Новый отель',
        description: 'Описание отеля',
        address: { city: 'Кызыл', street: 'Отельная', houseNumber: '1' },
        rating: 4.0,
        reviewCount: 0,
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

      const createdHotel = { ...newHotel, id: '1' };

      // Создание
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(createdHotel),
      });

      let hotel: any;
      await act(async () => {
        hotel = await result.current.createWithFiles(newHotel, {});
      });

      expect(hotel).toEqual(createdHotel);

      // Обновление
      const updatedHotel = { ...createdHotel, name: 'Обновленный отель' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedHotel),
      });

      let updated: any;
      await act(async () => {
        updated = await result.current.updateWithFiles('1', updatedHotel, {});
      });

      expect(updated).toEqual(updatedHotel);
    });
  });

  describe('Search and Filter Operations', () => {
    it('должен выполнять поиск достопримечательностей', async () => {
      const { result } = renderHook(() => useAttractionApi());

      const searchResults = [
        { id: '1', name: 'Достопримечательность 1', description: 'Описание 1' },
        { id: '2', name: 'Достопримечательность 2', description: 'Описание 2' },
      ];

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ results: searchResults }),
      });

      let results: any;
      await act(async () => {
        results = await result.current.search('тест');
      });

      expect(results).toEqual(searchResults);
    });

    it('должен получать активные достопримечательности', async () => {
      const { result } = renderHook(() => useAttractionApi());

      const activeAttractions = [
        { id: '1', name: 'Активная 1', isActive: true },
        { id: '2', name: 'Активная 2', isActive: true },
      ];

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ data: activeAttractions }),
      });

      let results: any;
      await act(async () => {
        results = await result.current.fetchAll();
      });

      expect(results).toEqual(activeAttractions);
    });
  });

  describe('File Upload Operations', () => {
    it('должен загружать файлы при создании', async () => {
      const { result } = renderHook(() => useAttractionApi());

      const attractionData = {
        name: 'Тест с файлами',
        description: 'Описание',
        address: { city: 'Кызыл', street: 'Ленина', houseNumber: '10' },
        rating: 4.5,
        reviewCount: 0,
        isPopular: false,
        isActive: true,
        phone: '+7 999 123 45 67',
        email: 'test@example.com',
        website: 'https://example.com',
        latitude: 51.7,
        longitude: 94.4,
        tags: ['тест'],
        files: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      const files = [
        new File(['test1'], 'card-media.jpg', { type: 'image/jpeg' }),
        new File(['test2'], 'card-media.jpg', { type: 'image/jpeg' }),
      ];

      const createdAttraction = { ...attractionData, id: '1' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(createdAttraction),
      });

      let attraction: any;
      await act(async () => {
        attraction = await result.current.createWithFiles(attractionData, { images: files });
      });

      expect(attraction).toEqual(createdAttraction);

      // Проверяем, что fetch был вызван с FormData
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

    it('должен загружать отдельный файл', async () => {
      const { result } = renderHook(() => useAttractionApi());

      const file = new File(['test'], 'card-media.jpg', { type: 'image/jpeg' });
      const uploadResponse = { id: 'file1', link: 'http://example.com/file1.jpg' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(uploadResponse),
      });

      let uploadedFile: any;
      await act(async () => {
        uploadedFile = await result.current.uploadFile(file);
      });

      expect(uploadedFile).toEqual(uploadResponse);
    });
  });

  describe('Booking Operations', () => {
    it('должен создавать бронирование отеля', async () => {
      const { result } = renderHook(() => useBookingApi());

      const bookingData = {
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

      const createdBooking = {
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
        json: () => Promise.resolve(createdBooking),
      });

      let booking: any;
      await act(async () => {
        booking = await result.current.createHotel(bookingData);
      });

      expect(booking).toEqual(createdBooking);
    });

    it('должен создавать бронирование ресторана', async () => {
      const { result } = renderHook(() => useBookingApi());

      const bookingData = {
        restaurantId: '1',
        restaurantName: 'Тестовый ресторан',
        reservationDate: '2024-12-01',
        reservationTime: '19:00',
        guestsCount: 4,
        specialRequests: 'Стол у окна',
        paymentMethod: 'card',
        userName: 'Иван Иванов',
        userEmail: 'ivan@example.com',
        userPhone: '+7 999 123 45 67',
      };

      const createdBooking = {
        id: '2',
        type: 'restaurant',
        items: [],
        checkInDate: '2024-12-01',
        checkOutDate: '2024-12-01',
        checkInTime: '19:00',
        adultsCount: 4,
        childrenCount: 0,
        specialRequests: 'Стол у окна',
        paymentMethod: 'card',
        status: 'pending',
        totalAmount: 0,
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
        json: () => Promise.resolve(createdBooking),
      });

      let booking: any;
      await act(async () => {
        booking = await result.current.createRestaurant(bookingData);
      });

      expect(booking).toEqual(createdBooking);
    });
  });

  describe('News Operations', () => {
    it('должен создавать и публиковать новость', async () => {
      const { result } = renderHook(() => useNewsApi());

      const newsData = {
        title: 'Тестовая новость',
        content: 'Содержание новости',
        excerpt: 'Краткое описание',
        author: 'Автор',
        publishedAt: '2024-01-01T00:00:00Z',
        tags: ['новости'],
        isPublished: false,
        coverImage: 'cover.jpg',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      const createdNews = { ...newsData, id: '1' };

      // Создание
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(createdNews),
      });

      let news: any;
      await act(async () => {
        news = await result.current.create(newsData);
      });

      expect(news).toEqual(createdNews);

      // Публикация через update
      const publishedNews = { ...createdNews, isPublished: true };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(publishedNews),
      });

      let published: any;
      await act(async () => {
      });

      expect(published).toEqual(publishedNews);
    });
  });

  describe('Error Handling Integration', () => {
    it('должен обрабатывать ошибки во всех операциях', async () => {
      const { result } = renderHook(() => useAttractionApi());

      // Ошибка при создании
      (fetch as Mock).mockRejectedValueOnce(new Error('Network error'));

      await act(async () => {
        try {
          await result.current.createWithFiles({ name: 'test' } as any, {});
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
        }
      });

      expect(result.current.error).toBe('Network error');

      // Ошибка при обновлении
      (fetch as Mock).mockRejectedValueOnce(new Error('Update failed'));

      await act(async () => {
        try {
          await result.current.updateWithFiles('1', { name: 'test' } as any, {});
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
        }
      });

      expect(result.current.error).toBe('Update failed');
    });

    it('должен восстанавливаться после ошибок', async () => {
      const { result } = renderHook(() => useAttractionApi());

      // Сначала ошибка
      (fetch as Mock).mockRejectedValueOnce(new Error('Network error'));

      await act(async () => {
        try {
          await result.current.createWithFiles({ name: 'test' } as any, {});
        } catch (error) {
          // Игнорируем ошибку
        }
      });

      expect(result.current.error).toBe('Network error');

      // Затем успешная операция
      const successData = { id: '1', name: 'Success' };
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(successData),
      });

      await act(async () => {
        await result.current.createWithFiles({ name: 'Success' } as any, {});
      });

      expect(result.current.error).toBeNull();
      expect(result.current.items.length).toBeGreaterThan(0);
    });
  });

  describe('State Synchronization', () => {
    it('должен синхронизировать состояние между операциями', async () => {
      const { result } = renderHook(() => useAttractionApi());

      // Начальное состояние
      expect(result.current.items.length).toBeGreaterThanOrEqual(0);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();

      // Создание элемента
      const attractionData = {
        name: 'Тест',
        description: 'Описание',
        address: { city: 'Кызыл', street: 'Советская', houseNumber: '5' },
        rating: 4.5,
        reviewCount: 0,
        isPopular: false,
        isActive: true,
        phone: '+7 999 123 45 67',
        email: 'test@example.com',
        website: 'https://example.com',
        latitude: 51.7,
        longitude: 94.4,
        tags: ['тест'],
        files: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      const createdAttraction = { ...attractionData, id: '1' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(createdAttraction),
      });

      await act(async () => {
        await result.current.createWithFiles(attractionData, {});
      });

      // Проверяем, что элемент добавлен в состояние
      expect(result.current.items.length).toBeGreaterThan(0);
      const addedItem = result.current.items.find(item => item.id === '1');
      expect(addedItem).toEqual(createdAttraction);

      // Обновление элемента
      const updatedAttraction = { ...createdAttraction, name: 'Обновлено' };

      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updatedAttraction),
      });

      await act(async () => {
        await result.current.updateWithFiles('1', updatedAttraction, {});
      });

      // Проверяем, что элемент обновлен в состоянии
      expect(result.current.items.length).toBeGreaterThan(0);
      const updatedItem = result.current.items.find(item => item.id === '1');
      expect(updatedItem?.name).toBe('Обновлено');
    });
  });
});
