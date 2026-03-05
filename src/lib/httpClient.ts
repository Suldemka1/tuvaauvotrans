import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '@/config/api';

class HttpClient {
  private instance: AxiosInstance;
  private isRefreshing = false;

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
    // Request interceptor - добавляем токен авторизации
    this.instance.interceptors.request.use(
      (config) => {
        const requestUrl = config.url || '';
        const token = this.getAccessToken(requestUrl);
        
        // Логируем только для защищенных эндпоинтов
        if (requestUrl.includes('/admin/') || requestUrl.includes('/ticketing/')) {
          console.log('HTTP Request:', {
            url: requestUrl,
            method: config.method,
            hasToken: !!token,
            tokenPreview: token ? token.substring(0, 20) + '...' : 'missing',
            headers: config.headers ? Object.keys(config.headers) : []
          });
        }
        
        if (token) {
          // Устанавливаем заголовок Authorization
          // В axios заголовки устанавливаются напрямую в config.headers
          if (!config.headers) {
            config.headers = {} as any;
          }
          
          // Устанавливаем заголовок Authorization
          // axios нормализует ключи заголовков автоматически
          const authHeader = `Bearer ${token}`;
          
          // Правильный способ установки заголовка в axios
          // Используем прямую установку в config.headers
          config.headers['Authorization'] = authHeader;
          
          if (requestUrl.includes('/admin/') || requestUrl.includes('/ticketing/')) {
            console.log('✅ Authorization header added:', {
              url: requestUrl,
              method: config.method?.toUpperCase(),
              tokenPreview: token.substring(0, 30) + '...',
              tokenLength: token.length,
              authorizationHeader: config.headers['Authorization'] ? config.headers['Authorization'].substring(0, 40) + '...' : 'NOT SET'
            });
          }
        } else {
          if (requestUrl.includes('/admin/') || requestUrl.includes('/ticketing/')) {
            const storedToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
            console.error('No token found for protected endpoint:', {
              url: requestUrl,
              method: config.method,
              localStorageToken: storedToken ? storedToken.substring(0, 20) + '...' : 'missing',
              allLocalStorageKeys: typeof window !== 'undefined' ? Object.keys(localStorage) : []
            });
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - обрабатываем ошибки
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            const currentPath = window.location.pathname;
            const requestUrl: string =
              error.config?.url || error.request?.responseURL || '';

            // Оплата должна работать без аккаунта/токена.
            // Для payment-эндпоинтов ticketing не редиректим на /auth — пусть компонент покажет ошибку.
            if (requestUrl.includes('/ticketing/tickets/payment/')) {
              console.warn('401 on payment endpoint, skipping auth redirect', {
                requestUrl,
              });
              return Promise.reject(error);
            }
            
            // Не очищаем токены и не редиректим, если мы уже на странице авторизации
            if (currentPath === '/auth' || currentPath.startsWith('/auth/')) {
              console.warn('401 error on auth page, skipping redirect');
              return Promise.reject(error);
            }

            // Проверяем, есть ли токен
            const token = this.getAccessToken();
            
            // Если токена нет - возможно, он уже был очищен, просто редиректим
            if (!token) {
              console.warn('401 error but no token found, redirecting to auth');
              // Не очищаем снова (уже очищено), просто редиректим
              if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                // Сохраняем текущий URL для возврата после авторизации
                const fullPath = currentPath + window.location.search;
                localStorage.setItem('returnUrl', fullPath);
                window.location.href = '/auth';
              }
              return Promise.reject(error);
            }

            // Если токен есть, но получили 401 - возможно проблема с правами доступа
            // или эндпоинт требует другой уровень авторизации
            // Не очищаем токены сразу, только если это явно не авторизация
            // Проверяем URL запроса - если это защищенный эндпоинт, возможно нужно проверить права
            
            // Если запрос на защищенный эндпоинт (admin или ticketing), пытаемся обновить токен
            if (requestUrl.includes('/admin/') || requestUrl.includes('/ticketing/')) {
              // Для /admin/stats не пытаемся обновлять токен - это может быть проблема с правами доступа
              // Просто возвращаем ошибку, чтобы компонент мог обработать её самостоятельно
              if (requestUrl.includes('/admin/stats')) {
                console.warn(`401 error on /admin/stats endpoint - may be permission issue, not clearing tokens`);
                return Promise.reject(error);
              }
              
              // Пытаемся обновить токен, если он истек
              const refreshToken = this.getRefreshToken();
              if (refreshToken && !this.isRefreshing) {
                this.isRefreshing = true;
                // Используем Promise для async операций в interceptor'е
                return axios.post(
                  `${API_CONFIG.BASE_URL}/auth/refresh`,
                  { refresh_token: refreshToken },
                  { headers: { 'Content-Type': 'application/json' } }
                )
                .then((refreshResponse) => {
                  const newAccessToken = refreshResponse.data?.accessToken || refreshResponse.data?.access_token;
                  if (newAccessToken) {
                    this.setTokens(newAccessToken, refreshToken);
                    // Обновляем заголовок Authorization для повторного запроса
                    if (error.config) {
                      error.config.headers.Authorization = `Bearer ${newAccessToken}`;
                      // Повторяем оригинальный запрос с новым токеном
                      return this.instance.request(error.config);
                    }
                  }
                  return Promise.reject(error);
                })
                .catch((refreshError) => {
                  console.error('Failed to refresh token:', refreshError);
                  // Если обновление токена не удалось, НЕ очищаем токены сразу для защищенных эндпоинтов
                  // Пусть компонент сам решает, что делать с ошибкой
                  // Очищаем токены только если это явно ошибка авторизации (не права доступа)
                  if (refreshError.response?.status === 401) {
                    console.warn('Refresh token expired, clearing tokens');
                    this.clearTokens();
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/') && !currentPath.startsWith('/admin')) {
                      // Сохраняем текущий URL для возврата после авторизации
                      const fullPath = currentPath + window.location.search;
                      localStorage.setItem('returnUrl', fullPath);
                      window.location.href = '/auth';
                    }
                  }
                  return Promise.reject(error);
                })
                .finally(() => {
                  this.isRefreshing = false;
                });
              } else {
                // Если нет refresh token или уже идет обновление, просто возвращаем ошибку
                console.warn(`401 error on protected endpoint (${requestUrl}), but keeping token - may be permission issue or expired token`);
                return Promise.reject(error);
              }
            }

            // Для других 401 ошибок (публичные эндпоинты) - очищаем токены и редиректим
            console.warn('401 Unauthorized error on public endpoint, clearing tokens');
            this.clearTokens();
            if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
              // Сохраняем текущий URL для возврата после авторизации
              const fullPath = currentPath + window.location.search;
              localStorage.setItem('returnUrl', fullPath);
              window.location.href = '/auth';
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getAccessToken(url?: string): string | null {
    if (typeof window === 'undefined') return null;
    
    // Для админских эндпоинтов используем admin_token
    if (url && (url.includes('/admin/') || url.includes('/events') || url.includes('/ticketing/'))) {
      const adminToken = localStorage.getItem('admin_token');
      if (adminToken) {
        return adminToken;
      }
      // Если admin_token нет, пробуем access_token
      console.warn('⚠️ Admin token not found, falling back to access_token', {
        url,
        admin_token: localStorage.getItem('admin_token') ? 'exists' : 'missing',
        access_token: localStorage.getItem('access_token') ? 'exists' : 'missing',
      });
    }
    
    const token = localStorage.getItem('access_token');
    // Логируем для отладки
    if (!token) {
      console.warn('⚠️ getAccessToken: No token found in localStorage', {
        url,
        allKeys: Object.keys(localStorage),
        access_token: localStorage.getItem('access_token'),
        admin_token: localStorage.getItem('admin_token'),
        refresh_token: localStorage.getItem('refresh_token'),
      });
    }
    return token;
  }

  private getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refresh_token');
  }

  private clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('access_token');
    localStorage.removeItem('admin_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  // Публичные методы для HTTP запросов
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    console.log('🔵 [HttpClient] get() called with:', { url, config });
    try {
      const response = await this.instance.get<T>(url, config);
      console.log('🟢 [HttpClient] get() response:', {
        url,
        status: response.status,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        hasData: !!(response.data as any)?.data,
        hasSuccess: !!(response.data as any)?.success,
      });
      return response.data;
    } catch (error) {
      console.error('🔴 [HttpClient] get() error:', {
        url,
        error: error instanceof Error ? error.message : 'Unknown error',
        response: (error as any)?.response?.data,
        status: (error as any)?.response?.status,
      });
      throw error;
    }
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.put<T>(url, data, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.delete<T>(url, config);
    return response.data;
  }

  // Метод для загрузки файлов
  async uploadFile<T = any>(url: string, file: File, onProgress?: (progress: number) => void): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    const config: AxiosRequestConfig = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    };

    const response = await this.instance.post<T>(url, formData, config);
    return response.data;
  }

  // Метод для установки токенов
  setTokens(accessToken: string, refreshToken?: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('access_token', accessToken);
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    }
  }

  // Метод для проверки авторизации
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}

// Создаем единственный экземпляр HTTP клиента
export const httpClient = new HttpClient();
export default httpClient;
