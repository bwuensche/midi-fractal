import { z } from 'zod';
import type { InstrumentType, VisualizationType } from '@midi-fractal/shared';
import { INSTRUMENT_TYPES, VISUALIZATION_TYPES } from '@midi-fractal/shared';

// Cast readonly arrays to mutable tuples for z.enum() compatibility
// The union-type cast preserves literal types so zod infers the correct output type
export const instrumentTypeEnum = z.enum(
  INSTRUMENT_TYPES as unknown as [InstrumentType, ...InstrumentType[]],
);

export const visualModeEnum = z.enum(
  VISUALIZATION_TYPES as unknown as [VisualizationType, ...VisualizationType[]],
);
