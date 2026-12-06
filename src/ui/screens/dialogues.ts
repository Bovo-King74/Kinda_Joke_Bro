import audio from "../../../content/audio.json";
import type { App } from "../App";
import { escapeHtml as esc } from "../shared/html";
import { dialogues, npcAssets, quests, rooms } from "../../domain/content";
import {
  has,
  flag,
  note,
  pickup,
  hint,
  submitSandwich,
} from "../../domain/engine";
import type { Action } from "../shared/types";

export function talk(this: App, id: string) {
  this.pendingCleanup();
  this.pendingCleanup = () => {};
  const d = dialogues[id as keyof typeof dialogues];
  if (!d) return;
  const s = this.state;
  if (id !== "leati" && s.hero === "mef" && !s.album.includes(d.speaker + ": " + d.text))
    s.album.push(d.speaker + ": " + d.text);
  const sprite = id === "leati" ? "/assets/world/ficus.png"
    : npcAssets[id] ? `/assets/characters/${npcAssets[id]}/idle_preview.png` : undefined;
  const portrait = sprite ? `<div class="speaker-portrait" style="background-image:linear-gradient(0deg,#29251ddc,#29251d72),url('/assets/world/studies/${s.room}.webp')"><img src="${sprite}" alt=""></div>` : "";
  let body = `<div class="dialogue"><div class="speaker-line">${portrait}${id === "leati" ? '<button id="listen-leati">Riascolta Leati</button>' : `<p>${esc(d.text)}</p>`}</div></div><p class="small">Fiducia ${s.trust} · Pazienza ${s.patience}/3. Puoi sempre tornare e riprovare.</p>`;
  const actions: Action[] = [];
  if (id === "fosca") {
    if (s.finished)
      actions.push({ label: "Esci dalla Oikia", run: () => this.ending() });
    else if (s.bossRound > 0)
      actions.push({ label: "Riprendi la gara", run: () => this.boss() });
    else
      actions.push({
        label: "Parla della serratura",
        run: () => this.lock(),
      });
  }
  if (id === "leati") {
    for (const q of quests)
      actions.push({
        label: "Aiuto: " + q.title,
        run: () => this.hintMenu(q.id),
      });
  }
  if (id === "ori") {
    note(s, dialogues.ori.text);
    flag(s, "recipe");
    actions.push(
      {
        label: "Offri il panino",
        run: () => {
          if (submitSandwich(s)) {
            this.persist();
            this.runChallenge("dance");
          } else {
            this.guide.sandwichRefused();
            this.toast("Prepara Base e Cima, poi uniscile al banco.");
          }
        },
      },
      { label: "Ricorda la ricetta", run: () => this.recipeInfo() },
      { label: "Lava i piatti · facoltativo", run: () => this.dishes() },
    );
  }
  if (id === "tommaso") {
    const convince = () => {
      if (!has(s, "goat-open")) this.guide.pathOpened(s.room);
      flag(s, "goat-open");
      flag(s, "tommaso-help");
      s.trust++;
      note(s, "Tommaso ha parlato con Goat. La porta del club resta aperta.");
      this.panel(
        "Tommaso mette una buona parola",
        "<p>Goat ti lascerà entrare nella Stanza del Piacere. E ricorda: «Urla più forte» è la mossa falsa.</p>",
        [{ label: "Continua", run: () => this.close() }],
      );
    };
    actions.push(
      {
        label: "Parla di Minecraft",
        run: () =>
          has(s, "minecraft")
            ? convince()
            : this.toast("Leggi prima la lavagnetta accanto a Tommaso."),
      },
      {
        label: "Offri 0,5 kg di pasta",
        run: () => {
          const i = s.inventory.indexOf("pasta");
          if (i < 0) this.toast("Trovi una porzione sul tavolo del Salotto.");
          else {
            s.inventory.splice(i, 1);
            flag(s, "used-pasta");
            convince();
          }
        },
      },
      {
        label: "Ricorda la parentela con Goat",
        run: () =>
          has(s, "parentela")
            ? convince()
            : this.toast(
                "Creams può confermare la parentela. Minecraft resta un’alternativa gratuita.",
              ),
      },
    );
    body +=
      '<p id="tommy-routine">Tommaso finisce di mangiare… 3 secondi. La scelta resta selezionata.</p>';
    let pending: (() => void) | undefined;
    for (const a of actions) {
      const run = a.run;
      a.run = () => {
        if (pending !== undefined) {
          pending = run;
          this.toast("Scelta tenuta da parte. Tommaso ascolta fra poco.");
        } else run();
      };
    }
    pending = () => {};
    const timer = setTimeout(() => {
      const selected = pending;
      pending = undefined;
      document
        .querySelector("#tommy-routine")
        ?.replaceChildren(document.createTextNode("Tommaso adesso ascolta."));
      selected?.();
    }, 3000);
    this.pendingCleanup = () => clearTimeout(timer);
  }
  if (id === "goat") {
    actions.push(
      { label: "Parla delle tre mosse", run: () => this.debate() },
      {
        label: "Ricorda il cartello",
        run: () => {
          note(s, "Ascolta e Ribalta sono valide. «Urla più forte» è falsa.");
          flag(s, "moves");
          this.toast("Le mosse sono nel diario.");
        },
      },
    );
  }
  if (id === "jb") {
    actions.push(
      { label: "Inizia il duello di Aura", run: () => this.duel() },
      {
        label: "Parla dalla porta · tutorial",
        run: () => {
          flag(s, "mask");
          if (!s.keys.includes("maschera")) s.keys.push("maschera");
          note(
            s,
            "La maschera è facoltativa. Nel duello conta il senso delle risposte.",
          );
          this.toast("Maschera ricevuta. Ascolta → Ribalta → Ricorda.");
        },
      },
      {
        label: "Offri uno scambio gratuito: Pesce",
        run: () => {
          if (!has(s, "mask"))
            this.toast("Completa prima il tutorial delle mosse.");
          else this.toast(pickup(s, "pesce"));
        },
      },
    );
  }
  if (id === "creams") {
    actions.push(
      {
        label: `Offri ${Math.min(4, 2 + (s.hintLevels.creams ?? 0))} monete`,
        run: () => this.creams("coins"),
      },
      {
        label: "Offri un segreto o un pass",
        run: () => this.creams("secret"),
      },
      {
        label: "Ricorda il vecchio indizio",
        run: () => {
          if (has(s, "creams-help"))
            this.toast(
              "Ora il quadro è in " +
                rooms[s.portraitRoom].name +
                ". Aggiornamento gratuito.",
            );
          else this.toast("Segui gratuitamente il filo dorato sulle soglie.");
        },
      },
    );
  }
  if (id === "pera") {
    actions.push(
      {
        label: "Parla: incoraggia Pera",
        run: () => {
          s.encouragements++;
          s.trust++;
          if (s.encouragements >= 2) {
            flag(s, "pera-help");
            if (!s.keys.includes("aux")) s.keys.push("aux");
            if (s.hero === "sbanghe") {
              s.aura = 100;
              flag(s, "rhythm-retry");
            }
            note(
              s,
              "Pera ha prestato l’AUX. Nel ballo conta 12 richieste in 30 secondi.",
            );
            this.toast("AUX ricevuto. Ancora un push-up!");
          } else
            this.toast(
              "Pera riparte. Un altro incoraggiamento e ti presta l’AUX.",
            );
          this.persist();
        },
      },
      {
        label: "Offri uno snack",
        run: () => {
          const snack = s.inventory.find((i) =>
            ["pasta", "biscotto"].includes(i),
          );
          if (!snack)
            this.toast(
              "Un biscotto o la pasta vanno bene. Puoi anche incoraggiarlo due volte.",
            );
          else {
            s.inventory.splice(s.inventory.indexOf(snack), 1);
            flag(s, "used-" + snack);
            flag(s, "pera-help");
            s.keys.push(...(s.keys.includes("aux") ? [] : ["aux"]));
            this.toast("AUX ricevuto.");
          }
        },
      },
    );
    if (s.hero === "sbanghe")
      actions.push({
        label: "Parla: «Ancora uno, insieme»",
        run: () => {
          s.encouragements += 2;
          flag(s, "pera-help");
          flag(s, "rhythm-retry");
          s.aura = 100;
          if (!s.keys.includes("aux")) s.keys.push("aux");
          this.toast("AUX, Aura recuperata e un retry ritmico gratuito.");
        },
      });
  }
  if (id === "spirito") {
    actions.push(
      { label: "Parla: riordina tre scatole", run: () => this.boxes() },
      { label: "Apri il deposito", run: () => this.storage("spirit") },
      {
        label: "Offri il favore: Formaggio",
        run: () => {
          if (!has(s, "spirit-help")) this.toast("Prima riordina le scatole.");
          else this.toast(pickup(s, "formaggio"));
        },
      },
    );
  }
  if (id === "baldi")
    actions.push(
      { label: "Parla: inizia il quiz", run: () => this.quiz() },
      {
        label: "Ricorda il pass del silenzio",
        run: () =>
          this.toast(
            s.keys.includes("silenzio")
              ? "Il pass può essere offerto a Creams."
              : "Ottienilo superando il quiz.",
          ),
      },
    );
  if (id === "rebecca") {
    actions.push(
      {
        label: "Offri il programma della serata",
        run: () => {
          if (!s.keys.includes("programma"))
            this.toast(
              "Il programma è nel Salotto e sulla bacheca del corridoio notte.",
            );
          else {
            flag(s, "rebecca-help");
            if (!s.keys.includes("pass-amico")) s.keys.push("pass-amico");
            if (!s.secrets.includes("rebecca")) s.secrets.push("rebecca");
            this.toast(
              "Pass amico ottenuto. Il portone resta chiuso da Fosca.",
            );
            this.close();
          }
        },
      },
      { label: "Ci vediamo dopo", run: () => this.close() },
    );
  }
  actions.push({
    label: "Scappa · continua a esplorare",
    run: () => this.close(),
  });
  const cleanup = this.pendingCleanup;
  this.pendingCleanup = () => {};
  this.panel(d.speaker, body, actions);
  this.pendingCleanup = cleanup;
  if (id === "leati") {
    const play = () => this.speakLeati("leati");
    document.querySelector("#listen-leati")?.addEventListener("click", play);
    play();
  } else {
    const sound = audio.npc[id as keyof typeof audio.npc];
    if (sound) void this.mixer.npcSound(sound);
  }
  this.persist();
}

export function hintMenu(this: App, id: string) {
  const n = Math.min(3, (this.state.hintLevels[id] ?? 0) + 1);
  this.panel(
    "Una foglia di Leati",
    `<p>Aiuto ${n}: puoi usare ${n} monete oppure ${n * 10} minuti di gioco. Nessuna attesa reale.</p>`,
    [
      {
        label: `Usa ${n * 10} minuti di gioco`,
        run: () => this.showHint(id, false),
      },
      {
        label: `Usa ${n} monete`,
        run: () => {
          if (this.state.coins < n)
            this.toast("Monete insufficienti. Puoi usare il tempo di gioco.");
          else this.showHint(id, true);
        },
      },
    ],
  );
}

export function showHint(this: App, id: string, pay: boolean) {
  hint(this.state, id, pay);
  this.panel("Leati indica la strada", "", [
    { label: "Annota e continua", run: () => this.close() },
  ]);
  this.speakLeati(`${id}-${this.state.hintLevels[id]}`, () => this.close());
  this.persist();
}

export function creams(this: App, mode: string) {
  const s = this.state,
    cost = Math.min(4, 2 + (s.hintLevels.creams ?? 0));
  if (mode === "coins") {
    if (s.coins < cost) {
      this.toast("Monete insufficienti. Il filo dorato è gratuito.");
      return;
    }
    s.coins -= cost;
  } else {
    const secret = s.secrets.find((id) => !has(s, "sold-" + id));
    if (secret) flag(s, "sold-" + secret);
    else if (s.keys.includes("silenzio"))
      s.keys.splice(s.keys.indexOf("silenzio"), 1);
    else {
      this.toast(
        "Serve un segreto nuovo o il pass di Baldi. Puoi seguire il filo dorato gratuitamente.",
      );
      return;
    }
  }
  s.hintLevels.creams = (s.hintLevels.creams ?? 0) + 1;
  flag(s, "creams-help");
  flag(s, "parentela");
  const text =
    "La Foscarinda è in " +
    rooms[s.portraitRoom].name +
    ". Tommaso e Goat sono parenti. Aggiornerò gratuitamente la posizione del quadro.";
  note(s, text);
  this.panel("Informazione verificata", `<p>${text}</p>`, [
    { label: "Grazie, Creams", run: () => this.close() },
  ]);
  this.persist();
}
