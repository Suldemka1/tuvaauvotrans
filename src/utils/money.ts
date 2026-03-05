export type MoneyInput = number | string | null | undefined;

const normalizeNumber = (value: number | string): number => {
  if (typeof value === 'number') return value;
  const normalized = value.replace(/\s+/g, '').replace(',', '.');
  return Number(normalized);
};

export const rublesToKopecks = (value: MoneyInput): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const num = normalizeNumber(value);
  if (Number.isNaN(num)) return undefined;
  return Math.round(num * 100);
};

export const kopecksToRubles = (value: MoneyInput): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const num = normalizeNumber(value);
  if (Number.isNaN(num)) return undefined;
  return num / 100;
};
