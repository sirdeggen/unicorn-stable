import { meta } from './unicorn-stable/meta.js';

export const games = [
  { ...meta, load: () => import('./unicorn-stable/game.js') },
];
