// TODO: moved this to shared with teleop

import { z } from 'zod';

// All known pipeline stages from mongoose types
// May need to be updated if we update mongo.
const knownStages = [
  '$addFields',
  '$bucket',
  '$bucketAuto',
  '$collStats',
  '$count',
  '$densify',
  '$documents',
  '$fill',
  '$facet',
  '$geoNear',
  '$graphLookup',
  '$group',
  '$indexStats',
  '$limit',
  '$listSessions',
  '$lookup',
  '$match',
  '$merge',
  '$out',
  '$planCacheStats',
  '$project',
  '$redact',
  '$replaceRoot',
  '$replaceWith',
  '$sample',
  '$search',
  '$searchMeta',
  '$set',
  '$setWindowFields',
  '$skip',
  '$sort',
  '$sortByCount',
  '$unionWith',
  '$unset',
  '$unwind',
  '$vectorSearch',
];

export const CustomQueryStage = z.string().transform((val, ctx) => {
  try {
    const parsed: unknown = JSON.parse(val);
    if (typeof parsed !== 'object' || parsed === null) {
      ctx.addIssue({
        code: 'custom',
        message: 'Expected non-null json object',
      });
      return z.NEVER;
    }
    const parsedKeys = Object.keys(parsed as Record<string, unknown>);
    if (parsedKeys.length === 0) {
      // early exit for empty objects (initial state of the editor)
      return val;
    }
    if (parsedKeys.length !== 1 || parsedKeys[0] === undefined) {
      ctx.addIssue({ code: 'custom', message: 'Expected single key object' });
      return z.NEVER;
    }
    if (!knownStages.includes(parsedKeys[0])) {
      ctx.addIssue({
        code: 'custom',
        message: `Invalid key ${
          parsedKeys[0]
        }, must be one of ${knownStages.join(', ')}`,
      });
      return z.NEVER;
    }
    // return object re-stringified for prettier display
    // won't replace objects in the editors (but will format for db & for next page load).
    return JSON.stringify(parsed, null, 2);
  } catch (error) {
    ctx.addIssue({ code: 'custom', message: (error as Error).message });
    return z.NEVER;
  }
});
