// Unicorn Stable: a felt storybook stable (DESIGN.md). mount() builds the app and shows the title.
import './game.css';
import { createApp } from './app.js';
import { installFlow } from './flow.js';
import { installTestHook } from './testhook.js';

export function mount(root, { audio, onHome }) {
  const app = createApp(root, { audio, onHome });
  installFlow(app);
  installTestHook(app);
  app.go('title', {}, { instant: true });
  return () => app.destroy();
}
