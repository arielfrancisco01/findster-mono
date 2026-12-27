import type { NumberFormat } from './api/types';

export const normalizeNumber = (value: string) => value.toUpperCase().replace(/[\s-]+/g, '');

export const isValidNumber = (value: string, format: NumberFormat) =>
  new RegExp(format.pattern).test(normalizeNumber(value));
