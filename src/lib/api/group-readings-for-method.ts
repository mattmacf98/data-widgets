import type { Expression, PipelineStage } from 'mongoose';

import { assertExists } from '$lib/assert';

import type { AggregationMethod } from './aggregation-method-schema';
import { CustomQueryStage } from './custom-query-stage';
import type { WindowMethod } from './window-method-schema';

export const truncateBySeconds = (secs: number): Expression.DateTrunc => ({
  $dateTrunc: {
    date: '$time_received',
    unit: 'second',
    binSize: Math.ceil(secs),
  },
});

const convertToDouble = (path: string): Expression.Convert => ({
  $convert: {
    input: path,
    to: 'double',
    // passthrough on conversion error
    onError: path,
  },
});

export const groupReadingsForWindow = (
  windowMethod: WindowMethod
): PipelineStage[] => {
  switch (windowMethod.method.oneofKind) {
    case 'none': {
      assertExists(windowMethod.path, 'path is undefined');
      return [
        {
          $project: {
            _id: 0,
            time: '$time_received',
            robot_id: '$robot_id',
            value: convertToDouble(`$data.${windowMethod.path}`),
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'count': {
      assertExists(windowMethod.durationS, 'windowDurationS is undefined');
      return [
        {
          $group: {
            _id: {
              time: truncateBySeconds(windowMethod.durationS),
              robot_id: '$robot_id',
            },
            value: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id.time',
            robot_id: '$_id.robot_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'average': {
      assertExists(windowMethod.path, 'path is undefined');
      assertExists(windowMethod.durationS, 'windowDurationS is undefined');
      return [
        {
          $group: {
            _id: {
              time: truncateBySeconds(windowMethod.durationS),
              robot_id: '$robot_id',
            },
            value: {
              $avg: convertToDouble(`$data.${windowMethod.path}`),
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id.time',
            robot_id: '$_id.robot_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'min': {
      assertExists(windowMethod.path, 'path is undefined');
      assertExists(windowMethod.durationS, 'windowDurationS is undefined');
      return [
        {
          $group: {
            _id: {
              time: truncateBySeconds(windowMethod.durationS),
              robot_id: '$robot_id',
            },
            value: {
              $min: convertToDouble(`$data.${windowMethod.path}`),
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id.time',
            robot_id: '$_id.robot_id',
            value: 1,
          },
        },
      ];
    }
    case 'max': {
      assertExists(windowMethod.path, 'path is undefined');
      assertExists(windowMethod.durationS, 'windowDurationS is undefined');
      return [
        {
          $group: {
            _id: {
              time: truncateBySeconds(windowMethod.durationS),
              robot_id: '$robot_id',
            },
            value: {
              $max: convertToDouble(`$data.${windowMethod.path}`),
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id.time',
            robot_id: '$_id.robot_id',
            value: 1,
          },
        },
      ];
    }
    case 'sum': {
      assertExists(windowMethod.path, 'path is undefined');
      assertExists(windowMethod.durationS, 'windowDurationS is undefined');
      return [
        {
          $group: {
            _id: {
              time: truncateBySeconds(windowMethod.durationS),
              robot_id: '$robot_id',
            },
            value: {
              $sum: convertToDouble(`$data.${windowMethod.path}`),
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id.time',
            robot_id: '$_id.robot_id',
            value: 1,
          },
        },
      ];
    }
    case 'customQuery': {
      return windowMethod.method.customQuery.stages.map((stage, index) => {
        const parsed = CustomQueryStage.safeParse(stage);
        if (parsed.success) {
          // TODO(zp, 2024-11-20): We do not rely on the type-safety of PipelineStage at this point,
          // but it is very likely that this is not the correct type (if the user has an error in their config).
          // We should split this out from the other methods.
          return JSON.parse(parsed.data) as PipelineStage;
        }
        throw new Error(
          `Invalid custom query stage ${index}: ${parsed.error.message}`
        );
      });
    }
    default: {
      // if a window method is not provided just return an empty array to skip aggregation
      return [];
    }
  }
};

export const groupReadingsForAggregation = (
  aggregationMethod: AggregationMethod
): PipelineStage[] => {
  switch (aggregationMethod.method.oneofKind) {
    case 'count': {
      return [
        {
          $group: {
            _id: '$time',
            value: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'average': {
      return [
        {
          $group: {
            _id: '$time',
            value: {
              $avg: '$value',
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'min': {
      return [
        {
          $group: {
            _id: '$time',
            value: {
              $min: '$value',
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'max': {
      return [
        {
          $group: {
            _id: '$time',
            value: {
              $max: '$value',
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'sum': {
      return [
        {
          $group: {
            _id: '$time',
            value: {
              $sum: '$value',
            },
          },
        },
        {
          $project: {
            _id: 0,
            time: '$_id',
            value: 1,
          },
        },
        {
          $sort: {
            time: -1,
          },
        },
      ];
    }
    case 'customQuery': {
      return aggregationMethod.method.customQuery.stages.map((stage, index) => {
        const parsed = CustomQueryStage.safeParse(stage);
        if (parsed.success) {
          return JSON.parse(parsed.data) as PipelineStage;
        }
        throw new Error(
          `Invalid custom query stage ${index}: ${parsed.error.message}`
        );
      });
    }
    default: {
      return [];
    }
  }
};
