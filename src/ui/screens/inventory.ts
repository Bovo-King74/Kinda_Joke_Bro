import { describe,itemName,useGear } from "../../domain/equipment";
import { pointsFor } from "../../domain/world";
import descriptions from "../../../content/descriptions.json";
import type { App } from "../App";
import { escapeHtml as esc } from "../shared/html";
import { objectFrame,objectFrames } from "../../game/objectArt";
import { items,quests } from "../../domain/content";
import { has, flag, day, storeItem, craft } from "../../domain/engine";

const keyNames: Record<string,string> = {
  programma:"Programma", polaroid:"Polaroid", maschera:"Maschera", aux:"Cavo AUX",
  silenzio:"Pass del silenzio", "pass-amico":"Pass amico", torcia:"Torcia",
};
function itemIcon(id:string) {
  const frame=objectFrame(id);
  if(frame===undefined) return "";
  return `<span aria-hidden="true" class="bag-sprite" style="--bag-cell:${frame};--bag-columns:${objectFrames.length}"></span>`;
}
function itemLabel(id:string) {
  const description = descriptions[id as keyof typeof descriptions] ?? "";
  return `<span class="item-label" title="${esc(description)}">${itemIcon(id)}<span>${esc(keyNames[id] ?? itemName(id))}</span></span>`;
}
export function inventory(this: App) {
  const s = this.state;
  this.panel(
    "Lo zaino",
    `<div class="bag-capacity"><strong>Spazio occupato</strong><span>${s.inventory.length} / 5</span></div><p>Chiavi e HorcRox viaggiano separati. ${s.relics.includes("pot") && !has(s, "truth") ? `Peso della Pentola: −${s.inventory.length * 3}% velocità.` : ""}</p><div class="inventory-slots">${Array.from({ length: 5 }, (_, i) => `<div>${s.inventory[i] ? itemLabel(s.inventory[i]) : "Vuoto"}</div>`).join("")}</div>${s.inventory.includes("cola") ? '<button id="use-cola">Bevi Coca-Cola · Mef, una volta al giorno</button>' : ""}<h3>Oggetti chiave</h3><p>${s.keys.length ? s.keys.map(itemLabel).join(" ") : "Nessuno, per ora."}</p>${s.relics.length ? `<h3>HorcRox raccolti</h3><div class="bag-relics">${quests.filter(q=>s.relics.some(id=>id===q.id)).map(q=>`<span class="item-label"><img src="/assets/horcrox/${q.asset}/icon_128.png" alt="">${esc(q.title)}</span>`).join("")}</div>` : ""}${[...s.keys,...s.inventory].length?`<fieldset><legend>Usa un oggetto</legend><select aria-label="Oggetto da utilizzare" id="gear">${[...s.inventory,...s.keys].map(id=>`<option value="${esc(id)}">${esc(itemName(id))}</option>`).join("")}</select><p id="gear-description"></p><button id="activate">Usa · U</button></fieldset>`:""}<h3>Al sicuro</h3><p>Cassetti della Cucina: ${s.kitchen.map(itemLabel).join(" ") || "vuoti"}.</p><p>Deposito dello Spirito: ${s.spirit.map(itemLabel).join(" ") || "vuoto"}.</p>`,
    s.room === "cucina"
      ? [
          { label: "Apri i cassetti", run: () => this.nested(() => this.storage("kitchen"), () => this.inventory()) },
          { label: "Vai al banco", run: () => this.nested(() => this.crafting(), () => this.inventory()) },
        ]
      : s.room === "magazzino"
        ? [{ label: "Apri il deposito", run: () => this.nested(() => this.storage("spirit"), () => this.inventory()) }]
        : [],
  );
  const select=document.querySelector<HTMLSelectElement>("#gear");
  if(select){
    const show=()=>{document.querySelector("#gear-description")!.textContent=describe(select.value);};
    select.onchange=show;show();
    const activate=()=>{
      const id=select.value;
      if(id==="cola"){document.querySelector<HTMLButtonElement>("#use-cola")?.click();return;}
      const target:Record<string,string>={panino:"ori",pasta:"tommaso",biscotto:"pera",programma:"rebecca",silenzio:"rebecca",medaglia:"fosca"};
      if(target[id]){
        const npc=pointsFor(s).find(p=>p.kind==="npc"&&p.ref===target[id]);
        if(!npc){this.toast("Cerca "+target[id]+" nella Oikia.");return;}
        this.close();this.scene?.go(npc);return;
      }
      if(["pane","nutella","mortadella","formaggio","pesce","ketchup","cima","base"].includes(id)&&s.room==="cucina"){this.crafting();return;}
      this.toast(useGear(s,id));this.persist();this.hud();this.inventory();
    };
    document.querySelector<HTMLButtonElement>("#activate")!.onclick=activate;
    const shortcut=(event:KeyboardEvent)=>{if(event.key.toLowerCase()==="u"){event.preventDefault();activate();}};
    document.addEventListener("keydown",shortcut);this.pendingCleanup=()=>document.removeEventListener("keydown",shortcut);
  }
  document.querySelector("#use-cola")?.addEventListener("click", () => {
    if (s.hero !== "mef") {
      this.toast("Questo bonus è di Mef.");
      return;
    }
    if (s.daily.colaDay === day(s)) {
      this.toast("Bonus già usato oggi.");
      return;
    }
    s.daily.colaDay = day(s);
    s.daily.colaUntil = s.active + 60;
    s.inventory.splice(s.inventory.indexOf("cola"), 1);
    this.toast("Precisione migliorata per 60 secondi attivi.");
    this.persist();
    this.inventory();
  });
}

export function storage(this: App, dest: "kitchen" | "spirit") {
  const s = this.state;
  if (dest === "spirit" && !has(s, "storage")) {
    this.panel(
      "Il deposito dello Spirito",
      "<p>Tre slot permanenti. Puoi aprirli riordinando tre scatole oppure pagando una moneta. Il ritiro sarà sempre gratuito.</p>",
      [
        { label: "Riordina le scatole", run: () => this.boxes() },
        {
          label: "Paga una moneta",
          run: () => {
            if (s.coins < 1)
              this.toast("Puoi riordinare gratuitamente le scatole.");
            else {
              s.coins--;
              flag(s, "storage");
              this.storage(dest);
            }
          },
        },
      ],
    );
    return;
  }
  this.panel(
    dest === "kitchen" ? "I tre cassetti" : "Deposito dello Spirito",
    `${dest === "kitchen" ? `<ol class="open-drawers" aria-label="Contenuto dei tre cassetti">${Array.from({length:3},(_,i)=>`<li>${s.kitchen[i] ? itemLabel(s.kitchen[i]) : "Vuoto"}</li>`).join("")}</ol>` : ""}<p>Nessun oggetto scompare. Deposita e ritira usando i pulsanti.</p><h3>Zaino ${s.inventory.length}/5</h3><div class="explore-list">${s.inventory.map((i) => `<button data-store="${i}">${itemIcon(i)}Deposita ${esc(items[i])}</button>`).join("") || "<p>Zaino vuoto.</p>"}</div><h3>Deposito ${s[dest].length}/3</h3><div class="explore-list">${s[dest].map((i) => `<button data-take="${i}">${itemIcon(i)}Ritira ${esc(items[i])}</button>`).join("") || "<p>Deposito vuoto.</p>"}</div>`,
    [],
  );
  document
    .querySelectorAll<HTMLButtonElement>("[data-store],[data-take]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          this.toast(
            storeItem(
              s,
              b.dataset.store ?? b.dataset.take!,
              dest,
              !!b.dataset.take,
            ),
          );
          this.persist();
          this.storage(dest);
        }),
    );
}

export function recipeInfo(this: App) {
  this.panel(
    "Il panino impossibile",
    `<p><strong>Pane → Nutella → Mortadella → Formaggio → Pesce → Ketchup.</strong></p><p>Al banco: Base = Pane + Nutella + Mortadella. Cima = Formaggio + Pesce + Ketchup. Unisci Base e Cima.</p><p>Pane, Mortadella e Ketchup: Cucina. Nutella: Camera 2. Formaggio: Camera 1. Pesce: freezer del Magazzino.</p>`,
    [{ label: "Torna da Ori", run: () => this.talk("ori") }],
  );
}

export function crafting(this: App) {
  this.panel(
    "Il banco di Ori",
    `<p>Gli ingredienti vengono consumati solo quando confermi una combinazione valida. Prepara prima una metà per liberare spazio.</p><p>Nello zaino: ${this.state.inventory.map((i) => items[i]).join(", ") || "nessun ingrediente"}.</p>`,
    [
      {
        label: "Prepara Base · Pane + Nutella + Mortadella",
        run: () => {
          this.toast(craft(this.state, "base"));
          this.persist();
          this.crafting();
        },
      },
      {
        label: "Prepara Cima · Formaggio + Pesce + Ketchup",
        run: () => {
          this.toast(craft(this.state, "cima"));
          this.persist();
          this.crafting();
        },
      },
      {
        label: "Unisci Base e Cima",
        run: () => {
          this.toast(craft(this.state, "panino"));
          this.persist();
          this.crafting();
        },
      },
      { label: "Apri i cassetti", run: () => this.storage("kitchen") },
    ],
  );
}
