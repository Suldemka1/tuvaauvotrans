export type TimetableItem = {
  id: string;
  from: string;
  to: string;
  price: number;
  departure: string;
  stops: string[];
  freeSeats: number;
  driver: {
    name: string;
    experienceYears: number;
    phone: string;
  };
  bus: {
    plateNumber: string;
    model: string;
    capacity: number;
    lastServiceDate: string;
  };
};

const TUVA_UTC_OFFSET_HOURS = 7;
const MS_IN_DAY = 24 * 60 * 60 * 1000;
const TOTAL_DAYS_AHEAD = 30;

type TimetableTemplate = Omit<TimetableItem, 'id' | 'departure'> & {
  departureTime: string;
};

const pad = (value: number) => String(value).padStart(2, '0');

const getTuvaTodayUtc = () => {
  const now = new Date();
  const shift = TUVA_UTC_OFFSET_HOURS * 60 * 60 * 1000;
  const tuvaNow = new Date(now.getTime() + shift);
  return new Date(
    Date.UTC(tuvaNow.getUTCFullYear(), tuvaNow.getUTCMonth(), tuvaNow.getUTCDate())
  );
};

const buildDeparture = (baseDateUtc: Date, dayOffset: number, departureTime: string) => {
  const departureDateUtc = new Date(baseDateUtc.getTime() + dayOffset * MS_IN_DAY);
  const [hours, minutes] = departureTime.split(':').map(Number);
  return `${departureDateUtc.getUTCFullYear()}-${pad(departureDateUtc.getUTCMonth() + 1)}-${pad(
    departureDateUtc.getUTCDate()
  )}T${pad(hours)}:${pad(minutes)}:00+07:00`;
};

const hashString = (value: string) => {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return hash;
};

const createRandom = (seed: number) => {
  let current = seed >>> 0;
  return () => {
    current = (current * 1664525 + 1013904223) >>> 0;
    return current / 4294967296;
  };
};

const randomInt = (random: () => number, min: number, max: number) =>
  Math.floor(random() * (max - min + 1)) + min;

const timetableTemplates: TimetableTemplate[] = [
  {
    from: 'Кызыл',
    to: 'Туран',
    price: 520,
    departureTime: '17:20',
    stops: ['Вавилинский Затон'],
    freeSeats: 18,
    driver: {
      name: 'Айдын Ондар',
      experienceYears: 8,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'М 245 АВ 17',
      model: 'ПАЗ Вектор Next',
      capacity: 29,
      lastServiceDate: '2026-02-15',
    },
  },
  {
    from: 'Кызыл',
    to: 'Ак-Довурак',
    price: 950,
    departureTime: '08:30',
    stops: ['Чадан', 'Эрзин'],
    freeSeats: 11,
    driver: {
      name: 'Чечен Салчак',
      experienceYears: 12,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'А 517 КТ 17',
      model: 'НЕФАЗ 5299',
      capacity: 45,
      lastServiceDate: '2026-02-10',
    },
  },
  {
    from: 'Кызыл',
    to: 'Чадан',
    price: 720,
    departureTime: '10:00',
    stops: ['Шагонар'],
    freeSeats: 22,
    driver: {
      name: 'Аяс Монгуш',
      experienceYears: 6,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'Т 406 МР 17',
      model: 'ПАЗ 32054',
      capacity: 34,
      lastServiceDate: '2026-02-18',
    },
  },
  {
    from: 'Кызыл',
    to: 'Туран',
    price: 520,
    departureTime: '12:45',
    stops: ['Вавилинский Затон'],
    freeSeats: 27,
    driver: {
      name: 'Кара-Кыс Куулар',
      experienceYears: 5,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'С 118 НА 17',
      model: 'ЛиАЗ 5256',
      capacity: 40,
      lastServiceDate: '2026-02-12',
    },
  },
  {
    from: 'Кызыл',
    to: 'Самагалтай',
    price: 1100,
    departureTime: '15:15',
    stops: ['Кунгуртуг'],
    freeSeats: 14,
    driver: {
      name: 'Саян Ооржак',
      experienceYears: 10,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'Р 904 ХТ 17',
      model: 'ГАЗель Next',
      capacity: 18,
      lastServiceDate: '2026-02-08',
    },
  },
  {
    from: 'Ак-Довурак',
    to: 'Кызыл',
    price: 950,
    departureTime: '07:40',
    stops: ['Чадан'],
    freeSeats: 9,
    driver: {
      name: 'Доржу Хертек',
      experienceYears: 14,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'О 332 ВР 17',
      model: 'НЕФАЗ 5299',
      capacity: 45,
      lastServiceDate: '2026-02-05',
    },
  },
  {
    from: 'Чадан',
    to: 'Кызыл',
    price: 720,
    departureTime: '09:20',
    stops: ['Шагонар'],
    freeSeats: 20,
    driver: {
      name: 'Азас Сарыг',
      experienceYears: 7,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'В 611 ТА 17',
      model: 'ПАЗ Вектор Next',
      capacity: 29,
      lastServiceDate: '2026-02-13',
    },
  },
  {
    from: 'Кызыл',
    to: 'Шагонар',
    price: 640,
    departureTime: '11:10',
    stops: [],
    freeSeats: 16,
    driver: {
      name: 'Саяна Олзей',
      experienceYears: 9,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'Н 018 СС 17',
      model: 'ПАЗ 32054',
      capacity: 34,
      lastServiceDate: '2026-02-11',
    },
  },
  {
    from: 'Кызыл',
    to: 'Эрзин',
    price: 1350,
    departureTime: '13:30',
    stops: ['Самагалтай'],
    freeSeats: 12,
    driver: {
      name: 'Эрмек Ховалыг',
      experienceYears: 11,
      phone: '+7 (960) 778-15-55',
    },
    bus: {
      plateNumber: 'К 740 ЕО 17',
      model: 'ЛиАЗ 5256',
      capacity: 40,
      lastServiceDate: '2026-02-09',
    },
  },
];

const baseDateUtc = getTuvaTodayUtc();

export const mockTimetable: TimetableItem[] = Array.from(
  { length: TOTAL_DAYS_AHEAD + 1 },
  (_, dayOffset) => {
    const dailyRoutes = timetableTemplates.map((template, templateIndex) => {
      const { departureTime, ...routeData } = template;
      return {
        ...routeData,
        id: `route-${dayOffset}-${templateIndex}`,
        departure: buildDeparture(baseDateUtc, dayOffset, departureTime),
      };
    });
    const dailySeed = hashString(dailyRoutes[0].departure.slice(0, 10));
    const random = createRandom(dailySeed);
    const removeCount = randomInt(random, 1, Math.min(5, dailyRoutes.length - 1));
    const routeIndexes = dailyRoutes.map((_, index) => index);

    for (let index = routeIndexes.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [routeIndexes[index], routeIndexes[swapIndex]] = [routeIndexes[swapIndex], routeIndexes[index]];
    }

    const indexesToDelete = new Set(routeIndexes.slice(0, removeCount));
    return dailyRoutes.filter((_, index) => !indexesToDelete.has(index));
  }
).flat();
