import { Seat } from '@/models';

type SeatKeyInput = {
  row: string;
  number: string;
};

const normalizeKeyPart = (value: string): string => String(value || '').trim();

const toNumber = (value: string): number => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export const buildSeatKeyVariants = ({ row, number }: SeatKeyInput): string[] => {
  const rowKey = normalizeKeyPart(row);
  const numberKey = normalizeKeyPart(number);
  const rowNum = toNumber(rowKey);
  const numberNum = toNumber(numberKey);

  const keys = [
    `${rowKey}-${numberKey}`,
    `${rowNum || rowKey}-${numberNum || numberKey}`,
    `${rowKey}-${numberNum || numberKey}`,
    `${rowNum || rowKey}-${numberKey}`,
    `${rowKey.padStart(2, '0')}-${numberKey.padStart(2, '0')}`,
    `${rowKey.padStart(3, '0')}-${numberKey.padStart(3, '0')}`,
    `${rowNum}-${numberNum}`,
  ];

  return Array.from(new Set(keys.filter((key) => key && key !== '-')));
};

export const buildSeatsMap = (seats: Seat[]): Map<string, Seat> => {
  const map = new Map<string, Seat>();

  seats.forEach((seat) => {
    const rowKey = normalizeKeyPart(String(seat.row || ''));
    const numberKey = normalizeKeyPart(String(seat.number || ''));
    const keys = buildSeatKeyVariants({ row: rowKey, number: numberKey });

    keys.forEach((key) => {
      if (!map.has(key)) {
        map.set(key, seat);
      }
    });
  });

  return map;
};

export const findSeatInMap = (
  map: Map<string, Seat>,
  params: SeatKeyInput,
): Seat | null => {
  const keysToTry = buildSeatKeyVariants(params);

  for (const key of keysToTry) {
    const seat = map.get(key);
    if (seat) {
      return seat;
    }
  }

  return null;
};
