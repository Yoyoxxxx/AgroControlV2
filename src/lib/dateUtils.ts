/**
 * Genera un UUID v4 compatible con columnas uuid de PostgreSQL/Supabase
 */
export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Convierte un timestamptz (o fecha actual) al formato YYYY-MM-DDTHH:mm para <input type="datetime-local">
 */
export function toDateTimeLocalValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const pad = (n: number) => String(n).padStart(2, '0');

  return `${safeDate.getFullYear()}-${pad(safeDate.getMonth() + 1)}-${pad(
    safeDate.getDate()
  )}T${pad(safeDate.getHours())}:${pad(safeDate.getMinutes())}`;
}

/**
 * Convierte un valor de <input type="datetime-local"> a ISO string (timestamptz)
 */
export function fromDateTimeLocalToIso(value: string): string {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString()
    : parsed.toISOString();
}

/**
 * Convierte un timetz/time (o hora actual) al formato HH:mm para <input type="time">
 */
export function toTimeInputValue(timeStr?: string): string {
  if (timeStr && /^\d{2}:\d{2}/.test(timeStr)) {
    return timeStr.slice(0, 5);
  }
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

/**
 * Convierte HH:mm a HH:mm:ss±HH:mm para columnas timetz de PostgreSQL
 */
export function toTimeTzValue(timeInput: string): string {
  const base =
    timeInput.length === 5 ? `${timeInput}:00` : timeInput || '00:00:00';
  if (/[+-]\d{2}(:\d{2})?$/.test(base) || base.endsWith('Z')) {
    return base;
  }
  const offsetMin = -new Date().getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(offsetMin);
  const hh = String(Math.floor(absMin / 60)).padStart(2, '0');
  const mm = String(absMin % 60).padStart(2, '0');
  return `${base}${sign}${hh}:${mm}`;
}
