import { createCareView } from './care.js';

const VIEWS = { care: createCareView };
export const createView = (host) => VIEWS[host.p.type](host);
