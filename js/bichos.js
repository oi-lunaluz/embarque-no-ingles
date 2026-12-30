"use strict";
/* ---------- bichinhos e personagens ----------
   img/bichos.png: 8 desenhos de 18 x 18, lado a lado. As pessoas usam a carinha delas (rostoUrl). */
const BICHOS = ["capivara", "esquilo", "abelha", "sapo", "pato", "gato", "coelho", "tartaruga"];
const umDe = l => l[Math.floor(Math.random() * l.length)], calmo = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const bicho = (n, t = 36) => `<i class="bicho" style="--b:${BICHOS.indexOf(n)};--t:${t}px" aria-hidden="true"></i>`;
/* quem aparece: na maioria das vezes você, às vezes a sua dupla ou um bichinho */
function sortearQuem() { const x = Math.random(); return x < .5 ? eu : x < .75 && temDupla() ? outra() : umDe(BICHOS); }
/* só a carinha, com a letra ou o recado num balão em cima */
function personagem(quem, placa = "") {
  const cara = quem === "eu" || quem === "par" ? `<img class="cara" src="${esc(rostoUrl(quem))}" alt="">` : bicho(quem, 72);
  return `<span class="pers">${placa ? `<b class="fala-balao">${esc(placa)}</b>` : ""}${cara}</span>`;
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
