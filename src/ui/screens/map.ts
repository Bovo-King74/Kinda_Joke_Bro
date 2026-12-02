import type { App } from "../App";
import { escapeHtml as esc } from "../shared/html";
import { rooms } from "../../domain/content";
import { day } from "../../domain/engine";
import { discovery, discoverExits, knownRoute } from "../../domain/discovery";
import { pointsFor, pointStatus } from "../../domain/world";

import { floorPlan, planPosition } from "../../domain/floorPlan";

export function map(this: App) {
  discoverExits(this.state);
  this.persist();
  const visible = Object.values(rooms).filter(r => discovery(this.state, r.id) !== "blocked");
  const labels = { unlocked: "Sbloccato", visited: "Visitato", explored: "Esplorato", blocked: "" };
  const current = rooms[this.state.room];
  const pos = planPosition(current.id,this.state.x,this.state.y,current.width,current.height);
  const links = visible.flatMap(r => r.doors.filter(d => r.id < d.to && visible.some(v => v.id === d.to)).map(d => {
    const [ax,ay,aw,ah] = floorPlan[r.id], [bx,by,bw,bh] = floorPlan[d.to];
    const overlapX = Math.min(ax+aw,bx+bw)-Math.max(ax,bx);
    const x = Math.max(ax,bx)+overlapX/2;
    const y = (Math.max(ay,by)+Math.min(ay+ah,by+bh))/2;
    if (overlapX > 0) return `<path d="M ${x} ${ay<by?ay+ah:ay} V ${ay<by?by:by+bh}"/>`;

    return `<path d="M ${ax<bx?ax+aw:ax} ${y} H ${ax<bx?bx:bx+bw}"/>`;
  })).join("");
  const boxes = visible.map(room=>floorPlan[room.id]);
  const left = Math.min(...boxes.map(([x])=>x))-10;
  const top = Math.min(...boxes.map(([,y])=>y))-10;
  const width = Math.max(...boxes.map(([x,,w])=>x+w))+10-left;
  const height = Math.max(...boxes.map(([,y,,h])=>y+h))+10-top;
  const drawing = `<svg class="house-plan" role="img" aria-label="Piantina. Sei in ${esc(current.name)}, posizione segnata da un mirino." viewBox="${left} ${top} ${width} ${height}"><g stroke="#edc57c" stroke-width="7">${links}</g>${visible.map(r => {
    const [x,y,w,h]=floorPlan[r.id];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${r===current?'#594a32':'#343c35'}" stroke="currentColor"/><text x="${x+w/2}" y="${y+16}">${esc(r.name.split(' · ')[0].split(' del ')[0].split(' e ')[0])}</text>`;
  }).join("")}<g transform="translate(${pos.x} ${pos.y})" stroke="#fff" fill="#151b19"><circle r="6"/><path d="M-10 0h5 M5 0h5 M0 -10v5 M0 5v5"/></g></svg>`;
  this.panel(
    "La Oikia",
    `<p>Sei in <strong>${rooms[this.state.room].name}</strong>. Segui le porte a piedi: nessun viaggio rapido.</p>${drawing}<div class="map-index" aria-label="Luoghi scoperti della Oikia">${visible.map(r => `<button class="map-place ${r.id === this.state.room ? 'current' : ''}" data-room="${r.id}" ${r.id === this.state.room ? 'disabled aria-current="location"' : ''}><strong>${esc(r.name)}</strong><small>${r.id === this.state.room ? 'Sei qui · ' : ''}${labels[discovery(this.state, r.id)]}</small></button>`).join('')}</div><p class="small">Sbloccato: porta scoperta · Visitato: ci sei entrato · Esplorato: tutti i dettagli esaminati. I luoghi bloccati rimangono nascosti.</p><h3>Collegamenti conosciuti</h3><ul>${visible.flatMap(r => r.doors.filter(d => visible.some(v => v.id === d.to) && r.id < d.to).map(d => `<li>${esc(r.name)} ↔ ${esc(rooms[d.to].name)}</li>`)).join('')}</ul>`,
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
              this.state.x = rooms.ingresso.width / 2;
              this.state.y = rooms.ingresso.height * 280 / 360;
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
        this.route = knownRoute(this.state, b.dataset.room!);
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
    `<div class="room-study"><img src="/assets/world/studies/${r.id}.webp" alt=""><p>${esc(r.description)}</p></div><p>Scegli una destinazione: il personaggio raggiunge il punto lungo i passaggi liberi.</p><div class="explore-list">${pts.map((p) => `<button data-point="${p.id}">${esc(p.label)}${pointStatus(this.state, p) ? ` · ${pointStatus(this.state, p)}` : ""}</button>`).join("")}</div><h3>Uscite</h3><div class="explore-list">${r.doors.filter(d => discovery(this.state, d.to) !== "blocked").map((d) => `<button data-door="${d.to}">Vai a ${esc(rooms[d.to].name)}</button>`).join("")}</div>`,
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
