import { groupReadingsForWindow } from './group-readings-for-method';
import type { MethodType } from './method-schemas';
import type { WindowMethod } from './window-method-schema';

// Change the method type of a stat and keep the old values if possible
export const changeWindowMethod = (
  oldMethod: WindowMethod,
  newMethodType: MethodType
): WindowMethod => {
  switch (newMethodType) {
    case 'none': {
      return {
        ...oldMethod,
        durationS: 0,
        method: {
          oneofKind: 'none',
          none: {},
        },
      };
    }
    case 'count': {
      return {
        ...oldMethod,
        method: {
          oneofKind: 'count',
          count: {},
        },
      };
    }
    case 'average': {
      return {
        ...oldMethod,
        method: {
          oneofKind: 'average',
          average: {},
        },
      };
    }
    case 'min': {
      return {
        ...oldMethod,
        method: {
          oneofKind: 'min',
          min: {},
        },
      };
    }
    case 'max': {
      return {
        ...oldMethod,
        method: {
          oneofKind: 'max',
          max: {},
        },
      };
    }
    case 'sum': {
      return {
        ...oldMethod,
        method: {
          oneofKind: 'sum',
          sum: {},
        },
      };
    }
    case 'customQuery': {
      const oldQuery = groupReadingsForWindow(oldMethod);
      return {
        ...oldMethod,
        method: {
          oneofKind: 'customQuery',
          customQuery: {
            stages: oldQuery.map((stage) => JSON.stringify(stage, null, 2)),
          },
        },
      };
    }
    default: {
      // if the new method type is not supported, keep the old method
      return oldMethod;
    }
  }
};
