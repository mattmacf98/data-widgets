import type { ValueOf } from 'type-fest';

export const DashboardFilterTypes = {
  LOCATION: 'location',
  MACHINE: 'machine',
  FRAGMENT: 'fragment',
  TIMEFRAME: 'timeframe',
} as const;

export type DashboardFilterType = ValueOf<typeof DashboardFilterTypes>;
