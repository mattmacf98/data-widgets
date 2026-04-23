import type { JsonObject, JsonValue, RequireExactlyOne } from 'type-fest';

export type DataValue = number | string | boolean | JsonObject | JsonValue[];

export type ExtractionResult = RequireExactlyOne<{
  value: DataValue;
  error: string;
}>;

export const extractValueFromData = (data: JsonObject): ExtractionResult => {
  try {
    return { value: throwingExtractFieldFromReadings(data) };
  } catch (error) {
    return { error: (error as Error).message };
  }
};

const throwingExtractFieldFromReadings = (data: JsonObject): DataValue => {
  if (data.value === undefined || data.value === null) {
    throw new Error('no value was returned from the data');
  }

  return data as DataValue;
};
