import { createCareView } from './care.js';
import { createPatternView } from './pattern.js';
import { createPourView } from './pour.js';
import { createQuiltView } from './quilt.js';
import { createApplesView, createScaleView } from './scale.js';
import { createSortView } from './sort.js';

const VIEWS = { care: createCareView, bunting: createPatternView, braid: createPatternView, 'scale-level': createScaleView, 'scale-order': createScaleView, 'scale-weigh': createScaleView, apples: createApplesView, cubbies: createSortView, 'cubbies-free': createSortView, quilt: createQuiltView, pour: createPourView };
export const createView = (host) => VIEWS[host.p.type](host);
