import type { PipelineStage } from "mongoose";
import { BSON } from 'bson';

export const bsonFromPipeline = (query: PipelineStage[]): Uint8Array[] => {
    try {
      const pipelineAsBSON: Uint8Array[] = [];
      for (const stage of query) {
        pipelineAsBSON.push(BSON.serialize(stage));
      }
  
      return pipelineAsBSON;
    } catch {
      throw new Error('failed to generate BSON from query string');
    }
  };
  