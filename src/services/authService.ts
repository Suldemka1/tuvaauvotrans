// Типы для авторизации
export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  isActive: boolean;
  role: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: UserProfile;
  tokens: AuthTokens;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

// Константы для ролей
export const ROLES = {
  USER: 'user',
  ORGANIZER: 'organizer',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
} as const;

// Константы для прав доступа
export const PERMISSIONS = {
  READ_PROFILE: 'read_profile',
  UPDATE_PROFILE: 'update_profile',
  CREATE_BOOKING: 'create_booking',
  READ_BOOKINGS: 'read_bookings',
  MANAGE_NEWS: 'manage_news',
  MANAGE_EVENTS: 'manage_events',
  MANAGE_COMMENTS: 'manage_comments',
  APPROVE_CONTENT: 'approve_content',
  MANAGE_USERS: 'manage_users',
  MANAGE_ATTRACTIONS: 'manage_attractions',
  MANAGE_HOTELS: 'manage_hotels',
  MANAGE_RESTAURANTS: 'manage_restaurants',
  MANAGE_SHOPS: 'manage_shops',
  MANAGE_AUDIO_GUIDES: 'manage_audio_guides',
  MANAGE_PRODUCTS: 'manage_products',
  VIEW_ANALYTICS: 'view_analytics',
  SYSTEM_SETTINGS: 'system_settings',
  ALL_PERMISSIONS: 'all_permissions',
} as const;

import { API_ENDPOINTS } from '@/config/api';
import httpClient from '@/lib/httpClient';
import { AxiosResponse } from 'axios';

class AuthService {
  private static readonly TOKEN_KEY = 'access_token';
  private static readonly USER_KEY = 'user';
  private static readonly ADMIN_TOKEN_KEY = 'admin_token';
  private static readonly LOCAL_ADMIN_LOGIN = 'admin';
  private static readonly LOCAL_ADMIN_PASSWORD = 'Q-123456';
  private static readonly LOCAL_ADMIN_TOKEN = 'local-admin-token';

  // Авторизация администратора
  static async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const data = await httpClient.post<any>(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        password,
      });

      console.log('Login response:', data);

      // Парсим ответ - ответ приходит в формате { user: {...}, tokens: {...} }
      const tokens = data.tokens || {
        access_token: data.access_token || data.AccessToken,
        refresh_token: data.refresh_token || data.RefreshToken,
        expires_in: data.expires_in || 3600,
        token_type: data.token_type || 'Bearer',
      };

      console.log('Parsed tokens:', tokens);
      console.log('Access token exists:', !!tokens.access_token);
      console.log('Access token value:', tokens.access_token ? tokens.access_token.substring(0, 20) + '...' : 'missing');

      const user = data.user || data.User || {
        id: data.user?.id || data.id,
        email: data.user?.email || data.email,
        firstName: data.user?.first_name || data.user?.firstName || data.first_name || '',
        lastName: data.user?.last_name || data.user?.lastName || data.last_name || '',
        phone: data.user?.phone || data.phone,
        isActive: data.user?.is_active ?? data.user?.isActive ?? data.is_active ?? true,
        role: data.user?.role || data.role || 'user',
        createdAt: data.user?.created_at || data.created_at,
        updatedAt: data.user?.updated_at || data.updated_at,
      };

      // Нормализуем пользователя к формату UserProfile (snake_case -> camelCase)
      const normalizedUser: UserProfile = {
        id: user.id || '',
        email: user.email || email,
        firstName: user.first_name || user.firstName || '',
        lastName: user.last_name || user.lastName || '',
        phone: user.phone,
        isActive: user.is_active ?? user.isActive ?? true,
        role: user.role || 'user',
        createdAt: user.created_at || user.createdAt,
        updatedAt: user.updated_at || user.updatedAt,
      };

      console.log('Normalized user:', normalizedUser);

      // Сохраняем токены - используем оба способа для гарантии
      if (tokens.access_token) {
        // Способ 1: через httpClient
        httpClient.setTokens(tokens.access_token, tokens.refresh_token);
        
        // Способ 2: напрямую в localStorage для гарантии сохранения
        if (typeof window !== 'undefined') {
          localStorage.setItem(this.TOKEN_KEY, tokens.access_token);
          if (tokens.refresh_token) {
            localStorage.setItem('refresh_token', tokens.refresh_token);
          }
          console.log('Tokens saved to localStorage:', {
            access_token: localStorage.getItem(this.TOKEN_KEY) ? 'saved' : 'missing',
            refresh_token: localStorage.getItem('refresh_token') ? 'saved' : 'missing',
            tokenKey: this.TOKEN_KEY,
          });
        }
      } else {
        console.error('Access token is missing in response!');
        throw new Error('Access token не получен от сервера');
      }
      
      // Сохраняем пользователя в localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.USER_KEY, JSON.stringify(normalizedUser));
        console.log('User saved to localStorage:', {
          userKey: this.USER_KEY,
          userSaved: !!localStorage.getItem(this.USER_KEY),
        });
      }

      const authResponse: AuthResponse = {
        user: normalizedUser,
        tokens: tokens as AuthTokens,
      };

      return authResponse;
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(`Ошибка авторизации: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Авторизация организатора
  static async loginOrganizer(email: string, password: string): Promise<AuthResponse> {
    try {
      const data = await httpClient.post<any>(API_ENDPOINTS.AUTH.LOGIN_ORGANIZER, {
        email,
        password,
      });
      // Переиспользуем существующую логику нормализации/сохранения через login()
      // но без второго запроса: копируем нужные части
      const tokens = data.tokens || {
        access_token: data.access_token || data.AccessToken,
        refresh_token: data.refresh_token || data.RefreshToken,
        expires_in: data.expires_in || 3600,
        token_type: data.token_type || 'Bearer',
      };
      const user = data.user || data.User || {
        id: data.user?.id || data.id,
        email: data.user?.email || data.email,
        firstName: data.user?.first_name || data.user?.firstName || data.first_name || '',
        lastName: data.user?.last_name || data.user?.lastName || data.last_name || '',
        phone: data.user?.phone || data.phone,
        isActive: data.user?.is_active ?? data.user?.isActive ?? data.is_active ?? true,
        role: data.user?.role || data.role || 'user',
        createdAt: data.user?.created_at || data.created_at,
        updatedAt: data.user?.updated_at || data.updated_at,
      };
      const normalizedUser: UserProfile = {
        id: user.id || '',
        email: user.email || email,
        firstName: user.first_name || user.firstName || '',
        lastName: user.last_name || user.lastName || '',
        phone: user.phone,
        isActive: user.is_active ?? user.isActive ?? true,
        role: user.role || 'user',
        createdAt: user.created_at || user.createdAt,
        updatedAt: user.updated_at || user.updatedAt,
      };
      if (tokens.access_token) {
        httpClient.setTokens(tokens.access_token, tokens.refresh_token);
        if (typeof window !== 'undefined') {
          localStorage.setItem(this.TOKEN_KEY, tokens.access_token);
          if (tokens.refresh_token) {
            localStorage.setItem('refresh_token', tokens.refresh_token);
          }
        }
      } else {
        throw new Error('Access token не получен от сервера');
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.USER_KEY, JSON.stringify(normalizedUser));
      }
      return { user: normalizedUser, tokens: tokens as AuthTokens };
    } catch (error) {
      console.error('LoginOrganizer error:', error);
      throw new Error(`Ошибка авторизации: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Регистрация пользователя (портал / admin)
  static async register(payload: RegisterRequest): Promise<AuthResponse> {
    try {
      const data = await httpClient.post<any>(API_ENDPOINTS.AUTH.REGISTER, payload);

      const tokens = data.tokens || {
        access_token: data.access_token || data.AccessToken,
        refresh_token: data.refresh_token || data.RefreshToken,
        expires_in: data.expires_in || 3600,
        token_type: data.token_type || 'Bearer',
      };

      const user = data.user || data.User || {
        id: data.user?.id || data.id,
        email: data.user?.email || data.email,
        firstName: data.user?.first_name || data.user?.firstName || data.first_name || '',
        lastName: data.user?.last_name || data.user?.lastName || data.last_name || '',
        phone: data.user?.phone || data.phone,
        isActive: data.user?.is_active ?? data.user?.isActive ?? data.is_active ?? true,
        role: data.user?.role || data.role || 'user',
        createdAt: data.user?.created_at || data.created_at,
        updatedAt: data.user?.updated_at || data.updated_at,
      };

      const normalizedUser: UserProfile = {
        id: user.id || '',
        email: user.email || payload.email,
        firstName: user.first_name || user.firstName || '',
        lastName: user.last_name || user.lastName || '',
        phone: user.phone,
        isActive: user.is_active ?? user.isActive ?? true,
        role: user.role || 'user',
        createdAt: user.created_at || user.createdAt,
        updatedAt: user.updated_at || user.updatedAt,
      };

      if (!tokens.access_token) {
        throw new Error('Access token не получен от сервера');
      }

      httpClient.setTokens(tokens.access_token, tokens.refresh_token);
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.TOKEN_KEY, tokens.access_token);
        if (tokens.refresh_token) {
          localStorage.setItem('refresh_token', tokens.refresh_token);
        }
        localStorage.setItem(this.USER_KEY, JSON.stringify(normalizedUser));
      }

      return { user: normalizedUser, tokens: tokens as AuthTokens };
    } catch (error) {
      console.error('Register error:', error);
      throw new Error(`Ошибка регистрации: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Регистрация организатора (концертная система)
  static async registerOrganizer(payload: RegisterRequest): Promise<AuthResponse> {
    try {
      const data = await httpClient.post<any>(API_ENDPOINTS.AUTH.REGISTER_ORGANIZER, payload);

      const tokens = data.tokens || {
        access_token: data.access_token || data.AccessToken,
        refresh_token: data.refresh_token || data.RefreshToken,
        expires_in: data.expires_in || 3600,
        token_type: data.token_type || 'Bearer',
      };

      const user = data.user || data.User || {
        id: data.user?.id || data.id,
        email: data.user?.email || data.email,
        firstName: data.user?.first_name || data.user?.firstName || data.first_name || '',
        lastName: data.user?.last_name || data.user?.lastName || data.last_name || '',
        phone: data.user?.phone || data.phone,
        isActive: data.user?.is_active ?? data.user?.isActive ?? data.is_active ?? true,
        role: data.user?.role || data.role || 'organizer',
        createdAt: data.user?.created_at || data.created_at,
        updatedAt: data.user?.updated_at || data.updated_at,
      };

      const normalizedUser: UserProfile = {
        id: user.id || '',
        email: user.email || payload.email,
        firstName: user.first_name || user.firstName || '',
        lastName: user.last_name || user.lastName || '',
        phone: user.phone,
        isActive: user.is_active ?? user.isActive ?? true,
        role: user.role || 'organizer',
        createdAt: user.created_at || user.createdAt,
        updatedAt: user.updated_at || user.updatedAt,
      };

      if (!tokens.access_token) {
        throw new Error('Access token не получен от сервера');
      }

      httpClient.setTokens(tokens.access_token, tokens.refresh_token);
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.TOKEN_KEY, tokens.access_token);
        if (tokens.refresh_token) {
          localStorage.setItem('refresh_token', tokens.refresh_token);
        }
        localStorage.setItem(this.USER_KEY, JSON.stringify(normalizedUser));
      }

      return { user: normalizedUser, tokens: tokens as AuthTokens };
    } catch (error) {
      console.error('RegisterOrganizer error:', error);
      throw new Error(`Ошибка регистрации: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Подтверждение email по ссылке
  static async verifyEmail(token: string): Promise<any> {
    if (!token) {
      throw new Error('Token is required');
    }
    const url = `${API_ENDPOINTS.AUTH.VERIFY_EMAIL}?token=${encodeURIComponent(token)}`;
    return httpClient.get<any>(url);
  }

  // Получить ссылку для повторной верификации email
  static async getVerificationLink(): Promise<any> {
    return httpClient.get<any>(API_ENDPOINTS.AUTH.VERIFICATION_LINK);
  }

  // Выход из системы
  static async logout(): Promise<boolean> {
    try {
      // Уведомляем сервер о выходе
      try {
        await httpClient.post(API_ENDPOINTS.AUTH.LOGOUT);
      } catch (error) {
        // Игнорируем ошибки при выходе
      }

      // Очищаем локальные данные
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.ADMIN_TOKEN_KEY);
      localStorage.removeItem('refresh_token');
      localStorage.removeItem(this.USER_KEY);

      return true;
    } catch (error) {
      return false;
    }
  }

  // Локальная авторизация администратора (временная логика для публичного доступа)
  static loginLocalAdmin(login: string, password: string): AuthResponse | null {
    if (login !== this.LOCAL_ADMIN_LOGIN || password !== this.LOCAL_ADMIN_PASSWORD) {
      return null;
    }

    const tokens: AuthTokens = {
      access_token: this.LOCAL_ADMIN_TOKEN,
      refresh_token: '',
      expires_in: 3600,
      token_type: 'Bearer',
    };

    const user: UserProfile = {
      id: 'local-admin',
      email: login,
      firstName: 'Администратор',
      lastName: '',
      isActive: true,
      role: ROLES.ADMIN,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, tokens.access_token);
      localStorage.setItem(this.ADMIN_TOKEN_KEY, tokens.access_token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    return { user, tokens };
  }

  // Получает текущего администратора
  static getCurrentAdmin(): UserProfile | null {
    try {
      const userJson = localStorage.getItem(this.USER_KEY);

      if (!userJson) {
        return null;
      }

      return JSON.parse(userJson);
    } catch (error) {
      return null;
    }
  }

  // Получает токен администратора
  static getToken(): string | null {
    try {
      return localStorage.getItem(this.TOKEN_KEY);
    } catch (error) {
      return null;
    }
  }

  // Проверяет, аутентифицирован ли пользователь
  static async isAuthenticated(): Promise<boolean> {
    try {
      const user = this.getCurrentAdmin();
      const token = this.getToken();

      if (!user || !token) {
        return false;
      }

      // Проверяем базовые условия - токен существует и пользователь активен
      if (!user.isActive) {
        return false;
      }

      // Не делаем запрос на сервер при каждой проверке, чтобы избежать проблем с сетью
      // Токен валиден, если он существует и пользователь активен
      // При необходимости можно добавить проверку срока действия токена
      return true;
    } catch (error) {
      console.error('isAuthenticated error:', error);
      return false;
    }
  }

  // Проверяет валидность токена на сервере (опциональная проверка)
  private static async validateToken(token: string): Promise<boolean> {
    try {
      await httpClient.get(API_ENDPOINTS.AUTH.VALIDATE);
      return true;
    } catch (error) {
      // Если сервер недоступен или эндпоинт не существует, считаем токен валидным локально
      // Это позволяет работать даже если эндпоинт валидации недоступен
      console.warn('Token validation endpoint unavailable, using local validation');
      return true;
    }
  }

  // Обновляет токен
  static async refreshToken(): Promise<boolean> {
    try {
      const currentToken = this.getToken();

      if (!currentToken) {
        return false;
      }

      const data = await httpClient.post<{ accessToken: string }>(API_ENDPOINTS.AUTH.REFRESH);
      httpClient.setTokens(data.accessToken);
      return true;
    } catch (error) {
      return false;
    }
  }


  // Проверяет, имеет ли пользователь определенную роль
  static hasRole(role: string): boolean {
    try {
      const user = this.getCurrentAdmin();
      if (!user) {
        return false;
      }

      return user.role === role;
    } catch (error) {
      return false;
    }
  }

  // Проверяет, имеет ли пользователь определенное право
  static hasPermission(permission: string): boolean {
    try {
      const user = this.getCurrentAdmin();
      if (!user) {
        return false;
      }

      const userRole = user.role;
      return this.getRolePermissions(userRole).includes(permission);
    } catch (error) {
      return false;
    }
  }

  // Получает права для определенной роли
  private static getRolePermissions(role: string): string[] {
    switch (role) {
      case ROLES.USER:
        return [
          PERMISSIONS.READ_PROFILE,
          PERMISSIONS.UPDATE_PROFILE,
          PERMISSIONS.CREATE_BOOKING,
          PERMISSIONS.READ_BOOKINGS,
        ];

      case ROLES.MODERATOR:
        return [
          PERMISSIONS.READ_PROFILE,
          PERMISSIONS.UPDATE_PROFILE,
          PERMISSIONS.CREATE_BOOKING,
          PERMISSIONS.READ_BOOKINGS,
          PERMISSIONS.MANAGE_NEWS,
          PERMISSIONS.MANAGE_EVENTS,
          PERMISSIONS.MANAGE_COMMENTS,
          PERMISSIONS.APPROVE_CONTENT,
        ];

      case ROLES.ADMIN:
        return [
          PERMISSIONS.READ_PROFILE,
          PERMISSIONS.UPDATE_PROFILE,
          PERMISSIONS.CREATE_BOOKING,
          PERMISSIONS.READ_BOOKINGS,
          PERMISSIONS.MANAGE_NEWS,
          PERMISSIONS.MANAGE_EVENTS,
          PERMISSIONS.MANAGE_COMMENTS,
          PERMISSIONS.APPROVE_CONTENT,
          PERMISSIONS.MANAGE_USERS,
          PERMISSIONS.MANAGE_ATTRACTIONS,
          PERMISSIONS.MANAGE_HOTELS,
          PERMISSIONS.MANAGE_RESTAURANTS,
          PERMISSIONS.MANAGE_SHOPS,
          PERMISSIONS.MANAGE_AUDIO_GUIDES,
          PERMISSIONS.MANAGE_PRODUCTS,
          PERMISSIONS.VIEW_ANALYTICS,
        ];

      case ROLES.SUPER_ADMIN:
        return [PERMISSIONS.ALL_PERMISSIONS];

      default:
        return [];
    }
  }

  // Проверяет, имеет ли пользователь доступ к админ-панели
  static hasAdminAccess(): boolean {
    return this.hasRole(ROLES.ADMIN) || this.hasRole(ROLES.SUPER_ADMIN);
  }

  // Доступ к backoffice (тикетинг/кабинет организатора)
  static hasBackofficeAccess(): boolean {
    return this.hasRole(ROLES.ORGANIZER)
      || this.hasRole(ROLES.MODERATOR)
      || this.hasRole(ROLES.ADMIN)
      || this.hasRole(ROLES.SUPER_ADMIN);
  }

  // Проверяет, имеет ли пользователь валидную админ-сессию
  static async hasValidAdminSession(): Promise<boolean> {
    try {
      const user = this.getCurrentAdmin();
      const token = this.getToken();

      console.log('hasValidAdminSession check:', { 
        hasUser: !!user, 
        hasToken: !!token,
        userRole: user?.role,
        isActive: user?.isActive 
      });

      if (!user || !token) {
        console.log('hasValidAdminSession: No user or token');
        return false;
      }

      if (!user.isActive) {
        console.log('hasValidAdminSession: User is not active');
        return false;
      }

      // Упрощенная проверка - не делаем запрос на сервер, проверяем только локально
      // Токен считается валидным, если он существует и пользователь активен
      const isAuthValid = await this.isAuthenticated();
      console.log('hasValidAdminSession: isAuthenticated =', isAuthValid);

      if (!isAuthValid) {
        return false;
      }

      const hasAdminRights = this.hasAdminAccess();
      console.log('hasValidAdminSession: hasAdminRights =', hasAdminRights, 'role =', user.role);
      
      return hasAdminRights;
    } catch (error) {
      console.error('hasValidAdminSession error:', error);
      return false;
    }
  }

  // Получает отображаемое название роли
  static getRoleDisplayName(role: string): string {
    switch (role) {
      case ROLES.USER:
        return 'Пользователь';
      case ROLES.MODERATOR:
        return 'Модератор';
      case ROLES.ADMIN:
        return 'Администратор';
      case ROLES.SUPER_ADMIN:
        return 'Супер-администратор';
      default:
        return role;
    }
  }

  // Получает список всех ролей для выбора
  static getAllRoles(): Array<{ value: string; label: string }> {
    return [
      { value: ROLES.USER, label: 'Пользователь' },
      { value: ROLES.MODERATOR, label: 'Модератор' },
      { value: ROLES.ADMIN, label: 'Администратор' },
      { value: ROLES.SUPER_ADMIN, label: 'Супер-администратор' },
    ];
  }
}

export default AuthService;
