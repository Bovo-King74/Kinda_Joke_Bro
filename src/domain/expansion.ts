import data from "../../content/expansion.json" with { type: "json" };
import { flag, has, note, type State } from "./engine";

/** Optional proposals use the original save's extensible flags; old saves need no conversion. */
export const expansionContent = data;
export const completed = (s: State, id: string) => has(s, `exp-done-${id}`);
export const discovered = (s: State, id: string) => has(s, `exp-clue-${id}`);
export function tokens(s: State): number {
  const earned = [...data.riddles, ...data.sidequests, ...data.cooperative]
    .reduce((n, q) => n + (completed(s, q.id) ? q.reward : 0), 0);
  const spent = data.characters.reduce((n, c) => n + (has(s, `exp-unlock-${c.id}`) ? c.cost : 0), 0);
  return Math.max(0, earned - spent);
}
export function discover(s: State, id: string): string {
  const c = data.riddles.flatMap(q => q.clues).find(c => c.id === id);
  if (!c || c.room !== s.room) return "Questo indizio va cercato nella sua stanza.";
  flag(s, `exp-clue-${id}`);
  note(s, `[PROPOSTA] ${c.text}`);
  return c.text;
}
export function normalizeAnswer(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ").trim().replace(/\s+/g, " ");
}
function finish(s: State, id: string, text: string): string {
  if (completed(s, id)) return "Già completata: la ricompensa è stata registrata.";
  flag(s, `exp-done-${id}`);
  note(s, `[PROPOSTA] ${text}`);
  return text;
}
export function solveRiddle(s: State, id: string, answer: string): string {
  const q = data.riddles.find(q => q.id === id);
  if (!q || q.room !== s.room) return "Raggiungi il luogo dell’enigma.";
  if (completed(s, id)) return "Enigma già risolto: nessuna ricompensa duplicata.";
  if (!q.clues.some(c => discovered(s, c.id))) return "Esamina almeno un indizio prima di rispondere.";
  if (!q.answers.some(a => normalizeAnswer(a) === normalizeAnswer(answer)))
    return "Non torna: rileggi gli indizi o chiedi un suggerimento. Puoi riprovare senza perdere nulla.";
  return finish(s, id, q.success);
}
export function riddleHint(s: State, id: string): string {
  const q = data.riddles.find(q => q.id === id);
  if (!q || q.room !== s.room) return "Raggiungi il luogo dell’enigma.";
  const key = `exp-${id}`;
  const level = Math.min(s.hintLevels[key] ?? 0, q.hints.length - 1);
  s.hintLevels[key] = Math.min(level + 1, q.hints.length);
  note(s, `[PROPOSTA] ${q.title}: ${q.hints[level]}`);
  return q.hints[level];
}
export function nextSideStep(s: State, id: string) {
  return data.sidequests.find(q => q.id === id)?.steps.find(step => !has(s, `exp-step-${step.id}`));
}
export function sideStep(s: State, id: string): string {
  const q = data.sidequests.find(q => q.id === id);
  const step = nextSideStep(s, id);
  if (!q || !step || completed(s, id)) return "Missione già completata.";
  if (step.room !== s.room) return "Questo passaggio va compiuto nel luogo indicato.";
  flag(s, `exp-step-${step.id}`);
  note(s, `[PROPOSTA] ${step.text}`);
  if (!nextSideStep(s, id)) finish(s, id, `${q.title}: completata, ${q.reward} token.`);
  return step.text;
}
export function unlockCharacter(s: State, id: string): string {
  const c = data.characters.find(c => c.id === id);
  if (!c) return "Personaggio sconosciuto.";
  if (has(s, `exp-unlock-${id}`)) return "Personaggio già disponibile.";
  if (tokens(s) < c.cost) return `Servono ${c.cost} token; ne hai ${tokens(s)}.`;
  flag(s, `exp-unlock-${id}`);
  return `${c.name} disponibile per il secondo giocatore.`;
}

export interface CoopSession {
  joined: boolean;
  character: string;
  room: string;
  armed?: string;
  solo?: boolean;
}
const sessions = new WeakMap<State, CoopSession>();
/** Presence and mechanisms are transient: reload/room change never grants a reward. */
export function coopSession(s: State): CoopSession {
  let session = sessions.get(s);
  if (!session) {
    session = { joined: false, character: s.hero === "mef" ? "nanni" : "mef", room: s.room };
    sessions.set(s, session);
  }
  if (session.room !== s.room) {
    session.room = s.room;
    session.armed = undefined;
    session.solo = false;
  }
  return session;
}
export function joinCoop(s: State, character = s.hero === "mef" ? "nanni" : "mef"): boolean {
  if (character === s.hero) return false;
  if (!["mef", "nanni", "sbanghe", "orfy"].includes(character) &&
      !data.characters.some(c => c.id === character && has(s, `exp-unlock-${c.id}`))) return false;
  Object.assign(coopSession(s), { joined: true, character, armed: undefined, solo: false });
  return true;
}
export function leaveCoop(s: State) {
  Object.assign(coopSession(s), { joined: false, armed: undefined, solo: false });
}
export function armCoop(s: State, id: string, solo = false): string {
  const q = data.cooperative.find(q => q.id === id);
  const session = coopSession(s);
  if (!q || q.room !== s.room || completed(s, id)) return "Meccanismo non disponibile.";
  if (!solo && !session.joined) return "Fai entrare il secondo giocatore oppure usa il fermo solitario.";
  session.armed = id;
  session.solo = solo;
  return `${q.reader} Meccanismo bloccato: ora tocca all’altro bordo.`;
}
export function resolveCoop(s: State, id: string, choice: string, player: 1 | 2): string {
  const q = data.cooperative.find(q => q.id === id);
  const session = coopSession(s);
  if (!q || q.room !== s.room || completed(s, id)) return "Meccanismo non disponibile.";
  if (session.armed !== id) return "Il primo giocatore deve prima bloccare il meccanismo.";
  if (!session.solo && (!session.joined || player !== 2)) return "Questa azione spetta al secondo giocatore.";
  if (session.solo && player !== 1) return "In solitaria conferma con il primo giocatore.";
  if (normalizeAnswer(choice) !== q.answer) return "Il segnale non corrisponde. Il fermo resta agganciato: riprovate.";
  session.armed = undefined;
  return finish(s, id, q.success);
}
