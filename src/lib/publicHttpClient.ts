import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '@/config/api';

/**
 * Публичный HTTP клиент для запросов без авторизации
 * Не добавляет токен авторизации в заголовки
 */
class PublicHttpClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Response interceptor - обрабатываем ошибки, но не делаем редирект на auth
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        // Для публичных запросов просто логируем ошибку, не делаем редирект
        if (error.response) {
          console.error('Public API Error:', error.response.status, error.response.data);
        } else {
          console.error('Public API Error:', error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  // Публичные методы для HTTP запросов БЕЗ авторизации
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.get<T>(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }
}

// Создаем единственный экземпляр публичного HTTP клиента
export const publicHttpClient = new PublicHttpClient();
export default publicHttpClient;

