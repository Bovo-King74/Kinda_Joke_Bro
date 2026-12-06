import type { App } from "../App";
import { escapeHtml as esc } from "../shared/html";
import { quests, easterEggs } from "../../domain/content";
import { has, type Relic } from "../../domain/engine";
import { nextSteps } from "../../domain/objectives";

export function journal(this: App) {
  const s = this.state;
  const album = s.album.filter(line => !line.startsWith("Leati:"));
  const evidence = s.journal.map(line => {
    for (const q of quests) {
      const index = q.hint.indexOf(line);
      if (index >= 0 && (s.hintLevels[q.id] ?? 0) > index)
        return `<button data-leaf="${q.id}-${index + 1}">Riascolta Leati · ${esc(q.title)} · ${index + 1}</button>`;
    }
    return esc(line);
  });
  this.panel(
    "Diario della Oikia",
    `<div class="notebook"><section class="quest-page"><h3>Obiettivo</h3><p>${s.finished ? "Il portone è aperto. Sei libero di uscire o tornare alla cena." : s.bossRound ? "Supera la Gara di Pulizie della Domenica." : "Recupera i tre HorcRox, decifra le parole e torna alla serratura dell’Ingresso."}</p><div class="quest-journal">${quests.map((q) => `<div><img src="/assets/horcrox/${q.asset}/icon_128.png" alt=""><div><h3>${q.title}</h3><p>${s.words[q.id] ?? (s.relics.includes(q.id as Relic) ? "Recuperato · ancora da decifrare" : "Da trovare")}</p></div></div>`).join("")}</div></section><section class="notes-page"><h3>Prossimi passi</h3><ul>${nextSteps(
      s,
    )
      .map((step) => `<li>${esc(step.text)}</li>`)
      .join(
        "",
      )}</ul><h3>Indizi verificati <small>${s.journal.length}</small></h3><ul class="evidence">${evidence.map((entry) => `<li>${entry}</li>`).join("") || "<li>Ancora nessun indizio registrato.</li>"}</ul><h3>Ipotesi</h3><p>${has(s, "truth") ? "Il registro conferma il ruolo di Fosca." : "JB si dice il capo. Chi tiene davvero la chiave?"}</p></section></div><h3>Ricordi fuori programma</h3><p>${easterEggs.filter((e) => has(s, "egg-" + e.id)).length}/3 easter egg. Non cambiano il grado finale e non occupano lo zaino.</p>${easterEggs
      .filter((e) => has(s, "egg-" + e.id))
      .map(
        (e) =>
          `<details><summary>${esc(e.title)}</summary>${e.image ? `<img class="egg-art" src="/assets/easter-eggs/${e.image}" alt="${esc(e.alt)}">` : ""}<p>${esc(e.text)}</p></details>`,
      )
      .join(
        "",
      )}<h3>Segreti</h3><p>${s.secrets.length} scoperti. Le descrizioni sono fra gli indizi verificati.</p>${s.hero === "mef" ? `<h3>Album di Mef</h3>${album.map((t) => `<p>${esc(t)}</p>`).join("") || "<p>Nessuna conversazione fotografata.</p>"}` : ""}`,
    [{ label: "Fuori programma · missioni e token", run: () => this.expansion() }, { label: "Aiuto di Leati", run: () => this.talk("leati") }],
  );
  document.querySelectorAll<HTMLButtonElement>("[data-leaf]").forEach(button => {
    button.onclick = () => void this.mixer.speak(button.dataset.leaf!);
  });
}
