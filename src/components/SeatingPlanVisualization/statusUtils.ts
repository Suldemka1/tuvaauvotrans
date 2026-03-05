import { Seat, SeatStatus } from '@/models';

type StatusOptions = {
  isIncludedInEvent?: boolean;
};

type SeatDisplayStatus = {
  text: string;
  color: 'green' | 'orange' | 'red' | 'default' | 'purple';
};

export const getStatusColor = (
  status: SeatStatus | string,
  options?: StatusOptions,
): string => {
  if (options?.isIncludedInEvent === false) {
    return '#722ED1';
  }
  const statusStr = String(status).toLowerCase();
  switch (statusStr) {
    case 'available':
      return '#52c41a';
    case 'reserved':
      return '#faad14';
    case 'occupied':
    case 'sold':
      return '#ff4d4f';
    case 'blocked':
      return '#8c8c8c';
    default:
      return '#cccccc';
  }
};

export const getStatusText = (status: SeatStatus | string): string => {
  const statusStr = String(status).toLowerCase();
  switch (statusStr) {
    case 'available':
      return 'Доступно';
    case 'reserved':
      return 'Забронировано';
    case 'occupied':
    case 'sold':
      return 'Занято';
    case 'blocked':
      return 'Заблокировано';
    default:
      return 'Неизвестно';
  }
};

export const getSeatDisplayStatus = (seatInfo?: Seat): SeatDisplayStatus => {
  if (!seatInfo) return { text: 'Неизвестно', color: 'default' };
  if (seatInfo.isIncludedInEvent === false) {
    return { text: 'Исключено из продажи', color: 'purple' };
  }
  const statusText = getStatusText(seatInfo.status);
  const statusStr = String(seatInfo.status).toLowerCase();
  if (statusStr === 'available') return { text: statusText, color: 'green' };
  if (statusStr === 'reserved') return { text: statusText, color: 'orange' };
  if (statusStr === 'blocked') return { text: statusText, color: 'default' };
  if (['occupied', 'sold', 'used'].includes(statusStr)) {
    return { text: statusText, color: 'red' };
  }
  return { text: statusText, color: 'default' };
};

export const canSellSeat = (seatInfo?: Seat): boolean => {
  if (!seatInfo) return false;
  if (seatInfo.isIncludedInEvent === false) return false;
  const statusStr = String(seatInfo.status).toLowerCase();
  return statusStr === 'available';
};
