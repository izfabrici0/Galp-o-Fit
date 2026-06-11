import {
  format,
  isToday as fnsIsToday,
  isFuture,
  addDays,
  nextWednesday,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** Ensure we always work with a Date object */
function toDate(date: string | Date): Date {
  return typeof date === 'string' ? parseISO(date) : date
}

/**
 * Format: "10 jun 2026"
 */
export function formatDate(date: string | Date): string {
  return format(toDate(date), 'dd MMM yyyy', { locale: ptBR })
}

/**
 * Format: "quarta-feira, 10 de junho"
 */
export function formatDateFull(date: string | Date): string {
  return format(toDate(date), "EEEE, dd 'de' MMMM", { locale: ptBR })
}

/**
 * Format: "10/06"
 */
export function formatDateShort(date: string | Date): string {
  return format(toDate(date), 'dd/MM', { locale: ptBR })
}

/**
 * Returns true if the date is today.
 */
export function isToday(date: string | Date): boolean {
  return fnsIsToday(toDate(date))
}

/**
 * Returns true if the date is in the future (excludes today).
 */
export function isFutureDate(date: string | Date): boolean {
  return isFuture(toDate(date))
}

/**
 * Returns the next `count` Wednesdays starting from today.
 * If today is Wednesday, the first result is the *next* Wednesday.
 */
export function getNextWednesdays(count: number): Date[] {
  const wednesdays: Date[] = []
  let cursor = new Date()

  for (let i = 0; i < count; i++) {
    cursor = nextWednesday(cursor)
    wednesdays.push(cursor)
    cursor = addDays(cursor, 1) // move past current Wednesday
  }

  return wednesdays
}

/**
 * Returns the day-of-week name in pt-BR, e.g. "quarta-feira".
 */
export function getDayOfWeek(date: string | Date): string {
  return format(toDate(date), 'EEEE', { locale: ptBR })
}
