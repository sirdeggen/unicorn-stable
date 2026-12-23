import { openTitle } from './title.js';

const SCREENS = { title: openTitle };
export function open(name, app, params) { return SCREENS[name](app, params); }
export const register = (name, fn) => { SCREENS[name] = fn; };
