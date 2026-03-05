import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { CashierDateGroup, CashierDateRange, CashierEvent, CashierEventSchedule } from '../model/types';

interface GroupEventsParams {
  events: CashierEvent[];
  searchQuery: string;
  dateRange: CashierDateRange;
  locale?: string;
}

const DEFAULT_DURATION_MINUTES = 60;

function isOutsideRange(date: dayjs.Dayjs, range: CashierDateRange): boolean {
  if (!range) {
    return false;
  }
  const [start, end] = range;
  if (start && date.isBefore(start, 'day')) {
    return true;
  }
  if (end && date.isAfter(end, 'day')) {
    return true;
  }
  return false;
}

function buildSchedules(eventItem: CashierEvent): CashierEventSchedule[] {
  if (eventItem.schedules && eventItem.schedules.length > 0) {
    return eventItem.schedules;
  }
  return [
    {
      id: eventItem.id,
      startDate: eventItem.startDate ?? new Date().toISOString(),
      duration: DEFAULT_DURATION_MINUTES,
    },
  ];
}

export function groupEventsByDate({
  events,
  searchQuery,
  dateRange,
  locale = 'ru',
}: GroupEventsParams): CashierDateGroup[] {
  dayjs.locale(locale);
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const groupedMap: Record<string, CashierEventSchedule[]> = {};
  const eventMap: Record<string, CashierEvent> = {};
  events.forEach((eventItem) => {
    if (normalizedSearch && !eventItem.name.toLowerCase().includes(normalizedSearch)) {
      return;
    }
    const schedules = buildSchedules(eventItem);
    schedules.forEach((schedule) => {
      const scheduleDate = dayjs(schedule.startDate);
      if (isOutsideRange(scheduleDate, dateRange)) {
        return;
      }
      const dateKey = scheduleDate.format('YYYY-MM-DD');
      if (!groupedMap[dateKey]) {
        groupedMap[dateKey] = [];
      }
      groupedMap[dateKey].push(schedule);
      eventMap[eventItem.id] = eventItem;
    });
  });
  return Object.keys(groupedMap)
    .sort()
    .map((dateKey) => {
      const schedules = groupedMap[dateKey].sort((a, b) => {
        const dateA = new Date(a.startDate).getTime();
        const dateB = new Date(b.startDate).getTime();
        return dateA - dateB;
      });
      const groupedByEvent = schedules.reduce<Record<string, CashierEventSchedule[]>>((acc, schedule) => {
        const eventId = schedule.eventId || schedule.id.split(':')[0] || '';
        const resolvedEventId = schedule.eventId || schedule.id || '';
        const key = eventId || resolvedEventId;
        if (!acc[key]) {
          acc[key] = [];
        }
        acc[key].push(schedule);
        return acc;
      }, {});
      const items = Object.entries(groupedByEvent)
        .map(([eventId, eventSchedules]) => {
          const event =
            eventMap[eventId] ||
            eventMap[eventSchedules[0].eventId || ''] ||
            eventMap[eventSchedules[0].id];
          if (!event) {
            return null;
          }
          return { event, schedules: eventSchedules };
        })
        .filter((item): item is { event: CashierEvent; schedules: CashierEventSchedule[] } => Boolean(item));
      return {
        dateKey,
        displayDate: dayjs(dateKey).format('D MMMM YYYY, dddd'),
        items,
      };
    });
}
