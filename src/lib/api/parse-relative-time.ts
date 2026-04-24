//  Pulled from: https://github.com/cmaurer/relative.time.parser/blob/master/src/relative.time.parser.js
import { type DateTimeDuration, now } from '@internationalized/date';
import { parseInt } from 'lodash-es';

const parseRegex =
  /^now(?:-(?<time>\d+)(?<unit>seconds?|sec|s|minutes?|min|m|hours?|hr|h|days?|d|weeks?|wk|w|months?|mon|years?|yrs|yr|y))?$/iu;

const units = {
  // eslint-disable-next-line id-length
  s: 'seconds',
  sec: 'seconds',
  second: 'seconds',
  seconds: 'seconds',
  // eslint-disable-next-line id-length
  m: 'minutes',
  min: 'minutes',
  minute: 'minutes',
  minutes: 'minutes',
  h: 'hours',
  hr: 'hours',
  hour: 'hours',
  hours: 'hours',
  // eslint-disable-next-line id-length
  d: 'days',
  day: 'days',
  days: 'days',
  w: 'weeks',
  wk: 'weeks',
  week: 'weeks',
  weeks: 'weeks',
  mon: 'months',
  month: 'months',
  months: 'months',
  y: 'years',
  yr: 'years',
  yrs: 'years',
  year: 'years',
  years: 'years',
} as const;

export const parseRelativeTime = (input: string) => {
  const normalized = input.trim().toLowerCase();
  const match = parseRegex.exec(normalized);
  if (!match) {
    return undefined;
  }

  const time = match.groups?.time;
  const unit = match.groups?.unit;
  if (!time || !unit) {
    return now('UTC');
  }

  const normalizedUnit = units[unit.toLowerCase() as keyof typeof units];
  const value = parseInt(time, 10);
  if (Number.isNaN(value)) {
    return undefined;
  }

  const duration: DateTimeDuration = { [normalizedUnit]: value };
  const current = now('UTC');
  const result = current.subtract(duration);
  return result;
};