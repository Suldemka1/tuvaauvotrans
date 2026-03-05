export type LocalNewsStatus = 'draft' | 'published';
export type LocalTripStatus = 'scheduled' | 'delayed' | 'cancelled';
export type LocalBusStatus = 'active' | 'maintenance' | 'inactive';
export type LocalDriverStatus = 'active' | 'on_leave' | 'inactive';
export type LocalServiceStatus = 'active' | 'inactive';

export interface BaseLocalEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalNews extends BaseLocalEntity {
  title: string;
  summary: string;
  content: string;
  author: string;
  publishDate: string;
  isPremium: boolean;
  tags: string[];
  status: LocalNewsStatus;
}

export interface LocalArticle extends BaseLocalEntity {
  title: string;
  summary: string;
  content: string;
  author: string;
  publishDate: string;
}

export interface LocalTrip extends BaseLocalEntity {
  routeNumber: string;
  from: string;
  to: string;
  busId?: string;
  driverId?: string;
  stops: {
    name: string;
    time: string;
    durationMinutes: number;
  }[];
  departureTime: string;
  arrivalTime: string;
  price: number;
  status: LocalTripStatus;
}

export interface LocalBus extends BaseLocalEntity {
  fleetNumber: string;
  model: string;
  plateNumber: string;
  seats: number;
  status: LocalBusStatus;
  assignedRoute?: string;
}

export interface LocalDriver extends BaseLocalEntity {
  fullName: string;
  phone: string;
  licenseNumber: string;
  status: LocalDriverStatus;
  assignedBus?: string;
}

export interface LocalService extends BaseLocalEntity {
  title: string;
  description: string;
  price: number;
  status: LocalServiceStatus;
}

export type LocalEntityKey = 'news' | 'articles' | 'trips' | 'buses' | 'drivers' | 'services';

export interface LocalStoreData {
  version: 1;
  news: LocalNews[];
  articles: LocalArticle[];
  trips: LocalTrip[];
  buses: LocalBus[];
  drivers: LocalDriver[];
  services: LocalService[];
}

const STORE_KEY = 'tuva_admin_store_v1';

const createId = (prefix: string) => {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
};

const createDefaultStore = (): LocalStoreData => {
  const now = new Date().toISOString();
  return {
    version: 1,
    news: [
      {
        id: createId('news'),
        title: 'Запуск обновленного расписания',
        summary: 'Мы обновили расписание междугородних рейсов и добавили новые направления.',
        content: 'Пассажирам рекомендуется заранее уточнять время отправления и прибытия в кассах и на сайте.',
        author: 'Администратор',
        publishDate: now,
        isPremium: false,
        tags: ['расписание', 'обновление'],
        status: 'published',
        createdAt: now,
        updatedAt: now,
      },
    ],
    articles: [
      {
        id: createId('article'),
        title: 'Новые сервисы для пассажиров',
        summary: 'Обзор сервисов, которые помогают планировать поездки быстрее.',
        content: 'Мы развиваем онлайн-каналы и сервисы уведомлений, чтобы поездки были удобнее.',
        author: 'Редакция',
        publishDate: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
    trips: [
      {
        id: createId('trip'),
        routeNumber: 'ТТ-101',
        from: 'Кызыл',
        to: 'Ак-Довурак',
        busId: '',
        driverId: '',
        stops: [
          {
            name: 'Шагонар',
            time: now,
            durationMinutes: 10,
          },
        ],
        departureTime: now,
        arrivalTime: now,
        price: 850,
        status: 'scheduled',
        createdAt: now,
        updatedAt: now,
      },
    ],
    buses: [
      {
        id: createId('bus'),
        fleetNumber: 'A-12',
        model: 'ПАЗ Вектор Next',
        plateNumber: 'А123ТУ17',
        seats: 29,
        status: 'active',
        assignedRoute: 'ТТ-101',
        createdAt: now,
        updatedAt: now,
      },
    ],
    drivers: [
      {
        id: createId('driver'),
        fullName: 'Салчак Ооржак',
        phone: '+7 (999) 000-12-34',
        licenseNumber: '77AA123456',
        status: 'active',
        assignedBus: 'A-12',
        createdAt: now,
        updatedAt: now,
      },
    ],
    services: [
      {
        id: createId('service'),
        title: 'Онлайн-покупка билетов',
        description: 'Покупка билетов и возвраты без очередей.',
        price: 0,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
};

const normalizeStore = (raw: Partial<LocalStoreData> | null | undefined): LocalStoreData => {
  const defaults = createDefaultStore();
  if (!raw || typeof raw !== 'object') return defaults;

  return {
    version: 1,
    news: Array.isArray(raw.news) ? raw.news : defaults.news,
    articles: Array.isArray(raw.articles) ? raw.articles : defaults.articles,
    trips: Array.isArray(raw.trips)
      ? raw.trips.map((trip) => ({
          ...trip,
          busId: trip.busId ?? '',
          driverId: trip.driverId ?? '',
          stops: Array.isArray(trip.stops) ? trip.stops : [],
        }))
      : defaults.trips,
    buses: Array.isArray(raw.buses) ? raw.buses : defaults.buses,
    drivers: Array.isArray(raw.drivers) ? raw.drivers : defaults.drivers,
    services: Array.isArray(raw.services) ? raw.services : defaults.services,
  };
};

const loadStore = (): LocalStoreData => {
  if (typeof window === 'undefined') {
    return createDefaultStore();
  }

  const raw = localStorage.getItem(STORE_KEY);
  if (!raw) {
    const initial = createDefaultStore();
    localStorage.setItem(STORE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    const normalized = normalizeStore(parsed);
    localStorage.setItem(STORE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    const initial = createDefaultStore();
    localStorage.setItem(STORE_KEY, JSON.stringify(initial));
    return initial;
  }
};

const saveStore = (data: LocalStoreData): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
};

export const getEntities = <K extends LocalEntityKey>(key: K): LocalStoreData[K] => {
  const store = loadStore();
  return store[key];
};

export const getEntityById = <K extends LocalEntityKey>(key: K, id: string): LocalStoreData[K][number] | null => {
  const store = loadStore();
  const items = store[key] as Array<{ id: string }>;
  const found = items.find((item) => item.id === id);
  return (found as LocalStoreData[K][number]) || null;
};

export const createEntity = <K extends LocalEntityKey>(key: K, data: Omit<LocalStoreData[K][number], 'id' | 'createdAt' | 'updatedAt'>): LocalStoreData[K][number] => {
  const store = loadStore();
  const now = new Date().toISOString();
  const entity = {
    ...data,
    id: createId(key),
    createdAt: now,
    updatedAt: now,
  } as LocalStoreData[K][number];

  const updated = [entity, ...(store[key] as LocalStoreData[K])];
  const nextStore = { ...store, [key]: updated } as LocalStoreData;
  saveStore(nextStore);
  return entity;
};

export const updateEntity = <K extends LocalEntityKey>(
  key: K,
  id: string,
  data: Partial<Omit<LocalStoreData[K][number], 'id' | 'createdAt' | 'updatedAt'>>
): LocalStoreData[K][number] | null => {
  const store = loadStore();
  const items = store[key] as Array<{ id: string; createdAt: string }>;
  const nextItems = items.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      ...data,
      updatedAt: new Date().toISOString(),
    };
  }) as LocalStoreData[K];

  const nextStore = { ...store, [key]: nextItems } as LocalStoreData;
  saveStore(nextStore);
  const updated = nextItems.find((item) => item.id === id);
  return (updated as LocalStoreData[K][number]) || null;
};

export const deleteEntity = <K extends LocalEntityKey>(key: K, id: string): void => {
  const store = loadStore();
  const items = store[key] as Array<{ id: string }>;
  const nextItems = items.filter((item) => item.id !== id) as LocalStoreData[K];
  const nextStore = { ...store, [key]: nextItems } as LocalStoreData;
  saveStore(nextStore);
};

export const getAdminStats = () => {
  const store = loadStore();
  return {
    news: store.news.length,
    articles: store.articles.length,
    trips: store.trips.length,
    buses: store.buses.length,
    drivers: store.drivers.length,
    services: store.services.length,
  };
};

export const refreshLocalStore = () => loadStore();
