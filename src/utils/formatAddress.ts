import { BaseEntityUtils } from '@/models/BaseEntity';

/**
 * Приводит адрес (строка или объект) к строковому виду.
 */
export const formatAddress = (addressData: unknown): string => {
  return BaseEntityUtils.parseAddress(addressData as any);
};















