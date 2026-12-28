import { Shell } from './core/shell.js';
import { CaveTitle } from './scenes/title.js';

window.game = new Shell({ game: 'crystalcaves', key: 'cave', Scene: CaveTitle });
