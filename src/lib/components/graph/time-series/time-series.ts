import type { NumberValue } from 'd3-scale';

export type TimeseriesDomain =
  | {
      x?: [min: NumberValue | undefined, max: NumberValue | undefined];
      y?: [min: NumberValue | undefined, max: NumberValue | undefined];
    }
  | undefined;
