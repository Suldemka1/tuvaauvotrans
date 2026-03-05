import { create } from 'zustand';
import { NewsItem, NewsItemModel } from '@/models';
import { BaseHttpClient } from './baseStore';
import { API_ENDPOINTS } from '@/config/api';

// Расширенный интерфейс для новостей
export interface NewsStore {
  // Базовое состояние
  items: NewsItem[];
  selectedItem: NewsItem | null;
  isLoading: boolean;
  error: string | null;
  // Базовые действия
  setItems: (items: NewsItem[]) => void;
  addItem: (item: NewsItem) => void;
  updateItem: (id: string, item: NewsItem) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  // Дополнительные состояния
  searchQuery: string;
  filteredItems: NewsItem[];

  // Дополнительные действия
  setSearchQuery: (query: string) => void;
  getFreshNews: () => Promise<NewsItem[]>;
  createNews: (data: Partial<NewsItem>, coverFile?: File) => Promise<NewsItem>;
  updateNews: (id: string, data: Partial<NewsItem>) => Promise<NewsItem>;
  delete: (id: string) => Promise<void>;
}

// Создание стора для новостей
export const useNewsStore = create<NewsStore>((set, get) => ({
  // Базовое состояние
  items: [],
  selectedItem: null,
  isLoading: false,
  error: null,
  
  // Базовые действия
  setItems: (items) => set({ items }),
  addItem: (item) => set((state) => ({ items: [item, ...state.items] })),
  updateItem: (id, item) => set((state) => ({ items: state.items.map((it) => (it.id === id ? item : it)) })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((it) => it.id !== id) })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  // Дополнительные состояния
  searchQuery: '',
  filteredItems: [],
  
  // Дополнительные действия
  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
    const { items } = get();
    const filtered = items.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.content.toLowerCase().includes(query.toLowerCase()) ||
      item.summary.toLowerCase().includes(query.toLowerCase()) ||
      item.author.toLowerCase().includes(query.toLowerCase())
    );
    set({ filteredItems: filtered });
  },
  
  getFreshNews: async () => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.get<{ news_items: NewsItem[] }>(
        '/news',
        { fresh_only: 'true' }
      );
      
      return response.news_items;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки свежих новостей';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  
  createNews: async (data: Partial<NewsItem>, coverFile?: File) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });

      // Создаём FormData для отправки multipart/form-data
      const formData = new FormData();

      // Добавляем текстовые поля
      formData.append('title', data.title || '');
      formData.append('summary', data.summary || '');
      formData.append('content', data.content || '');
      formData.append('author', data.author || 'Администратор');
      formData.append('publish_date', data.publishDate || new Date().toISOString());
      formData.append('is_premium', String(data.isPremium || false));

      // Добавляем файл обложки, если он есть
      if (coverFile) {
        formData.append('cover', coverFile);
      }

      // Не устанавливаем Content-Type вручную - браузер сделает это автоматически с правильным boundary
      const response = await httpClient.post<NewsItem>('/news', formData);
      const newsItem = NewsItemModel.fromJson(response);
      get().addItem(newsItem);

      return newsItem;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания новости';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  
  updateNews: async (id: string, data: Partial<NewsItem>) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      const response = await httpClient.patch<NewsItem>(`/news/${id}`, data);
      get().updateItem(id, response);
      
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления новости';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  

  delete: async (id: string) => {
    try {
      const httpClient = new BaseHttpClient();
      set({ isLoading: true, error: null });
      
      await httpClient.delete(`/news/${id}`);
      
      // Удаляем из локального состояния
      get().removeItem(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка удаления новости';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

// Хук для работы с API новостей
export const useNewsApi = () => {
  const store = useNewsStore();
  const httpClient = new BaseHttpClient();
  
  return {
    
    // Специфичные методы для новостей
    fetchAll: () => {
      const httpClient = new BaseHttpClient();
      return httpClient.get<{ news_items: NewsItem[] }>('/news').then(response => response.news_items);
    },
    fetchById: (id: string) => {
      const httpClient = new BaseHttpClient();
      return httpClient.get<NewsItem>(`/news/${id}`);
    },
    getFresh: () => store.getFreshNews(),
    create: (data: Partial<NewsItem>, coverFile?: File) => store.createNews(data, coverFile),
    update: (id: string, data: Partial<NewsItem>) => store.updateNews(id, data),
    delete: (id: string) => store.delete(id),
  };
};
