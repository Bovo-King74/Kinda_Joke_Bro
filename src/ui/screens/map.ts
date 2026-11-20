import type { App } from "../App";
import { escapeHtml as esc } from "../shared/html";
import { rooms } from "../../domain/content";
import { day } from "../../domain/engine";
import { roomRoute } from "../../domain/navigation";
import { pointsFor, pointStatus } from "../../domain/world";

export function map(this: App) {
  this.panel(
    "La Oikia",
    `<p>Sei in <strong>${rooms[this.state.room].name}</strong>. Scegli una stanza per seguire il percorso attraverso le porte.</p><img class="floorplan" src="/assets/rooms/pianta.jpeg" alt="Piantina originale: ala notte a ovest, Scale al centro, Ingresso e ala del Piacere a est, Salotto e Cucina a sud"><div class="map-list">${Object.values(
      rooms,
    )
      .map(
        (r) =>
          `<button data-room="${r.id}" ${r.id === this.state.room ? "disabled" : ""}>${r.name}${this.state.visited.includes(r.id) ? " · visitata" : ""}</button>`,
      )
      .join("")}</div>`,
    this.state.hero === "orfy" &&
      this.state.visited.length >= 8 &&
      this.state.daily.return !== day(this.state)
      ? [
          {
            label: "Scorciatoia di Orfy · Ingresso",
            run: () => {
              if (this.state.bossRound > 0) {
                this.toast("Scorciatoia non disponibile durante il finale.");
                return;
              }
              this.state.daily.return = day(this.state);
              this.state.room = "ingresso";
              this.state.x = 320;
              this.state.y = 280;
              this.state.portraitLocked = false;
              this.state.exposure = 0;
              this.state.ventSeconds = 0;
              this.route = [];
              this.close();
              this.scene?.loadRoom();
            },
          },
        ]
      : [],
  );
  document.querySelectorAll<HTMLButtonElement>("[data-room]").forEach(
    (b) =>
      (b.onclick = () => {
        this.route = roomRoute(this.state.room, b.dataset.room!);
        this.close();
        if (this.route.length) this.scene?.goDoor(this.route[0]);
      }),
  );
}

export function explore(this: App) {
  const r = rooms[this.state.room];
  const pts = pointsFor(this.state);
  this.panel(
    r.name,
    `<p>${esc(r.description)}</p><p>Scegli una destinazione: il personaggio raggiunge il punto lungo i passaggi liberi.</p><div class="explore-list">${pts.map((p) => `<button data-point="${p.id}">${esc(p.label)}${pointStatus(this.state, p) ? ` · ${pointStatus(this.state, p)}` : ""}</button>`).join("")}</div><h3>Uscite</h3><div class="explore-list">${r.doors.map((d) => `<button data-door="${d.to}">Vai a ${esc(rooms[d.to].name)}</button>`).join("")}</div>`,
    [],
  );
  document.querySelectorAll<HTMLButtonElement>("[data-point]").forEach(
    (b) =>
      (b.onclick = () => {
        const p = pts.find((p) => p.id === b.dataset.point)!;
        this.close();
        this.scene?.go(p);
      }),
  );
  document.querySelectorAll<HTMLButtonElement>("[data-door]").forEach(
    (b) =>
      (b.onclick = () => {
        this.close();
        this.scene?.goDoor(b.dataset.door!);
      }),
  );
}
