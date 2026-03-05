import { create } from 'zustand';
import { Event, EventCreateInput } from '@/entities/Event';
import { BaseHttpClient } from './baseStore';
import { API_CONFIG } from '@/config/api';
import { appendMediaFiles } from '@/utils/mediaUpload';
import type { MediaUpload } from '@/types/media';

// Расширенный интерфейс для событий
export interface EventStore {
  items: Event[];
  selectedItem: Event | null;
  isLoading: boolean;
  error: string | null;

  setItems: (items: Event[]) => void;
  addItem: (item: Event) => void;
  updateItem: (id: string, item: Event) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Дополнительные состояния
  searchQuery: string;
  filteredItems: Event[];
  upcomingItems: Event[];
  popularItems: Event[];
  freeItems: Event[];
  categories: string[];
  
  // Дополнительные действия
  setSearchQuery: (query: string) => void;
  searchEvents: (query?: Record<string, any>) => Promise<Event[]>;
  getUpcomingEvents: () => Promise<Event[]>;
  getEventsByCategory: (category: string) => Promise<Event[]>;
  getFreeEvents: () => Promise<Event[]>;
  getPopularEvents: () => Promise<Event[]>;
  getAllEventCategories: () => Promise<string[]>;
  createWithFiles: (data: EventCreateInput, media: MediaUpload) => Promise<Event>;
  updateWithFiles: (id: string, data: EventCreateInput, media: MediaUpload) => Promise<Event>;
  deleteFile: (eventId: string, fileId: string) => Promise<Event>;
  delete: (id: string) => Promise<void>;
  uploadFile: (file: File) => Promise<unknown>;
  fetchAll: () => Promise<Event[]>;
  fetchById: (id: string) => Promise<Event>;
}

// Создание стора для событий
export const useEventStore = create<EventStore>((set, get) => ({
  items: [],
  selectedItem: null,
  isLoading: false,
  error: null,
  
  // Базовые методы
  setItems: (items) => set({ items }),
  addItem: (item) => set((s) => ({ items: [item, ...s.items] })),
  updateItem: (id, item) => set((s) => ({ items: s.items.map((it) => (it.id === id ? item : it)) })),
  removeItem: (id) => set((s) => ({ items: s.items.filter((it) => it.id !== id) })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  // Дополнительные состояния
  searchQuery: '',
  filteredItems: [],
  upcomingItems: [],
  popularItems: [],
  freeItems: [],
  categories: [],
  
  // Дополнительные действия
  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
    const { items } = get();
    const filtered = items.filter(item =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      (item.location && item.location.toLowerCase().includes(query.toLowerCase()))
    );
    set({ filteredItems: filtered });
  },
  
  searchEvents: async (query?: Record<string, any>) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ results: Event[] }>(
        '/search/events',
        query
      );
      
      return response.results;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка поиска';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getUpcomingEvents: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ data: Event[] }>('/ticketing/events');
      const now = new Date();
      const upcomingItems = (response.data || response).filter((item: any) => {
      if (!item.startDate) return false;
        try {
          const eventDate = new Date(item.startDate);
          return eventDate > now;
        } catch (e) {
          return false;
        }
      });
      
      set({ upcomingItems });
      return upcomingItems;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getEventsByCategory: async (category: string) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ data: Event[] }>('/ticketing/events');
      const filteredItems = (response.data || response).filter((item: any) => (item.category || '') === category);
      
      return filteredItems;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getFreeEvents: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ data: Event[] }>('/ticketing/events');
      const freeItems = (response.data || response).filter(item => (item.price ?? 0) === 0);
      
      set({ freeItems });
      return freeItems;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getPopularEvents: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ data: Event[] }>('/ticketing/events');
      const popularItems = (response.data || response).filter((item: any) => ((item as any).rating ?? 0) >= 4.0);
      
      set({ popularItems });
      return popularItems;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  getAllEventCategories: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ data: Event[] }>('/ticketing/events');
      const categories = [...new Set(((response.data || response) || []).map((item: any) => item.category).filter(Boolean))] as string[];
      
      set({ categories });
      return categories;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки категорий';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  createWithFiles: async (data: EventCreateInput & { hallId?: string; ticketSaleStartDate?: string; ticketSaleEndDate?: string; schedules?: Array<{ startDate: string; duration: number }>; eventType?: 'concert' | 'event'; capacity?: number }, media: MediaUpload) => {
    try {
      set({ isLoading: true, error: null });
      
      const formData = new FormData();
      
      // Добавляем данные события согласно API
      formData.append('name', data.name);
      formData.append('description', data.description);
      if (data.location) formData.append('location', data.location);
      if (data.coordinates) formData.append('coordinates', data.coordinates);
      if (data.category) formData.append('category', data.category);
      formData.append('isActive', (data.isActive !== undefined ? data.isActive : true).toString());
      if (data.startDate) formData.append('startDate', data.startDate);
      if (data.endDate) formData.append('endDate', data.endDate);
      if (data.price !== undefined && data.price !== null) formData.append('price', data.price.toString());
      if (data.organizer) formData.append('organizer', data.organizer);
      if ((data as any).eventType) formData.append('eventType', (data as any).eventType);
      if ((data as any).capacity !== undefined && (data as any).capacity !== null) formData.append('capacity', String((data as any).capacity));
      if ((data as any).schedules && Array.isArray((data as any).schedules)) formData.append('schedules', JSON.stringify((data as any).schedules));
      
      // Добавляем дополнительные поля для событий с билетами
      if ((data as any).hallId) formData.append('hallId', (data as any).hallId);
      if ((data as any).ticketSaleStartDate) formData.append('ticketSaleStartDate', (data as any).ticketSaleStartDate);
      if ((data as any).ticketSaleEndDate) formData.append('ticketSaleEndDate', (data as any).ticketSaleEndDate);
      
      appendMediaFiles(formData, media);
      
      console.log('Отправка FormData на сервер:', {
        name: data.name,
        description: data.description,
        location: data.location,
        category: data.category,
        isActive: data.isActive,
        startDate: data.startDate,
        endDate: data.endDate,
        price: data.price,
        hallId: (data as any).hallId,
        ticketSaleStartDate: (data as any).ticketSaleStartDate,
        ticketSaleEndDate: (data as any).ticketSaleEndDate,
        filesCount: (media?.images?.length ?? 0) + (media?.audios?.length ?? 0) + (media?.videos?.length ?? 0) + (media?.documents?.length ?? 0) + (media?.cover ? 1 : 0),
      });
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем POST /ticketing/events для создания с файлами
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Ошибка ответа сервера:', response.status, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      get().addItem(result);
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания события';
      console.error('Ошибка при создании события:', error);
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  updateWithFiles: async (id: string, data: EventCreateInput & { hallId?: string; ticketSaleStartDate?: string; ticketSaleEndDate?: string; schedules?: Array<{ startDate: string; duration: number }>; eventType?: 'concert' | 'event'; capacity?: number }, media: MediaUpload) => {
    try {
      set({ isLoading: true, error: null });
      
      const formData = new FormData();
      
      // Добавляем данные события согласно API
      formData.append('name', data.name);
      formData.append('description', data.description);
      if (data.location) formData.append('location', data.location);
      if (data.coordinates) formData.append('coordinates', data.coordinates);
      if (data.category) formData.append('category', data.category);
      formData.append('isActive', (data.isActive !== undefined ? data.isActive : true).toString());
      if (data.startDate) formData.append('startDate', data.startDate);
      if (data.endDate) formData.append('endDate', data.endDate);
      if (data.price !== undefined && data.price !== null) formData.append('price', data.price.toString());
      if (data.organizer) formData.append('organizer', data.organizer);
      if ((data as any).eventType) formData.append('eventType', (data as any).eventType);
      if ((data as any).capacity !== undefined && (data as any).capacity !== null) formData.append('capacity', String((data as any).capacity));
      if ((data as any).schedules && Array.isArray((data as any).schedules)) formData.append('schedules', JSON.stringify((data as any).schedules));
      
      // Важно: hallId менять нельзя. Не отправляем hallId при обновлении.
      if ((data as any).ticketSaleStartDate) formData.append('ticketSaleStartDate', (data as any).ticketSaleStartDate);
      if ((data as any).ticketSaleEndDate) formData.append('ticketSaleEndDate', (data as any).ticketSaleEndDate);
      
      appendMediaFiles(formData, media);
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем PATCH /ticketing/events/:id для обновления с файлами
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events/${id}`, {
        method: 'PATCH',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      get().updateItem(id, result);
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления события';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteFile: async (eventId: string, fileId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем DELETE /ticketing/events/:id/files/:fileId
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events/${eventId}/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      get().updateItem(eventId, result);
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка удаления файла';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  delete: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем DELETE /ticketing/events/:id
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      // Удаляем событие из локального состояния
      get().removeItem(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка удаления события';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  uploadFile: async (file: File) => {
    try {
      set({ isLoading: true, error: null });
      
      const formData = new FormData();
      formData.append('files', file);
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем POST /ticketing/events/upload
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events/upload`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки файла';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAll: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем GET /ticketing/events
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events`, {
        method: 'GET',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      const events = result.success ? result.data : result;
      set({ items: events });
      
      return events;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки событий';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  fetchById: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('admin_token');
      // Используем GET /ticketing/events/:id
      const response = await fetch(`${API_CONFIG.BASE_URL}/ticketing/events/${id}`, {
        method: 'GET',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      set({ selectedItem: result });
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки события';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

// Хук для работы с API событий
export const useEventApi = () => {
  const store = useEventStore();
  
  return {
    // Базовые методы
    items: store.items,
    selectedItem: store.selectedItem,
    isLoading: store.isLoading,
    error: store.error,
    setItems: store.setItems,
    addItem: store.addItem,
    updateItem: store.updateItem,
    removeItem: store.removeItem,
    setLoading: store.setLoading,
    setError: store.setError,
    
    // Специфичные методы для событий
    fetchAll: () => store.fetchAll(),
    fetchById: (id: string) => store.fetchById(id),
    search: (query?: Record<string, any>) => store.searchEvents(query),
    getUpcoming: () => store.getUpcomingEvents(),
    getByCategory: (category: string) => store.getEventsByCategory(category),
    getFree: () => store.getFreeEvents(),
    getPopular: () => store.getPopularEvents(),
    getCategories: () => store.getAllEventCategories(),
    createWithFiles: (data: EventCreateInput, media: MediaUpload) => 
      store.createWithFiles(data, media),
    updateWithFiles: (id: string, data: EventCreateInput, media: MediaUpload) => 
      store.updateWithFiles(id, data, media),
    deleteFile: (eventId: string, fileId: string) => 
      store.deleteFile(eventId, fileId),
    delete: (id: string) => store.delete(id),
    uploadFile: (file: File) => store.uploadFile(file),
  };
};
