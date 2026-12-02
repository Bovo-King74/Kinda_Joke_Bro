import type { App } from "../App";
import { escapeHtml as esc } from "../shared/html";
import { isTextEntry } from "../input";
import { rooms } from "../../domain/content";
import { has } from "../../domain/engine";
import {
  expansionContent as data, completed, discovered, discover, tokens,
  solveRiddle, riddleHint, nextSideStep, sideStep, unlockCharacter,
  coopSession, joinCoop, leaveCoop, armCoop, resolveCoop,
} from "../../domain/expansion";

function feedback(app: App, text: string, success = false) {
  app.toast(text);
  void app.mixer.effect(success ? "quest_complete" : "ui_confirm");
  app.persist();
  app.hud();
}

export function expansion(this: App) {
  const s = this.state;
  const session = coopSession(s);
  const clues = data.riddles.flatMap(q => q.clues).filter(c => c.room === s.room);
  const riddles = data.riddles.filter(q => q.room === s.room);
  const sides = data.sidequests.filter(q => completed(s, q.id) || q.steps.some(step => has(s, `exp-step-${step.id}`)) || q.steps[0].room === s.room);
  this.panel("Fuori programma · [PROPOSTA]", `
    <p>Enigmi, favori e collaborazione facoltativi. ${tokens(s)} token disponibili. Inventario e ricompense sono condivisi; le ricompense si ricevono una volta per partita.</p>
    <h3>${esc(rooms[s.room].name)} · indizi da esaminare</h3>
    <div class="expansion-actions">${clues.map(c => `<button data-clue="${c.id}">${discovered(s, c.id) ? "Rileggi" : "Esamina"} · ${esc(c.text.split(":")[0])}</button>`).join("") || "<p>Nessun nuovo indizio qui.</p>"}</div>
    <h3>Enigmi della stanza</h3>${riddles.map(q => `<p><button data-riddle="${q.id}">${esc(q.title)}${completed(s, q.id) ? " · Risolto" : " · 1 token"}</button></p>`).join("") || "<p>Nessun enigma in questa stanza.</p>"}
    <h3>Missioni attive e completate</h3>${sides.map(q => {
      const step = nextSideStep(s, q.id);
      return `<article><h4>${esc(q.title)} · ${q.reward} token</h4>${completed(s, q.id) ? "<p>Completata</p>" : step ? `<p>${esc(step.action)} · ${s.visited.includes(step.room) ? esc(rooms[step.room].name) : "un luogo ancora da scoprire"}</p>${step.room === s.room ? `<button data-side="${q.id}">${esc(step.action)}</button>` : ""}` : ""}</article>`;
    }).join("") || "<p>Esplora la casa per incontrare nuovi favori.</p>"}
    <h3>Due giocatori, una casa</h3><p>${session.joined ? "Giocatore 2 presente: frecce per muoversi, Invio per interagire. Giocatore 1: WASD ed E." : "Il secondo giocatore può entrare qui. Tastiera condivisa, comandi indipendenti e camera comune; distanza massima 220 pixel, il compagno deve seguirti; nessuna rete online."} Pausa e salvataggio sono condivisi. Il secondo giocatore rientra dal menu dopo il caricamento.</p>
    <button id="coop-toggle">${session.joined ? "Fai uscire il giocatore 2" : "Fai entrare il giocatore 2"}</button>
    <label for="coop-character">Personaggio del giocatore 2</label><select id="coop-character">${[...['mef', 'nanni', 'sbanghe', 'orfy'].filter(id => id !== s.hero).map(id => ({id, name:id})), ...data.characters.filter(c => has(s, `exp-unlock-${c.id}`))].map(c => `<option value="${c.id}" ${session.character === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
    ${data.cooperative.filter(q => q.room === s.room).map(q => `<p><button data-coop="${q.id}">${esc(q.title)} · ${completed(s, q.id) ? "Completata" : `${q.reward} token`}</button></p>`).join("")}
    <h3>Ospiti sbloccabili</h3>${data.characters.map(c => `<article><h4>${esc(c.name)}</h4><p>${esc(c.description)}</p><button data-unlock="${c.id}" ${has(s, `exp-unlock-${c.id}`) ? "disabled" : ""}>${has(s, `exp-unlock-${c.id}`) ? "Disponibile" : `Sblocca · ${c.cost} token`}</button></article>`).join("")}
  `, []);
  const root = document.querySelector("#modal-root")!;
  root.querySelectorAll<HTMLButtonElement>("[data-clue]").forEach(b => b.onclick = () => {
    feedback(this, discover(s, b.dataset.clue!)); expansion.call(this);
  });
  root.querySelectorAll<HTMLButtonElement>("[data-riddle]").forEach(b => b.onclick = () => this.nested(() => riddle.call(this, b.dataset.riddle!), () => expansion.call(this)));
  root.querySelectorAll<HTMLButtonElement>("[data-side]").forEach(b => b.onclick = () => {
    feedback(this, sideStep(s, b.dataset.side!), completed(s, b.dataset.side!)); expansion.call(this);
  });
  root.querySelectorAll<HTMLButtonElement>("[data-unlock]").forEach(b => b.onclick = () => {
    feedback(this, unlockCharacter(s, b.dataset.unlock!)); expansion.call(this);
  });
  root.querySelectorAll<HTMLButtonElement>("[data-coop]").forEach(b => b.onclick = () => this.nested(() => cooperative.call(this, b.dataset.coop!), () => expansion.call(this)));
  root.querySelector<HTMLButtonElement>("#coop-toggle")!.onclick = () => {
    if (session.joined) leaveCoop(s); else joinCoop(s, session.character);
    expansion.call(this);
  };
  root.querySelector<HTMLSelectElement>("#coop-character")!.onchange = e => {
    const value = (e.target as HTMLSelectElement).value;
    if (session.joined) joinCoop(s, value); else session.character = value;
  };
}

function riddle(this: App, id: string) {
  const q = data.riddles.find(q => q.id === id)!;
  const s = this.state;
  this.panel(`${q.title} · [PROPOSTA]`, `<p>${esc(q.prompt)}</p><h3>Indizi raccolti</h3>${q.clues.filter(c => discovered(s, c.id)).map(c => `<p>${esc(c.text)}</p>`).join("") || "<p>Esamina un indizio nella stanza prima di rispondere.</p>"}${completed(s, id) ? `<p>${esc(q.success)}</p>` : `<form id="exp-answer"><label for="exp-answer-text">La tua risposta</label><input id="exp-answer-text" name="answer" autocomplete="off"><button type="submit">Verifica la risposta</button></form><p id="exp-result" role="status"></p>`}`, [
    {label: "Suggerimento progressivo", run: () => {
      const text = riddleHint(s, id); feedback(this, text);
      const result = document.querySelector("#exp-result"); if (result) result.textContent = text;
    }},
    {label: "Torna ai fuori programma", run: () => expansion.call(this)},
  ]);
  document.querySelector<HTMLFormElement>("#exp-answer")?.addEventListener("submit", e => {
    e.preventDefault();
    const text = solveRiddle(s, id, document.querySelector<HTMLInputElement>("#exp-answer-text")!.value);
    feedback(this, text, completed(s, id));
    if (completed(s, id)) riddle.call(this, id);
    else document.querySelector("#exp-result")!.textContent = text;
  });
}

function cooperative(this: App, id: string) {
  const q = data.cooperative.find(q => q.id === id)!;
  const s = this.state, session = coopSession(s);
  if (completed(s, id)) {
    this.panel(q.title, `<p>${esc(q.success)}</p><p>Ricompensa già condivisa: ${q.reward} token.</p>`, [{label:"Torna ai fuori programma",run:()=>expansion.call(this)}]);
    return;
  }
  this.panel(`${q.title} · [PROPOSTA]`, `<p>${esc(q.instructions)}</p><p>${esc(q.solo)}</p><div class="coop-stations"><section><h3>Giocatore 1 · lettore</h3><p>${esc(q.reader)}</p><button id="coop-arm">${session.joined ? "F · Blocca il meccanismo" : "F · Usa il fermo solitario"}</button></section><section><h3>${session.joined ? "Giocatore 2" : "Giocatore 1"} · operatore</h3><p>Seleziona con ↑ / ↓, conferma con Invio. Sul touch usa i pulsanti.</p><div>${q.choices.map((c,i) => `<button data-coop-choice="${i}">${esc(c)}</button>`).join("")}</div><p id="coop-selected" aria-live="polite"></p></section></div><p id="coop-feedback" role="status">Il meccanismo attende il lettore.</p>`, [{label:"Torna ai fuori programma",run:()=>expansion.call(this)}]);
  let selected = 0;
  const showSelected = () => { document.querySelector("#coop-selected")!.textContent = `Scelta: ${q.choices[selected]}`; };
  const arm = () => {
    document.querySelector("#coop-feedback")!.textContent = armCoop(s, id, !session.joined);
    void this.mixer.effect("ui_confirm");
  };
  const choose = (index: number) => {
    const text = resolveCoop(s, id, q.choices[index], session.joined ? 2 : 1);
    feedback(this, text, completed(s, id));
    if (completed(s, id)) cooperative.call(this, id);
    else document.querySelector("#coop-feedback")!.textContent = text;
  };
  showSelected();
  document.querySelector<HTMLButtonElement>("#coop-arm")!.onclick = arm;
  document.querySelectorAll<HTMLButtonElement>("[data-coop-choice]").forEach(b => b.onclick = () => choose(Number(b.dataset.coopChoice)));
  const handler = (e: KeyboardEvent) => {
    if (e.isComposing || isTextEntry(e.target) || e.repeat) return;
    if (!["f", "F", "ArrowUp", "ArrowDown", "Enter"].includes(e.key)) return;
    // Scope capture to this mechanism only, preserving native typing and Tab/Escape.
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key.toLowerCase() === "f") arm();
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { selected = (selected + (e.key === "ArrowDown" ? 1 : 2)) % 3; showSelected(); }
    if (e.key === "Enter") choose(selected);
  };
  window.addEventListener("keydown", handler, true);
  this.pendingCleanup = () => window.removeEventListener("keydown", handler, true);
}
