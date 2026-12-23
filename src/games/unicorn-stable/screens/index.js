import { openFinalStitch } from './finalstitch.js';
import { openPatch } from './patch.js';
import { openQuiltView } from './quiltview.js';
import { openRest } from './rest.js';
import { openSewing } from './sewing.js';
import { openSquare } from './square.js';
import { openTitle } from './title.js';

const SCREENS = { title: openTitle, rest: openRest, square: openSquare, finalstitch: openFinalStitch, quiltview: openQuiltView, sewing: openSewing, patch: openPatch };
export function open(name, app, params) { return SCREENS[name](app, params); }
export const register = (name, fn) => { SCREENS[name] = fn; };
