import type { NewsItem } from '@/models';
import { mockNews } from '@/data/news';

/**
 * Публичный сервис для получения данных без авторизации
 * Временный моковый источник данных (без API)
 */
export class PublicService {
  /**
   * Получить список новостей
   */
  async getNews(): Promise<NewsItem[]> {
    return [...mockNews];
  }

  /**
   * Получить новость по ID
   */
  async getNewsById(id: string): Promise<NewsItem | null> {
    const item = mockNews.find((news) => news.id === id) || null;
    return item ? { ...item } : null;
  }

  /**
   * Получить последние новости (первые N)
   */
  async getLatestNews(limit: number = 3): Promise<NewsItem[]> {
    return [...mockNews].slice(0, limit);
  }
}

export const publicService = new PublicService();
export default publicService;
