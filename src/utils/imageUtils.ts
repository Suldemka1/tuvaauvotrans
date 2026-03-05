/**
 * Утилиты для работы с изображениями
 */

/**
 * Нормализация URL изображения
 * Преобразует относительные пути в полные URL с базовым адресом API
 */
export const normalizeImageUrl = (url: string | undefined): string | null => {
  if (!url || url.trim() === '') return null;

  const trimmed = url.trim();
  // Оставляем data/base64 как есть
  if (trimmed.startsWith('data:') || trimmed.includes('base64,')) {
    return trimmed;
  }
  
  // Если URL уже полный, возвращаем как есть
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  
  // Если URL относительный и начинается с /files/, добавляем базовый URL API
  if (trimmed.startsWith('/files/')) {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://stage.api.program-kyzyl.ru';
    return `${apiBaseUrl}${trimmed}`;
  }
  
  // Если просто относительный путь, добавляем базовый URL
  if (trimmed.startsWith('/')) {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://stage.api.program-kyzyl.ru';
    return `${apiBaseUrl}${trimmed}`;
  }
  
  // Если без слэша, добавляем /files/ и базовый URL
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://stage.api.program-kyzyl.ru';
  return `${apiBaseUrl}/files/${trimmed}`;
};

/**
 * Получить изображение cover из сущности
 */
export const getCoverImage = (
  cover?: { link?: string } | string | null,
  images?: Array<{ link?: string } | string> | null
): string => {
  let result = ATTRACTION_PLACEHOLDER;
  // Обработка cover
  if (cover) {
    if (typeof cover === 'string') {
      result = normalizeImageUrl(cover) ?? result;
      return result;
    } else if (cover && typeof cover === 'object' && 'link' in cover) {
      result = normalizeImageUrl(cover.link) ?? result;
      return result;
    }
  }
  
  // Fallback на первое изображение из массива images
  if (images && images.length > 0) {
    const firstImage = images[0];
    if (typeof firstImage === 'string') {
      result = normalizeImageUrl(firstImage) ?? result;
      return result;
    } else if (firstImage && typeof firstImage === 'object' && 'link' in firstImage) {
      result = normalizeImageUrl(firstImage.link) ?? result;
      return result;
    }
  }
  
  return result;
};

/**
 * SVG placeholder для отелей
 */
export const HOTEL_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QntC70LjQstC10Lg8L3RleHQ+PC9zdmc+';

/**
 * SVG placeholder для событий
 */
export const EVENT_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QodCx0L7Qu9GM0YjQtdC90LjQtTwvdGV4dD48L3N2Zz4=';

/**
 * SVG placeholder для достопримечательностей
 */
export const ATTRACTION_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QtNC+0L/Rg9GC0YPRgtGB0Y8g0LTQu9GP0YXQuNC60LDRhjwvdGV4dD48L3N2Zz4=';

/**
 * SVG placeholder для ресторанов
 */
export const RESTAURANT_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QoNGD0YHRgtC+0LvQuNGC0LDRgtGM0LU8L3RleHQ+PC9zdmc+';

/**
 * SVG placeholder для магазинов
 */
export const SHOP_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QnNGD0LzQsNGP0YLRjDwvdGV4dD48L3N2Zz4=';

/**
 * SVG placeholder для культурных мест
 */
export const CULTURAL_PLACE_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QutGD0LvRjNGP0L3RgtCwINC/0LvQuNGB0YLQsDwvdGV4dD48L3N2Zz4=';


/**
 * SVG placeholder для новостей
 */
export const NEWS_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDEyMDAgNjAwIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9ItCi0YPQstCw0LDQstGC0L7RgtGA0LDQvdGBIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0idHQtYmciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzBGMUQzMiIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMUY0QjdBIiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0idHQtYWNjZW50IiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMCI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNGNkY5RkYiIHN0b3Atb3BhY2l0eT0iMC45MiIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjRTVFREY4IiBzdG9wLW9wYWNpdHk9IjAuOTIiIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTIwMCIgaGVpZ2h0PSI2MDAiIHJ4PSIzNiIgZmlsbD0idXJsKCN0dC1iZykiIC8+CiAgPGNpcmNsZSBjeD0iOTgwIiBjeT0iLTQwIiByPSIyODAiIGZpbGw9IiMxQzM1NTUiIG9wYWNpdHk9IjAuNTUiIC8+CiAgPGNpcmNsZSBjeD0iMTIwIiBjeT0iNjIwIiByPSIyMjAiIGZpbGw9IiMxQzM1NTUiIG9wYWNpdHk9IjAuMzUiIC8+CgogIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDgwIDkwKSI+CiAgICA8cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iNTIwIiBoZWlnaHQ9IjQyMCIgcng9IjI4IiBmaWxsPSJ1cmwoI3R0LWFjY2VudCkiIC8+CiAgICA8cmVjdCB4PSI0MCIgeT0iNzAiIHdpZHRoPSIzNDAiIGhlaWdodD0iNzAiIHJ4PSIxNiIgZmlsbD0iIzBGMUQzMiIgb3BhY2l0eT0iMC45MiIgLz4KICAgIDxyZWN0IHg9IjQwMCIgeT0iNzAiIHdpZHRoPSI4MCIgaGVpZ2h0PSI3MCIgcng9IjE2IiBmaWxsPSIjMEYxRDMyIiBvcGFjaXR5PSIwLjkyIiAvPgogICAgPHJlY3QgeD0iNDAiIHk9IjE3MCIgd2lkdGg9IjQ0MCIgaGVpZ2h0PSIyMiIgcng9IjExIiBmaWxsPSIjMEYxRDMyIiBvcGFjaXR5PSIwLjM1IiAvPgogICAgPHJlY3QgeD0iNDAiIHk9IjIxMiIgd2lkdGg9IjM2MCIgaGVpZ2h0PSIyMiIgcng9IjExIiBmaWxsPSIjMEYxRDMyIiBvcGFjaXR5PSIwLjM1IiAvPgogICAgPHJlY3QgeD0iNDAiIHk9IjI1NCIgd2lkdGg9IjI4MCIgaGVpZ2h0PSIyMiIgcng9IjExIiBmaWxsPSIjMEYxRDMyIiBvcGFjaXR5PSIwLjM1IiAvPgogICAgPGNpcmNsZSBjeD0iMTIwIiBjeT0iMzUwIiByPSIzMCIgZmlsbD0iIzBGMUQzMiIgLz4KICAgIDxjaXJjbGUgY3g9IjM2MCIgY3k9IjM1MCIgcj0iMzAiIGZpbGw9IiMwRjFEMzIiIC8+CiAgICA8Y2lyY2xlIGN4PSIxMjAiIGN5PSIzNTAiIHI9IjEwIiBmaWxsPSIjRjZGOUZGIiAvPgogICAgPGNpcmNsZSBjeD0iMzYwIiBjeT0iMzUwIiByPSIxMCIgZmlsbD0iI0Y2RjlGRiIgLz4KICA8L2c+CgogIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDY0MCAyMDApIiBmaWxsPSIjRjZGOUZGIj4KICAgIDx0ZXh0IHg9IjAiIHk9IjAiIGZvbnQtZmFtaWx5PSInVFQgVHJhdmVscyBOZXh0JywgJ0FyaWFsJywgc2Fucy1zZXJpZiIgZm9udC1zaXplPSI0NCIgZm9udC13ZWlnaHQ9IjgwMCI+CiAgICAgINCi0YPQstCw0LDQstGC0L7RgtGA0LDQvdGBCiAgICA8L3RleHQ+CiAgICA8dGV4dCB4PSIwIiB5PSI1NCIgZm9udC1mYW1pbHk9IidUVCBUcmF2ZWxzIE5leHQnLCAnQXJpYWwnLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjIyIiBmb250LXdlaWdodD0iNjAwIiBvcGFjaXR5PSIwLjg1Ij4KICAgICAg0J3QvtCy0L7RgdGC0Lgg0Lgg0L7QsdGK0Y/QstC70LXQvdC40Y8KICAgIDwvdGV4dD4KICAgIDxyZWN0IHg9IjAiIHk9IjkwIiB3aWR0aD0iMzYwIiBoZWlnaHQ9IjEwIiByeD0iNSIgZmlsbD0iI0Y2RjlGRiIgb3BhY2l0eT0iMC4zNSIgLz4KICAgIDxyZWN0IHg9IjAiIHk9IjExNCIgd2lkdGg9IjMwMCIgaGVpZ2h0PSIxMCIgcng9IjUiIGZpbGw9IiNGNkY5RkYiIG9wYWNpdHk9IjAuMzUiIC8+CiAgPC9nPgo8L3N2Zz4K';
