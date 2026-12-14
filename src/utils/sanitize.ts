import { DEFAULT_ROLL_NUMBER, MAX_ROLL_NUMBER_LENGTH } from '../constants/skillswap';

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const CONTROL_CHARS_KEEP_NL_RE = /[\u0000-\u0009\u000B-\u001F\u007F]/g;
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const NUMERIC_LITERAL_RE = /^-?\d+(?:\.\d+)?$/;

export function stripControlChars(value: string, allowNewlines = false): string {
  return value.replace(allowNewlines ? CONTROL_CHARS_KEEP_NL_RE : CONTROL_CHARS_RE, '');
}

export function sanitizeText(
  value: string,
  maxLength: number,
  allowNewlines = false
): string {
  return stripControlChars(value, allowNewlines).trim().slice(0, maxLength);
}

export function sanitizeRollNumber(
  value: string,
  fallback: string = DEFAULT_ROLL_NUMBER
): string {
  const cleaned = sanitizeText(value, MAX_ROLL_NUMBER_LENGTH, false);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function escapeCsvCell(val: string | number): string {
  const raw = typeof val === 'number' ? String(val) : stripControlChars(String(val), true);
  const safe =
    typeof val === 'number' || NUMERIC_LITERAL_RE.test(raw)
      ? raw
      : FORMULA_PREFIX_RE.test(raw)
      ? `'${raw}`
      : raw;

  if (safe.includes(',') || safe.includes('"') || safe.includes('\n') || safe.includes('\r')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
