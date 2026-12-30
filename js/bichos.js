"use strict";
/* ---------- bichinhos e personagens ----------
   img/bichos.png: 8 desenhos de 18 x 18, lado a lado. As pessoas usam a carinha delas (rostoUrl). */
const BICHOS = ["capivara", "esquilo", "abelha", "sapo", "pato", "gato", "coelho", "tartaruga"];
const COR_BICHO = {capivara: "#87593A", esquilo: "#E98A3A", abelha: "#F9CF4A", sapo: "#7CC25E", pato: "#F9CF4A", gato: "#9AA3AE", coelho: "#EFC3CF", tartaruga: "#C4E8A8"};
const umDe = l => l[Math.floor(Math.random() * l.length)], calmo = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const bicho = (n, t = 36) => `<i class="bicho" style="--b:${BICHOS.indexOf(n)};--t:${t}px" aria-hidden="true"></i>`;
/* quem aparece: na maioria das vezes você, às vezes a sua dupla ou um bichinho */
function sortearQuem() { const x = Math.random(); return x < .5 ? eu : x < .75 && temDupla() ? outra() : umDe(BICHOS); }
/* a personagem segurando uma placa: SVG de 26 x 42 "pixels" */
function personagem(quem, placa = "") {
  const pessoa = quem === "eu" || quem === "par", k = BICHOS.indexOf(quem), cor = pessoa ? `var(--${quem})` : COR_BICHO[quem], pele = pessoa ? "#F0C7A2" : cor, t = [...String(placa)].length;
  const cabeca = pessoa ? `<image href="${esc(rostoUrl(quem))}" x="5" y="14" width="16" height="15" style="image-rendering:pixelated"/>` : `<svg x="4" y="12" width="18" height="18" viewBox="${k * 18} 0 18 18"><image href="/img/bichos.png" width="144" height="18" style="image-rendering:pixelated"/></svg>`;
  return `<svg class="pers" viewBox="0 0 26 42" aria-hidden="true"><g shape-rendering="crispEdges"><path d="M9 28h8v2h1v7H8v-7h1z" fill="#2A2025"/><path d="M9 30h8v6H9z" fill="${cor}"/><path d="M9 37h3v4H9zM14 37h3v4h-3z" fill="#2A2025"/>${placa ? `<path d="M2 12h3v18h5v3H2zM21 12h3v21h-8v-3h5z" fill="#2A2025"/><path d="M3 13h1v18h6v1H3zM22 13h1v19h-7v-1h6z" fill="${pele}"/>` : `<path d="M5 29h4v4H5zM17 29h4v4h-4z" fill="#2A2025"/><path d="M6 30h3v2H6zM17 30h3v2h-3z" fill="${pele}"/>`}</g>${cabeca}${placa ? `<g shape-rendering="crispEdges"><path d="M1 0h24v13H1z" fill="#2A2025"/><path d="M2 1h22v11H2z" fill="#FFF7DC"/></g><text x="13" y="${t > 3 ? 8.700 : 9.900}" text-anchor="middle" font-size="${t < 2 ? 10 : t < 3 ? 9 : t < 5 ? 7 : 5.500}" font-weight="700" fill="#2A2025">${esc(placa)}</text>` : ""}</svg>`;
}
const FESTEJOS = ["Yes!", "Nice!", "Wow!", "Boa!", "♥", "✓"];
const cena = (tipo, placa, quem) => `<div class="cena ${tipo}" aria-hidden="true">${personagem(quem || sortearQuem(), placa)}</div>`;
/* as letras que faltaram ou saíram trocadas, para a placa */
function letrasErradas(dado, certa) {
  if (!limpo(dado)) return certa[0].toUpperCase();
  const l = comparar(dado, certa).flatMap(g => g.l).filter(x => !x.ok && x.b && ehLetra(x.b)).map(x => x.b); return (l.length ? l.slice(0, 3).join("") : "?").toUpperCase();
}
/* a turma toda no fim do exercício */
const turma = placa => `<div class="turma certo" aria-hidden="true">${gente().map((p, i) => personagem(p, i ? "" : placa)).join("")}${personagem(jogo?.bicho || umDe(BICHOS), temDupla() ? "" : "♥")}</div>`;
