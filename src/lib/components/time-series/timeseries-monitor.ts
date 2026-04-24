import { z } from 'zod';
import type { AnyObject } from 'mongoose';
import type { TimeSeriesLine } from './time-series-schemas';

type DataFormat = z.infer<typeof dataFormatSchema>;
type DataPoint = Omit<DataFormat, 'time'> & { time: number };

// See: groupReadingsForMethod
const dataFormatSchema = z.object({
  time: z.date(),
  value: z.number(),
  robot_id: z.string().optional(),
});

export interface ReadingsExtractionResult {
  data: {
    time: number;
    value: number;
  }[];
  didOmitNaNReadings: boolean;
  didOmitInfiniteReadings: boolean;
  didOmitMissingIDReadings: boolean;
  dataByID?: Record<
    string,
    {
      time: number;
      value: number;
    }[]
  >;
}

export const emptyReadingsExtractionResult: ReadingsExtractionResult = {
  data: [],
  didOmitNaNReadings: false,
  didOmitInfiniteReadings: false,
  didOmitMissingIDReadings: false,
  dataByID: undefined,
};

export const extractReadingsFromResult = (
  data: AnyObject[] | undefined,
  line: TimeSeriesLine
): ReadingsExtractionResult => {
  if (data === undefined) {
    return emptyReadingsExtractionResult;
  }

  const hasNoneAggregation = line.aggregation?.method.oneofKind === 'none';
  let didOmitNaNReadings = false;
  let didOmitInfiniteReadings = false;
  let didOmitMissingIDReadings = false;

  if (hasNoneAggregation) {
    const dataByID: Record<string, DataPoint[]> = {};
    const dataPoints = [] as DataPoint[];

    for (const reading of data) {
      const parsed = dataFormatSchema.safeParse(reading);
      if (parsed.success) {
        if (!Number.isFinite(parsed.data.value)) {
          didOmitInfiniteReadings = true;
          continue;
        }

        const timeValue = parsed.data.time.getTime();
        const id = parsed.data.robot_id;
        const dataPoint = {
          time: timeValue,
          value: parsed.data.value,
          robot_id: parsed.data.robot_id,
        };

        if (!id) {
          didOmitMissingIDReadings = true;
          continue;
        }

        dataByID[id] ??= [];
        dataByID[id].push(dataPoint);
        dataPoints.push(dataPoint);
      } else {
        didOmitNaNReadings = true;
      }
    }

    return {
      data: [],
      didOmitNaNReadings,
      didOmitInfiniteReadings,
      didOmitMissingIDReadings,
      dataByID,
    };
  }

  const parsedDataPoints: DataPoint[] = [];
  for (const reading of data) {
    const parsed = dataFormatSchema.safeParse(reading);
    if (parsed.success) {
      if (!Number.isFinite(parsed.data.value)) {
        didOmitInfiniteReadings = true;
        continue;
      }
      parsedDataPoints.push({
        time: parsed.data.time.getTime(),
        value: parsed.data.value,
      });
    } else {
      didOmitNaNReadings = true;
    }
  }

  return {
    data: parsedDataPoints,
    didOmitNaNReadings,
    didOmitInfiniteReadings,
    didOmitMissingIDReadings,
    dataByID: undefined,
  };
};
