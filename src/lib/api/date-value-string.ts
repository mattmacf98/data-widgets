import type { DateValue } from '@internationalized/date';
import { CalendarDateTime } from '@internationalized/date';

export const getDateValueString = (
  value: DateValue,
  timezone: string
): string => {
  const date = value.toDate(timezone);
  const month = String(value.month).padStart(2, '0');
  const day = String(value.day).padStart(2, '0');
  const year = value.year;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
};

interface ReadFailure {
  success: false;
  error: string;
}

interface ReadSuccess {
  success: true;
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
}

type ReadResult = ReadSuccess | ReadFailure;

const readDateValueString = (value: string): ReadResult => {
  const parts = value.split(' ');
  if (parts.length !== 2) {
    return {
      success: false,
      error: 'Invalid date format.',
    };
  }

  const datePart = parts[0];
  const timePart = parts[1];

  if (!datePart || !timePart) {
    return {
      success: false,
      error: 'Invalid date format.',
    };
  }

  const dateComponents = datePart.split('/').map(Number);
  const timeComponents = timePart.split(':').map(Number);

  if (dateComponents.length !== 3 || timeComponents.length !== 3) {
    return {
      success: false,
      error: 'Invalid date format.',
    };
  }

  const month = dateComponents[0];
  const day = dateComponents[1];
  const year = dateComponents[2];
  const hours = timeComponents[0];
  const minutes = timeComponents[1];
  const seconds = timeComponents[2];

  if (
    month !== undefined &&
    day !== undefined &&
    year !== undefined &&
    hours !== undefined &&
    minutes !== undefined &&
    seconds !== undefined
  ) {
    return { success: true, year, month, day, hours, minutes, seconds };
  }

  return {
    success: false,
    error: 'Invalid date format.',
  };
};

interface ParseFailure {
  success: false;
  error: string;
}

interface ParseSuccess {
  success: true;
  date: DateValue;
}

type ParseResult = ParseSuccess | ParseFailure;

export const parseDateValueString = (value: string): ParseResult => {
  const result = readDateValueString(value);
  if (!result.success) {
    return { success: false, error: result.error };
  }

  return {
    success: true,
    date: new CalendarDateTime(
      result.year,
      result.month,
      result.day,
      result.hours,
      result.minutes,
      result.seconds
    ),
  };
};

interface DateFromDateValueStringSuccess {
  success: true;
  date: Date;
}

interface DateFromDateValueStringFailure {
  success: false;
  error: string;
}

type DateFromDateValueStringResult =
  | DateFromDateValueStringSuccess
  | DateFromDateValueStringFailure;

export const dateFromDateValueString = (
  value: string
): DateFromDateValueStringResult => {
  const result = readDateValueString(value);
  if (!result.success) {
    return { success: false, error: result.error };
  }

  return {
    success: true,
    date: new Date(
      result.year,
      result.month - 1,
      result.day,
      result.hours,
      result.minutes,
      result.seconds
    ),
  };
};