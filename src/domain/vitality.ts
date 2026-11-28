import config from '../../content/vitality.json' with { type: "json" };
import { rooms } from './content';
import { note, type State } from './engine';
export const MAX_HEARTS = config.maxHearts;
export function hearts(s: State) { return Math.max(0, Math.min(MAX_HEARTS, Math.floor(s.daily.health ?? MAX_HEARTS))); }
export function recoverHealth(s: State) { s.daily.health = MAX_HEARTS; }
export function exposureDamage(s: State) {
  s.daily.health = Math.max(0, hearts(s) - config.exposureDamage);
  if (!s.daily.health) {
    s.room = config.checkpointRoom;
    s.x = rooms[s.room].width / 2;
    s.y = rooms[s.room].height * 280 / 360;
    s.portraitLocked = false;
    s.exposure = 0;
    recoverHealth(s);
    note(s, '[PROPOSTA] Leati ti rimette in piedi al checkpoint. Salute recuperata; zaino, cintura e progressi conservati.');
    return true;
  }
  return false;
}
