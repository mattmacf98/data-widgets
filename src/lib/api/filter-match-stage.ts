import type { PipelineStage } from 'mongoose';

import { parseDateValueString } from '$lib/api/date-value-string';
import { parseRelativeTime } from '$lib/api/parse-relative-time';

import type { TimeframeFilter } from '$lib/api/filter-options';

export interface FilterMatchParams {
  locationIDs: string[];
  machineIDs: string[];
  fragmentDerivedMachineIDs: string[];
  timeframe: TimeframeFilter;
  useHotDataStore: boolean;
}

/**
 * Parses a time value string, handling both absolute and relative time formats
 */
const parseTimeValue = (timeString: string): Date | undefined => {
  const absoluteTime = parseDateValueString(timeString);
  if (absoluteTime.success) {
    return absoluteTime.date.toDate('UTC');
  }
  return parseRelativeTime(timeString)?.toDate();
};

export const filterMatchStage = ({
  locationIDs,
  machineIDs,
  fragmentDerivedMachineIDs,
  timeframe,
}: FilterMatchParams): PipelineStage.Match => {
  const startTime = parseTimeValue(timeframe.start);
  const endTime = parseTimeValue(timeframe.end);

  const robotIdAnds = [];
  if (machineIDs.length > 0) {
    robotIdAnds.push({ $in: ['$robot_id', machineIDs] });
  }
  if (fragmentDerivedMachineIDs.length > 0) {
    robotIdAnds.push({ $in: ['$robot_id', fragmentDerivedMachineIDs] });
  }

  return {
    $match: {
      ...(locationIDs.length > 0 ? { location_id: { $in: locationIDs } } : {}),
      ...(robotIdAnds.length > 0 ? { $expr: { $and: robotIdAnds } } : {}),
      time_received: {
        $gte: startTime,
        $lte: endTime,
      },
    },
  };
};
