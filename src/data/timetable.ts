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

export const mockTimetable: TimetableItem[] = [
  {
    id: 'route-000',
    from: 'Кызыл',
    to: 'Туран',
    price: 520,
    departure: '2026-02-27T17:20:00+07:00',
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
    id: 'route-001',
    from: 'Кызыл',
    to: 'Ак-Довурак',
    price: 950,
    departure: '2026-02-28T08:30:00+07:00',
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
    id: 'route-002',
    from: 'Кызыл',
    to: 'Чадан',
    price: 720,
    departure: '2026-02-28T10:00:00+07:00',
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
    id: 'route-003',
    from: 'Кызыл',
    to: 'Туран',
    price: 520,
    departure: '2026-02-28T12:45:00+07:00',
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
    id: 'route-004',
    from: 'Кызыл',
    to: 'Самагалтай',
    price: 1100,
    departure: '2026-02-28T15:15:00+07:00',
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
    id: 'route-005',
    from: 'Ак-Довурак',
    to: 'Кызыл',
    price: 950,
    departure: '2026-03-01T07:40:00+07:00',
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
    id: 'route-006',
    from: 'Чадан',
    to: 'Кызыл',
    price: 720,
    departure: '2026-03-01T09:20:00+07:00',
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
    id: 'route-007',
    from: 'Кызыл',
    to: 'Шагонар',
    price: 640,
    departure: '2026-03-01T11:10:00+07:00',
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
    id: 'route-008',
    from: 'Кызыл',
    to: 'Эрзин',
    price: 1350,
    departure: '2026-03-01T13:30:00+07:00',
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
