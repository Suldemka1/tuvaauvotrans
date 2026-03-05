// Интерфейс для пользователя
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

// Константы ролей
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  USER: 'user',
} as const;

// Класс для работы с пользователями
export class UserModel {
  // Создание из JSON
  static fromJson(json: any): User {
    const firstName = json.firstName ?? json.first_name ?? json.firstname ?? '';
    const lastName = json.lastName ?? json.last_name ?? json.lastname ?? '';
    const phone = json.phone ?? json.phone_number ?? json.phoneNumber;
    const roles = (() => {
      if (Array.isArray(json.roles) && json.roles.length > 0) {
        return json.roles;
      }
      if (typeof json.role === 'string' && json.role.trim().length > 0) {
        return [json.role];
      }
      return [USER_ROLES.USER];
    })();

    const createdAtRaw = json.createdAt ?? json.created_at;
    const updatedAtRaw = json.updatedAt ?? json.updated_at;

    return {
      id: json.id || '',
      email: json.email || json.username || '',
      firstName,
      lastName,
      phone,
      isActive: Boolean(json.isActive ?? json.is_active ?? true),
      isEmailVerified: Boolean(json.isEmailVerified ?? json.is_email_verified),
      roles,
      createdAt: createdAtRaw ? new Date(createdAtRaw).toISOString() : new Date().toISOString(),
      updatedAt: updatedAtRaw ? new Date(updatedAtRaw).toISOString() : new Date().toISOString(),
    };
  }

  // Создание из списка JSON
  static fromList(jsonList: any[]): User[] {
    return jsonList.map(json => UserModel.fromJson(json));
  }

  // Сериализация в JSON
  static toJson(user: User): Record<string, any> {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      roles: user.roles,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  // Создание копии с обновленными полями
  static copyWith(user: User, updates: Partial<User>): User {
    return {
      ...user,
      ...updates,
    };
  }

  // Дополнительные методы для пользователей
  static getFullName(user: User): string {
    return `${user.firstName} ${user.lastName}`.trim();
  }

  static getInitials(user: User): string {
    const firstInitial = user.firstName ? user.firstName[0].toUpperCase() : '';
    const lastInitial = user.lastName ? user.lastName[0].toUpperCase() : '';
    return `${firstInitial}${lastInitial}`;
  }

  static getPrimaryRole(user: User): string {
    return user.roles.length > 0 ? user.roles[0] : USER_ROLES.USER;
  }

  static getPrimaryRoleDisplayName(user: User): string {
    return UserModel.getRoleDisplayName(UserModel.getPrimaryRole(user));
  }

  static hasRole(user: User, role: string): boolean {
    return user.roles.includes(role);
  }

  static isAdmin(user: User): boolean {
    return user.roles.includes(USER_ROLES.ADMIN) || user.roles.includes(USER_ROLES.SUPER_ADMIN);
  }

  static isSuperAdmin(user: User): boolean {
    return user.roles.includes(USER_ROLES.SUPER_ADMIN);
  }

  static isModerator(user: User): boolean {
    return user.roles.includes(USER_ROLES.MODERATOR);
  }

  static isRegularUser(user: User): boolean {
    return user.roles.length === 1 && user.roles.includes(USER_ROLES.USER);
  }

  static getRoleDisplayName(role: string): string {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return 'Суперадминистратор';
      case USER_ROLES.ADMIN:
        return 'Администратор';
      case USER_ROLES.MODERATOR:
        return 'Модератор';
      case USER_ROLES.USER:
        return 'Пользователь';
      default:
        return 'Неизвестная роль';
    }
  }

  static getRoleColor(role: string): string {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return '#9C27B0'; // Purple
      case USER_ROLES.ADMIN:
        return '#F44336'; // Red
      case USER_ROLES.MODERATOR:
        return '#FF9800'; // Orange
      case USER_ROLES.USER:
        return '#2196F3'; // Blue
      default:
        return '#9E9E9E'; // Grey
    }
  }

  static getRoleIcon(role: string): string {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return '👑';
      case USER_ROLES.ADMIN:
        return '🛡️';
      case USER_ROLES.MODERATOR:
        return '🔧';
      case USER_ROLES.USER:
        return '👤';
      default:
        return '❓';
    }
  }

  static getRoleBadge(role: string): string {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return 'SUPER';
      case USER_ROLES.ADMIN:
        return 'ADMIN';
      case USER_ROLES.MODERATOR:
        return 'MOD';
      case USER_ROLES.USER:
        return 'USER';
      default:
        return 'UNKNOWN';
    }
  }

  static getRoleBadgeColor(role: string): string {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return '#9C27B0';
      case USER_ROLES.ADMIN:
        return '#F44336';
      case USER_ROLES.MODERATOR:
        return '#FF9800';
      case USER_ROLES.USER:
        return '#2196F3';
      default:
        return '#9E9E9E';
    }
  }

  static getRoleBadgeTextColor(role: string): string {
    return '#FFFFFF';
  }

  static getRolePermissions(role: string): string[] {
    switch (role) {
      case USER_ROLES.SUPER_ADMIN:
        return [
          'users.create',
          'users.read',
          'users.update',
          'users.delete',
          'attractions.create',
          'attractions.read',
          'attractions.update',
          'attractions.delete',
          'hotels.create',
          'hotels.read',
          'hotels.update',
          'hotels.delete',
          'restaurants.create',
          'restaurants.read',
          'restaurants.update',
          'restaurants.delete',
          'events.create',
          'events.read',
          'events.update',
          'events.delete',
          'news.create',
          'news.read',
          'news.update',
          'news.delete',
          'bookings.read',
          'bookings.update',
          'settings.read',
          'settings.update',
        ];
      case USER_ROLES.ADMIN:
        return [
          'users.read',
          'users.update',
          'attractions.create',
          'attractions.read',
          'attractions.update',
          'attractions.delete',
          'hotels.create',
          'hotels.read',
          'hotels.update',
          'hotels.delete',
          'restaurants.create',
          'restaurants.read',
          'restaurants.update',
          'restaurants.delete',
          'events.create',
          'events.read',
          'events.update',
          'events.delete',
          'news.create',
          'news.read',
          'news.update',
          'news.delete',
          'bookings.read',
          'bookings.update',
          'settings.read',
        ];
      case USER_ROLES.MODERATOR:
        return [
          'attractions.read',
          'attractions.update',
          'hotels.read',
          'hotels.update',
          'restaurants.read',
          'restaurants.update',
          'events.read',
          'events.update',
          'news.read',
          'news.update',
          'bookings.read',
        ];
      case USER_ROLES.USER:
        return [
          'attractions.read',
          'hotels.read',
          'restaurants.read',
          'events.read',
          'news.read',
          'bookings.read',
        ];
      default:
        return [];
    }
  }

  static hasPermission(user: User, permission: string): boolean {
    const userPermissions = user.roles.flatMap(role => UserModel.getRolePermissions(role));
    return userPermissions.includes(permission);
  }

  static getRoleDisplayNames(user: User): string[] {
    return user.roles.map(role => UserModel.getRoleDisplayName(role));
  }

  static getRoleColors(user: User): string[] {
    return user.roles.map(role => UserModel.getRoleColor(role));
  }

  static getRoleIcons(user: User): string[] {
    return user.roles.map(role => UserModel.getRoleIcon(role));
  }

  static getRoleBadges(user: User): string[] {
    return user.roles.map(role => UserModel.getRoleBadge(role));
  }

  static getRoleBadgeColors(user: User): string[] {
    return user.roles.map(role => UserModel.getRoleBadgeColor(role));
  }

  static getRoleBadgeTextColors(user: User): string[] {
    return user.roles.map(role => UserModel.getRoleBadgeTextColor(role));
  }

  static getAllPermissions(user: User): string[] {
    return user.roles.flatMap(role => UserModel.getRolePermissions(role));
  }

  static getUniquePermissions(user: User): string[] {
    return [...new Set(UserModel.getAllPermissions(user))];
  }

  static getStatus(user: User): string {
    if (!user.isActive) {
      return 'Заблокирован';
    }
    if (!user.isEmailVerified) {
      return 'Не подтвержден';
    }
    return 'Активен';
  }

  static getStatusColor(user: User): string {
    if (!user.isActive) {
      return '#F44336'; // Red
    }
    if (!user.isEmailVerified) {
      return '#FF9800'; // Orange
    }
    return '#4CAF50'; // Green
  }

  static getStatusIcon(user: User): string {
    if (!user.isActive) {
      return '🚫';
    }
    if (!user.isEmailVerified) {
      return '⏳';
    }
    return '✅';
  }

  static getStatusText(user: User): string {
    if (!user.isActive) {
      return 'Заблокирован';
    }
    if (!user.isEmailVerified) {
      return 'Ожидает подтверждения';
    }
    return 'Активен';
  }

  static getStatusBadge(user: User): string {
    if (!user.isActive) {
      return 'BLOCKED';
    }
    if (!user.isEmailVerified) {
      return 'PENDING';
    }
    return 'ACTIVE';
  }

  static getStatusBadgeColor(user: User): string {
    if (!user.isActive) {
      return '#F44336';
    }
    if (!user.isEmailVerified) {
      return '#FF9800';
    }
    return '#4CAF50';
  }

  static getStatusBadgeTextColor(user: User): string {
    return '#FFFFFF';
  }

  static getContactInfo(user: User): string {
    if (user.phone) {
      return user.phone;
    }
    if (user.email) {
      return user.email;
    }
    return 'Контакт не указан';
  }

  static getPrimaryContact(user: User): string {
    if (user.phone) {
      return user.phone;
    }
    return user.email;
  }

  static hasContactInfo(user: User): boolean {
    return !!(user.phone || user.email);
  }

  static getPhone(user: User): string {
    return user.phone || '';
  }

  static getEmail(user: User): string {
    return user.email || '';
  }

  static hasPhone(user: User): boolean {
    return !!(user.phone && user.phone.trim());
  }

  static hasEmail(user: User): boolean {
    return !!(user.email && user.email.trim());
  }

  static getCreatedDate(user: User): string {
    try {
      return new Date(user.createdAt).toLocaleDateString('ru-RU');
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static getUpdatedDate(user: User): string {
    try {
      return new Date(user.updatedAt).toLocaleDateString('ru-RU');
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static getCreatedDateTime(user: User): string {
    try {
      return new Date(user.createdAt).toLocaleString('ru-RU');
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static getUpdatedDateTime(user: User): string {
    try {
      return new Date(user.updatedAt).toLocaleString('ru-RU');
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static isNew(user: User): boolean {
    try {
      const createdDate = new Date(user.createdAt);
      const now = new Date();
      const diffTime = now.getTime() - createdDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays < 7;
    } catch (e) {
      return false;
    }
  }

  static isRecentlyUpdated(user: User): boolean {
    try {
      const updatedDate = new Date(user.updatedAt);
      const now = new Date();
      const diffTime = now.getTime() - updatedDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays < 3;
    } catch (e) {
      return false;
    }
  }

  static getAccountAge(user: User): string {
    try {
      const createdDate = new Date(user.createdAt);
      const now = new Date();
      const diffTime = now.getTime() - createdDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        return '1 день';
      } else if (diffDays < 30) {
        return `${diffDays} дней`;
      } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return `${months} ${months === 1 ? 'месяц' : 'месяцев'}`;
      } else {
        const years = Math.floor(diffDays / 365);
        return `${years} ${years === 1 ? 'год' : 'лет'}`;
      }
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static getLastActivity(user: User): string {
    try {
      const updatedDate = new Date(user.updatedAt);
      const now = new Date();
      const diffTime = now.getTime() - updatedDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return 'Сегодня';
      } else if (diffDays === 1) {
        return 'Вчера';
      } else if (diffDays < 7) {
        return `${diffDays} дней назад`;
      } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} ${weeks === 1 ? 'неделю' : 'недель'} назад`;
      } else {
        const months = Math.floor(diffDays / 30);
        return `${months} ${months === 1 ? 'месяц' : 'месяцев'} назад`;
      }
    } catch (e) {
      return 'Неизвестно';
    }
  }

  static isValid(user: User): boolean {
    return !!(user.id && user.email && user.firstName && user.lastName);
  }

  static getValidationErrors(user: User): string[] {
    const errors: string[] = [];
    
    if (!user.id) {
      errors.push('ID обязателен');
    }
    if (!user.email) {
      errors.push('Email обязателен');
    }
    if (!user.firstName) {
      errors.push('Имя обязательно');
    }
    if (!user.lastName) {
      errors.push('Фамилия обязательна');
    }
    if (user.email && !user.email.includes('@')) {
      errors.push('Некорректный email');
    }
    if (user.roles.length === 0) {
      errors.push('Роль обязательна');
    }
    
    return errors;
  }

  static hasValidationErrors(user: User): boolean {
    return UserModel.getValidationErrors(user).length > 0;
  }

  static getValidationErrorsText(user: User): string {
    return UserModel.getValidationErrors(user).join(', ');
  }
}
