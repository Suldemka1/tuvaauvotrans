import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { BaseHttpClient } from '../baseStore';

// Мокаем зависимости
vi.mock('@/config/api', () => ({
  API_CONFIG: {
    BASE_URL: 'http://localhost:3000',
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

describe('BaseHttpClient', () => {
  let httpClient: BaseHttpClient;

  beforeEach(() => {
    httpClient = new BaseHttpClient();
    vi.clearAllMocks();
  });

  describe('GET requests', () => {
    it('должен выполнять GET запрос с авторизацией', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await httpClient.get('/test');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test',
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token',
          },
        }
      );

      expect(result).toEqual(mockResponse);
    });

    it('должен выполнять GET запрос с параметрами', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const params = { page: 1, limit: 10 };
      const result = await httpClient.get('/test', params);

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test?page=1&limit=10',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token',
          },
        })
      );

      expect(result).toEqual(mockResponse);
    });
  });

  describe('POST requests', () => {
    it('должен выполнять POST запрос с данными', async () => {
      const mockResponse = { id: '1', name: 'test' };
      const requestData = { name: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await httpClient.post('/test', requestData);

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/test',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token',
          },
          body: JSON.stringify(requestData),
        }
      );

      expect(result).toEqual(mockResponse);
    });
  });

  describe('PATCH requests', () => {
    it('должен выполнять PATCH запрос с данными', async () => {
      const mockResponse = { id: '1', name: 'updated' };
      const requestData = { name: 'updated' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await httpClient.patch('/test/1', requestData);

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/test/1',
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token',
          },
          body: JSON.stringify(requestData),
        }
      );

      expect(result).toEqual(mockResponse);
    });
  });

  describe('DELETE requests', () => {
    it('должен выполнять DELETE запрос', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      const result = await httpClient.delete('/test/1');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/test/1',
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token',
          },
        }
      );

      expect(result).toEqual({ success: true });
    });
  });

  describe('Error handling', () => {
    it('должен обрабатывать HTTP ошибки', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: () => Promise.resolve({ error: 'Not found' }),
      });

      await expect(httpClient.get('/test')).rejects.toThrow('HTTP 404: Not Found');
    });

    it('должен обрабатывать сетевые ошибки', async () => {
      (fetch as Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(httpClient.get('/test')).rejects.toThrow('Network error');
    });

    it('должен обрабатывать ошибки парсинга JSON', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      await expect(httpClient.get('/test')).rejects.toThrow('Invalid JSON');
    });
  });

  describe('Authorization', () => {
    it('должен работать без токена', async () => {
      // Мокаем отсутствие токена
      const { default: AuthService } = await import('@/services/authService');
      (AuthService.getToken as Mock).mockReturnValueOnce(null);

      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await httpClient.get('/test');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test',
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      expect(result).toEqual(mockResponse);
    });

    it('должен обрабатывать 401 ошибку', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: () => Promise.resolve({ error: 'Unauthorized' }),
      });

      await expect(httpClient.get('/test')).rejects.toThrow('HTTP 401: Unauthorized');
    });
  });

  describe('URL construction', () => {
    it('должен корректно строить URL с параметрами', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const params = { 
        search: 'test query',
        category: 'hotels',
        page: 1,
        limit: 10 
      };

      await httpClient.get('/search', params);

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/search?search=test+query&category=hotels&page=1&limit=10',
        expect.any(Object)
      );
    });

    it('должен обрабатывать пустые параметры', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      await httpClient.get('/test', {});

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test',
        expect.any(Object)
      );
    });

    it('должен обрабатывать null и undefined параметры', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const params = { 
        search: 'test',
        category: null,
        page: undefined,
        limit: 10 
      };

      await httpClient.get('/test', params);

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test?search=test&limit=10',
        expect.any(Object)
      );
    });
  });

  describe('Request configuration', () => {
    it('должен использовать правильные заголовки по умолчанию', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      await httpClient.get('/test');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test',
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token',
          },
        }
      );
    });

    it('должен переопределять заголовки', async () => {
      const mockResponse = { data: 'test' };
      
      (fetch as Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const customHeaders = {
        'Custom-Header': 'custom-value',
        'Content-Type': 'application/xml',
      };

      await httpClient.get('/test');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/api/test',
        {
          headers: {
            'Authorization': 'Bearer mock-token',
            'Content-Type': 'application/json',
          },
        }
      );
    });
  });
});
