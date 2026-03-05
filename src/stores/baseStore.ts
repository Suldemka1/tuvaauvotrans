import { create } from 'zustand';
import { API_CONFIG } from '@/config/api';
import AuthService from '@/services/authService';

// Базовый интерфейс для состояния загрузки
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

// Базовый интерфейс для CRUD операций
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// Базовый интерфейс для API ответов
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// Базовый интерфейс для списков
export interface ListResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Базовый HTTP клиент
export class BaseHttpClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL || '';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = AuthService.getToken();
    
    // Проверяем, является ли body FormData
    const isFormData = options.body instanceof FormData;
    
    const config: RequestInit = {
      headers: {
        // Не устанавливаем Content-Type для FormData - браузер сделает это автоматически с boundary
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  async get<T>(endpoint: string, queryParams?: Record<string, any>): Promise<T> {
    // Нормализуем endpoint - убираем дублирование базового пути
    let normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    
    // Если endpoint уже содержит базовый путь API, убираем его
    try {
      const baseUrlObj = new URL(this.baseUrl);
      const basePath = baseUrlObj.pathname;
      
      // Если basePath существует и endpoint начинается с него, убираем дублирование
      if (basePath && basePath !== '/' && normalizedEndpoint.startsWith(basePath)) {
        normalizedEndpoint = normalizedEndpoint.substring(basePath.length);
        // Убеждаемся, что endpoint начинается с /
        if (!normalizedEndpoint.startsWith('/')) {
          normalizedEndpoint = '/' + normalizedEndpoint;
        }
      }
    } catch (e) {
      // Если не удалось распарсить baseUrl, продолжаем с исходным endpoint
      console.warn('Failed to parse baseUrl:', e);
    }
    
    // Создаем URL для работы с query параметрами
    const url = new URL(normalizedEndpoint, this.baseUrl);
    
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    // Используем только относительный путь с query параметрами
    return this.request<T>(url.pathname + url.search);
  }

  async post<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    // Если body - это FormData, передаем его как есть, иначе сериализуем в JSON
    const processedBody = body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined);
    
    return this.request<T>(endpoint, {
      method: 'POST',
      body: processedBody,
      ...options,
    });
  }

  async patch<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    // Если body - это FormData, передаем его как есть, иначе сериализуем в JSON
    const processedBody = body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined);
    
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: processedBody,
      ...options,
    });
  }

  async put<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    // Если body - это FormData, передаем его как есть, иначе сериализуем в JSON
    const processedBody = body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined);
    
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: processedBody,
      ...options,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }

  async uploadFile<T>(
    endpoint: string,
    file: File,
    additionalData?: Record<string, any>
  ): Promise<T> {
    const token = AuthService.getToken();
    const formData = new FormData();
    
    formData.append('file', file);
    
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }
}

// Базовый стор для CRUD операций
export interface BaseStore<T extends BaseEntity> extends LoadingState {
  items: T[];
  selectedItem: T | null;
  
  // Действия
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setItems: (items: T[]) => void;
  addItem: (item: T) => void;
  updateItem: (id: string, updates: Partial<T>) => void;
  removeItem: (id: string) => void;
  setSelectedItem: (item: T | null) => void;
  clearError: () => void;
  reset: () => void;
}

// Фабрика для создания базового стора
export function createBaseStore<T extends BaseEntity>(
  initialState: Partial<BaseStore<T>> = {}
) {
  return create<BaseStore<T>>((set, get) => ({
    items: [],
    selectedItem: null,
    isLoading: false,
    error: null,
    
    setLoading: (isLoading: boolean) => set({ isLoading }),
    setError: (error: string | null) => set({ error }),
    setItems: (items: T[]) => set({ items }),
    
    addItem: (item: T) => set((state) => ({ 
      items: [...state.items, item] 
    })),
    
    updateItem: (id: string, updates: Partial<T>) => set((state) => ({
      items: state.items.map(item => 
        item.id === id ? { ...item, ...updates } : item
      ),
      selectedItem: state.selectedItem?.id === id 
        ? { ...state.selectedItem, ...updates }
        : state.selectedItem
    })),
    
    removeItem: (id: string) => set((state) => ({
      items: state.items.filter(item => item.id !== id),
      selectedItem: state.selectedItem?.id === id ? null : state.selectedItem
    })),
    
    setSelectedItem: (item: T | null) => set({ selectedItem: item }),
    clearError: () => set({ error: null }),
    reset: () => set({ 
      items: [], 
      selectedItem: null, 
      isLoading: false, 
      error: null 
    }),
    
    ...initialState,
  }));
}

// Утилита для обработки ошибок
export const handleApiError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Произошла неизвестная ошибка';
};

// Утилита для создания API хука
export const createApiHook = <T extends BaseEntity>(
  store: BaseStore<T>,
  httpClient: BaseHttpClient
) => {
  return {
    // Получить все элементы
    fetchAll: async (endpoint: string) => {
      try {
        store.setLoading(true);
        store.clearError();
        
        const response = await httpClient.get<ListResponse<T>>(endpoint);
        store.setItems(response.data);
        
        return response.data;
      } catch (error) {
        const errorMessage = handleApiError(error);
        store.setError(errorMessage);
        throw error;
      } finally {
        store.setLoading(false);
      }
    },

    // Получить элемент по ID
    fetchById: async (endpoint: string, id: string) => {
      try {
        store.setLoading(true);
        store.clearError();
        
        const response = await httpClient.get<T>(`${endpoint}/${id}`);
        store.setSelectedItem(response);
        
        return response;
      } catch (error) {
        const errorMessage = handleApiError(error);
        store.setError(errorMessage);
        throw error;
      } finally {
        store.setLoading(false);
      }
    },

    // Создать элемент
    create: async (endpoint: string, data: Partial<T>) => {
      try {
        store.setLoading(true);
        store.clearError();
        
        const response = await httpClient.post<T>(endpoint, data);
        store.addItem(response);
        
        return response;
      } catch (error) {
        const errorMessage = handleApiError(error);
        store.setError(errorMessage);
        throw error;
      } finally {
        store.setLoading(false);
      }
    },

    // Обновить элемент
    update: async (endpoint: string, id: string, data: Partial<T>) => {
      try {
        store.setLoading(true);
        store.clearError();
        
        const response = await httpClient.patch<T>(`${endpoint}/${id}`, data);
        store.updateItem(id, response);
        
        return response;
      } catch (error) {
        const errorMessage = handleApiError(error);
        store.setError(errorMessage);
        throw error;
      } finally {
        store.setLoading(false);
      }
    },

    // Удалить элемент
    remove: async (endpoint: string, id: string) => {
      try {
        store.setLoading(true);
        store.clearError();
        
        await httpClient.delete(`${endpoint}/${id}`);
        store.removeItem(id);
        
        return true;
      } catch (error) {
        const errorMessage = handleApiError(error);
        store.setError(errorMessage);
        throw error;
      } finally {
        store.setLoading(false);
      }
    },

    // Загрузить файл
    uploadFile: async (endpoint: string, file: File, additionalData?: Record<string, any>) => {
      try {
        store.setLoading(true);
        store.clearError();
        
        const response = await httpClient.uploadFile<T>(endpoint, file, additionalData);
        
        return response;
      } catch (error) {
        const errorMessage = handleApiError(error);
        store.setError(errorMessage);
        throw error;
      } finally {
        store.setLoading(false);
      }
    },
  };
};
