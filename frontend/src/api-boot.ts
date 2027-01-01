/**
 * The script API as a chunk of its own, downloaded right after the editor is on screen.
 * Evaluating this module installs `window.Yappy`. Load it through `api-loader.ts`, never statically
 * from start-up code: api.ts brings the templates, the diagram languages and the doodles with it
 * (about 120 kB gzip that the first screen does not need).
 */
import { YappyAPI, initAPI } from './api';

initAPI();

export { YappyAPI };
