/**
 * Utility functions for data query components
 */

export type FlattenedValue = string | number | boolean | null;
export type FlattenedObject = Record<string, FlattenedValue>;

/**
 * Checks if a value is a Date-like object with toISOString method
 */
const isDateLike = (value: unknown): value is { toISOString: () => string } => {
  return (
    value instanceof Date ||
    (typeof value === 'object' &&
      value !== null &&
      'toISOString' in value &&
      typeof (value as { toISOString: unknown }).toISOString === 'function')
  );
};

/**
 * Flattens a nested object into a single-level object with dot-notation keys
 * Example: { data: { readings: { a: 1 } } } becomes { "data.readings.a": 1 }
 *
 * @param obj - The object to flatten
 * @param path - The current path (used for recursion)
 * @returns A flattened object with dot-notation keys
 */
const flattenObject = (
  obj: Record<string, unknown>,
  path: string[] = []
): FlattenedObject => {
  const result: FlattenedObject = {};

  for (const prop of Object.keys(obj)) {
    const value = obj[prop];
    const fullPath = [...path, prop].join('.');

    if (value === null || value === undefined) {
      result[fullPath] = '';
      continue;
    }
    if (typeof value !== 'object') {
      result[fullPath] = value as FlattenedValue;
      continue;
    }
    // Handle Date objects - convert them to ISO strings
    if (isDateLike(value)) {
      result[fullPath] = value.toISOString();
      continue;
    }
    if (Array.isArray(value)) {
      result[fullPath] = JSON.stringify(value);
      continue;
    }

    Object.assign(
      result,
      flattenObject(value as Record<string, unknown>, [...path, prop])
    );
  }

  return result;
};

/**
 * Processes an array of objects for tabular display or export
 *
 * @param data - The array of objects to process
 * @returns An object containing the flattened data and headers
 */
export const processDataForTable = (data: unknown[]) => {
  if (data.length === 0) {
    return { flattenedData: [], headers: [] };
  }

  try {
    // Flatten each row of data
    const flattenedData = data.map((row) =>
      flattenObject(row as Record<string, unknown>)
    );

    // Get all unique headers from the flattened data
    const headers = [
      ...new Set(flattenedData.flatMap((obj) => Object.keys(obj))),
    ].sort();

    return { flattenedData, headers, error: null };
  } catch (error) {
    return { flattenedData: [], headers: [], error };
  }
};
