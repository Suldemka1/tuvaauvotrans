// Интерфейс для файлов
export interface IAsset {
  id: string;
  type: string;
  link: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
}

// Класс для работы с файлами
export class FileModel {
  id: string;
  type: string;
  link: string;

  constructor(data: IAsset) {
    this.id = data.id;
    this.type = data.type;
    this.link = data.link;
  }

  // Создание из JSON
  static fromJson(json: any): IAsset {
    return {
      id: json.id || '',
      type: json.type || '',
      link: json.link || '',
      originalName: json.originalName || json.original_name,
      mimeType: json.mimeType || json.mime_type,
      size: json.size,
    };
  }

  // Создание из списка JSON
  static fromList(jsonList: any[]): IAsset[] {
    return jsonList.map(json => FileModel.fromJson(json));
  }

  // Сериализация в JSON
  toJson(): Record<string, any> {
    return {
      id: this.id,
      type: this.type,
      link: this.link,
    };
  }

  // Проверить, является ли файл изображением
  isImage(): boolean {
    return this.type.startsWith('image');
  }

  // Проверить, является ли файл аудио
  isAudio(): boolean {
    return this.type.startsWith('audio');
  }

  // Проверить, является ли файл видео
  isVideo(): boolean {
    return this.type.startsWith('video');
  }

  // Проверить, является ли файл документом
  isDocument(): boolean {
    return this.type.startsWith('application') || this.type.includes('pdf') || this.type.includes('doc');
  }

  // Получить расширение файла
  getExtension(): string {
    const parts = this.link.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  // Получить имя файла
  getFileName(): string {
    const parts = this.link.split('/');
    return parts[parts.length - 1] || '';
  }

  // Получить размер файла (если доступен)
  getFileSize(): string {
    // В реальном приложении размер может приходить с сервера
    return 'Неизвестно';
  }

  // Проверить, валиден ли файл
  isValid(): boolean {
    return !!(this.id && this.type && this.link);
  }

  // Получить MIME-тип
  getMimeType(): string {
    const extension = this.getExtension();
    const mimeTypes: Record<string, string> = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
      'mp4': 'video/mp4',
      'avi': 'video/avi',
      'mov': 'video/quicktime',
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'ogg': 'audio/ogg',
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    
    return mimeTypes[extension] || 'application/octet-stream';
  }

  // Получить иконку для типа файла
  getFileIcon(): string {
    if (this.isImage()) return '🖼️';
    if (this.isAudio()) return '🎵';
    if (this.isVideo()) return '🎬';
    if (this.isDocument()) return '📄';
    return '📁';
  }

  // Получить цвет для типа файла
  getFileColor(): string {
    if (this.isImage()) return '#4CAF50';
    if (this.isAudio()) return '#FF9800';
    if (this.isVideo()) return '#F44336';
    if (this.isDocument()) return '#2196F3';
    return '#9E9E9E';
  }
}
