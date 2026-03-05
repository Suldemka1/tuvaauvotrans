import { FileModel, IAsset } from './File';

// Интерфейс для новости
export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  cover?: IAsset | string | null;
  author: string;
  publishDate: string;
  isPremium: boolean;
  tags?: string[];
}

// Класс для работы с новостями
export class NewsItemModel {
  // Создание из JSON
  static fromJson(json: any): NewsItem {
    return {
      id: json.id || '',
      title: json.title || '',
      summary: json.summary || '',
      content: json.content || '',
      cover:
        typeof json.cover === 'string'
          ? json.cover
          : json.cover
            ? FileModel.fromJson(json.cover)
            : undefined,
      author: json.author || '',
      publishDate: json.publish_date ? new Date(json.publish_date).toISOString() : new Date().toISOString(),
      isPremium: Boolean(json.is_premium),
      tags: Array.isArray(json.tags) ? json.tags : [],
    };
  }

  // Дополнительные методы для новостей
  static getFormattedDate(newsItem: NewsItem): string {
    const months = [
      'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня',
      'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'
    ];

    const date = new Date(newsItem.publishDate);
    return `${date.getDate()} ${months[date.getMonth()]}, ${date.getFullYear()}`;
  }

  static isFresh(newsItem: NewsItem): boolean {
    const now = new Date();
    const publishDate = new Date(newsItem.publishDate);
    const diffTime = now.getTime() - publishDate.getTime();
    const diffHours = diffTime / (1000 * 60 * 60);
    return diffHours < 24;
  }


  static getExcerpt(newsItem: NewsItem, maxLength: number = 150): string {
    if (newsItem.summary) {
      return newsItem.summary.length > maxLength 
        ? newsItem.summary.substring(0, maxLength) + '...'
        : newsItem.summary;
    }
    
    return newsItem.content.length > maxLength 
      ? newsItem.content.substring(0, maxLength) + '...'
      : newsItem.content;
  }

  static getReadingTime(newsItem: NewsItem): string {
    // Примерный расчет времени чтения (200 слов в минуту)
    const wordsPerMinute = 200;
    const wordCount = newsItem.content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    
    if (minutes === 1) {
      return '1 минута чтения';
    } else if (minutes < 5) {
      return `${minutes} минуты чтения`;
    } else {
      return `${minutes} минут чтения`;
    }
  }

  static getCategory(newsItem: NewsItem): string {
    // Определяем категорию по контенту
    const content = newsItem.content.toLowerCase();
    const title = newsItem.title.toLowerCase();

    if (content.includes('культур') || content.includes('искусств') || title.includes('культур') || title.includes('искусств')) {
      return 'Культура';
    }
    if (content.includes('спорт') || content.includes('соревнование') || title.includes('спорт') || title.includes('соревнование')) {
      return 'Спорт';
    }
    if (content.includes('туризм') || content.includes('путешеств') || title.includes('туризм') || title.includes('путешеств')) {
      return 'Туризм';
    }
    if (content.includes('событи') || content.includes('мероприяти') || title.includes('событи') || title.includes('мероприяти')) {
      return 'События';
    }
    if (content.includes('истори') || content.includes('традици') || title.includes('истори') || title.includes('традици')) {
      return 'История';
    }

    return 'Новости';
  }

  static getCategoryIcon(newsItem: NewsItem): string {
    const category = NewsItemModel.getCategory(newsItem);
    
    switch (category) {
      case 'Культура': return '🎭';
      case 'Спорт': return '⚽';
      case 'Туризм': return '🗺️';
      case 'События': return '🎉';
      case 'Новости': return '📰';
      case 'История': return '📚';
      default: return '📄';
    }
  }

  static getCategoryColor(newsItem: NewsItem): string {
    const category = NewsItemModel.getCategory(newsItem);
    
    switch (category) {
      case 'Культура': return '#9C27B0';
      case 'Спорт': return '#4CAF50';
      case 'Туризм': return '#2196F3';
      case 'События': return '#F44336';
      case 'Новости': return '#FF9800';
      case 'История': return '#607D8B';
      default: return '#9E9E9E';
    }
  }

  static getStatus(newsItem: NewsItem): string {
    if (NewsItemModel.isFresh(newsItem)) {
      return 'Свежая';
    }
    
    const now = new Date();
    const publishDate = new Date(newsItem.publishDate);
    const diffTime = now.getTime() - publishDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 7) {
      return 'Недавняя';
    } else if (diffDays <= 30) {
      return 'Актуальная';
    } else {
      return 'Архивная';
    }
  }

  static getStatusColor(newsItem: NewsItem): string {
    const status = NewsItemModel.getStatus(newsItem);
    
    switch (status) {
      case 'Свежая': return '#4CAF50';
      case 'Недавняя': return '#8BC34A';
      case 'Актуальная': return '#FF9800';
      case 'Архивная': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  }

  static getPriority(newsItem: NewsItem): string {
    if (newsItem.isPremium) {
      return 'Высокий';
    }
    
    if (NewsItemModel.isFresh(newsItem)) {
      return 'Средний';
    }
    
    return 'Низкий';
  }

  static getMainTags(newsItem: NewsItem, maxCount: number = 3): string[] {
    return newsItem.tags?.slice(0, maxCount) || [];
  }

  static getAdditionalTagsCount(newsItem: NewsItem, maxCount: number = 3): number {
    return Math.max(0, (newsItem.tags?.length || 0) - maxCount);
  }

  static getContentLength(newsItem: NewsItem): string {
    const wordCount = newsItem.content.split(/\s+/).length;
    
    if (wordCount < 100) {
      return 'Короткая';
    } else if (wordCount < 500) {
      return 'Средняя';
    } else if (wordCount < 1000) {
      return 'Длинная';
    } else {
      return 'Очень длинная';
    }
  }
}
