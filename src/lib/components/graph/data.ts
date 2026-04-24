export interface DataQuantityAndTime {
  time: Date;
  dataQuantityGB: number;
}

export const sortData = (data: DataQuantityAndTime[]) => {
  return data.toSorted((coord1, coord2) =>
    dateComparator(coord1.time, coord2.time)
  );
};

// Sort dates in ascending order
const dateComparator = (date1: Date, date2: Date): number =>
  date1.getTime() - date2.getTime();

export const getTimeDomain = (
  dates: Date[]
): [earliestDate: Date, latestDate: Date] | [] => {
  const sortedDates = dates.toSorted(dateComparator);

  const [earliestTime] = sortedDates;
  const latestTime = sortedDates.at(-1);

  if (earliestTime && latestTime) {
    return [earliestTime, latestTime];
  }
  return [];
};

/**
 * getValuesDomain returns the domain of values for the y-axis
 * @param values the list of all values
 * @param options configurable options
 *  - startAtZero: whether y-axis should start at 0 regardless of values
 *  - minRange: the minimum range for the y-axis, starting from 0
 * @returns the domain of values for the y-axis (to be used with three.scaleLinear())
 */
export const getValuesDomain = (
  values: number[],
  options?: {
    startAtZero?: boolean;
    minRange?: number;
  }
): [minValue: number, maxValue: number] => {
  const min = Math.min(...values);
  const max = Math.max(...values);

  if (options?.minRange !== undefined && max - min === 0 && max === 0) {
    return [0, options.minRange];
  }

  return [options?.startAtZero ? Math.min(min, 0) : min, max];
};
