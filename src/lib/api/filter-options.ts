import type {
  DashboardFilterType,
  DashboardFilterTypes,
} from './dashboard-filter-types';

export interface FilterOption {
  name: string;
  id: string;
}

export interface TimeframeFilter {
  start: string;
  end: string;
}

export type FilterOptions = Record<
  Exclude<DashboardFilterType, 'timeframe'>,
  FilterOption[]
> & {
  [DashboardFilterTypes.TIMEFRAME]: TimeframeFilter;
};
