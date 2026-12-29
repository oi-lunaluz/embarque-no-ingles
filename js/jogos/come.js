"use strict";
/* ---------- come-letras ----------
   A carinha anda pelo jardim e come as letras da palavra, na ordem. As letras seguem atrás dela.
   Encostou em um bichinho, perde um coração. Desenho: casas de 20 px de arte, ampliadas 3 vezes. */
const LADO_COME = 11, VELOC = {calma: ["Calma", 330, 560], normal: ["Normal", 235, 400], rapida: ["Rápida", 170, 280]};
let velCome = "calma", verPalavra = true; const IMG_COME = {};
const cabeNoCome = w => { const n = soLetras(w.en).length; return n >= 3 && n <= 9; };
const paraCome = () => praticaveis().flat().filter(cabeNoCome);
/* pilares nas casas ímpares, cada um cresce para um lado; nenhum beco sem saída */
function montarJardim() {
  const L = LADO_COME, viz = q => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [q % L + a, Math.floor(q / L) + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < L && b < L).map(([a, b]) => b * L + a);
  for (;;) {
    const m = Array(L * L).fill(0), tipo = () => 1 + Math.floor(Math.random() * 3);
    for (let y = 1; y < L; y += 2) for (let x = 1; x < L; x += 2) { if (Math.random() < .1) continue; m[y * L + x] = tipo(); if (Math.random() < .42) { const v = viz(y * L + x); m[v[Math.floor(Math.random() * v.length)]] = tipo(); } }
    const meio = 10 * L + 4; m[meio] = 0; const livres = m.map((v, q) => v ? -1 : q).filter(q => q >= 0), visto = new Set([livres[0]]), fila = [livres[0]];
    while (fila.length) for (const v of viz(fila.pop())) if (!m[v] && !visto.has(v)) { visto.add(v); fila.push(v); }
    if (visto.size === livres.length && livres.every(q => viz(q).filter(v => !m[v]).length > 1)) return {m, livres, meio};
  }
}
function comecarCome() {
  const fila = embaralhar(paraCome().slice(0, 12)).slice(0, 5); if (!fila.length) return; IMG_COME.rostos.src = rostoUrl(eu);
  jogo = {tipo: "come", fila, i: 0, certos: 0, erradas: [], novas: [], total: fila.length}; prepararFase(); desenharJogo(); scrollTo(0, 0);
}
function prepararFase() {
  const j = jogo, w = j.fila[j.i], letras = [...soLetras(w.en)], {m, livres, meio} = montarJardim(), L = LADO_COME, longe = q => Math.abs(q % L - meio % L) + Math.abs(Math.floor(q / L) - Math.floor(meio / L));
  const vagas = embaralhar(livres.filter(q => longe(q) > 1)), extras = embaralhar([..."aeioulmnprst"].filter(l => !letras.includes(l))).slice(0, 3);
  Object.assign(j, {m, livres, meio, letras, comidas: 0, vidas: 3, fase: "pronta", rastro: [], brilho: 0, treme: 0});
  j.soltas = [...letras, ...extras].map((l, k) => ({l, q: vagas[k], c: MARCAS[k % MARCAS.length]}));
  j.eu = {de: meio, para: meio, t: 0, dir: null, quer: null}; const altos = embaralhar(livres.filter(q => longe(q) > 7));
  j.bichos = ["geleia", "aranha", "morcego"].slice(0, j.i < 2 ? 2 : 3).map((n, k) => ({n, de: altos[k], para: altos[k], t: 0, dir: null}));
}
const DIRS = {c: [0, -1], b: [0, 1], e: [-1, 0], d: [1, 0]}, OPOSTA = {c: "b", b: "c", e: "d", d: "e"};
function passo(q, d) { const L = LADO_COME, x = q % L + DIRS[d][0], y = Math.floor(q / L) + DIRS[d][1]; return x < 0 || y < 0 || x >= L || y >= L || jogo.m[y * L + x] ? null : y * L + x; }
const lugar = o => { const L = LADO_COME, x = o.de % L, y = Math.floor(o.de / L); return [x + (o.para % L - x) * o.t, y + (Math.floor(o.para / L) - y) * o.t]; };
function virarCome(d) { const j = jogo; if (j?.tipo !== "come" || j.fase !== "jogando") return; const o = j.eu; o.quer = d; if (o.dir && d === OPOSTA[o.dir] && o.de !== o.para) { [o.de, o.para] = [o.para, o.de]; o.t = 1 - o.t; o.dir = d; } }
function andarCome(dt, agora) {
  const j = jogo, [, vEu, vBicho] = VELOC[velCome], o = j.eu;
  if (o.de === o.para) { const d = o.quer && passo(o.de, o.quer) !== null ? o.quer : o.dir && passo(o.de, o.dir) !== null ? o.dir : null; o.dir = d; if (d) { o.para = passo(o.de, d); o.t = 0; j.rastro.unshift(o.de); j.rastro.length = Math.min(j.rastro.length, 14); } }
  if (o.de !== o.para) { o.t += dt / vEu; if (o.t >= 1) { o.de = o.para; o.t = 0; comerAqui(); if (j.fase !== "jogando") return; } }
  for (const b of j.bichos) {
    if (b.de === b.para) {
      const op = Object.keys(DIRS).filter(d => passo(b.de, d) !== null), frente = op.filter(d => d !== OPOSTA[b.dir]), l = frente.length ? frente : op, L = LADO_COME, dist = d => { const q = passo(b.de, d); return Math.abs(q % L - o.de % L) + Math.abs(Math.floor(q / L) - Math.floor(o.de / L)); };
      b.dir = Math.random() < .3 ? l.reduce((a, d) => dist(d) < dist(a) ? d : a) : l[Math.floor(Math.random() * l.length)]; b.para = passo(b.de, b.dir); b.t = 0;
    }
    b.t += dt / vBicho; if (b.t >= 1) { b.de = b.para; b.t = 0; }
    const [x, y] = lugar(b), [a, c] = lugar(o);
    if (agora > j.brilho && Math.hypot(x - a, y - c) < .62) {
      j.vidas--; j.brilho = agora + 2200; navigator.vibrate?.(80); Object.assign(o, {de: j.meio, para: j.meio, t: 0, dir: null, quer: null}); j.rastro = []; placarCome();
      if (!j.vidas) { j.fase = "perdeu"; const w = j.fila[j.i]; j.erradas.push(w); anotarResposta(w, false); desenharJogo(); } return;
    }
  }
}
function comerAqui() {
  const j = jogo, k = j.soltas.findIndex(s => s.q === j.eu.de); if (k < 0) return; const s = j.soltas[k];
  if (s.l === j.letras[j.comidas]) {
    j.soltas.splice(k, 1); j.comidas++; placarCome();
    if (j.comidas === j.letras.length) { const w = j.fila[j.i]; j.fase = "ganhou"; j.certos++; if (!verPalavra) anotarResposta(w, true); ouvirSePuder(w.en); desenharJogo(); }
  } else if (j.treme < performance.now()) {       // letra errada foge para outro canto
    const cheias = new Set([...j.soltas.map(x => x.q), j.eu.de, j.meio]); s.q = embaralhar(j.livres.filter(q => !cheias.has(q)))[0]; j.treme = performance.now() + 350; $("come-aviso").textContent = `Agora é a letra ${verPalavra ? j.letras[j.comidas].toUpperCase() : "certa da palavra"}. O ${s.l.toUpperCase()} fugiu!`;
  }
}
function placarCome() {
  const j = jogo, w = j.fila[j.i]; let k = 0; if (!$("come-vagas")) return;
  $("come-vagas").innerHTML = [...w.en].map(c => { if (!soLetras(c)) return `<span class="vao">${c === " " ? "" : esc(c)}</span>`; const n = k++, tem = n < j.comidas; return `<span class="${tem ? "tem" : n === j.comidas ? "vez" : ""}">${tem || verPalavra || j.fase === "perdeu" ? esc(c.toUpperCase()) : ""}</span>`; }).join("");
  $("come-vagas").setAttribute("aria-label", `${j.comidas} de ${j.letras.length} letras`); $("come-vidas").innerHTML = [1, 2, 3].map(n => `<span class="${n > j.vidas ? "foi" : ""}"><img src="/img/coracao.png" width="20" height="20" alt="" style="image-rendering:pixelated"></span>`).join("") + `<span class="so-leitor">${j.vidas} vidas</span>`;
}
function desenharCome(topo) {
  const j = jogo, w = j.fila[j.i], ult = j.i + 1 >= j.total, fim = j.fase === "ganhou" || j.fase === "perdeu";
  const capa = j.fase === "jogando" ? "" : `<div class="come-capa"><div>${j.fase === "pronta" ? `<h2>${j.i ? `Palavra ${j.i + 1}` : "Coma as letras na ordem"}</h2>${j.i ? "" : `<p>Um polegar vai para os lados, o outro para cima e para baixo. Fuja dos bichinhos!</p>`}` : `<h2><span lang="en">${esc(w.en)}</span> ${j.fase === "ganhou" ? "✓" : ""}</h2><p>${esc(w.pt)}</p>${j.fase === "perdeu" ? `<p class="peq">Os bichinhos ganharam essa. Ela foi para os flashcards.</p>` : ""}`}<button class="bt bt-cheio" data-acao="${fim ? "come-segue" : "come-ja"}" id="come-ja">${fim ? ult ? "Ver resultado" : "Próxima palavra" : "Começar"}</button></div></div>`;
  $("jogo").innerHTML = `${topo}<div class="come-linha"><p class="contagem num" id="conta"><b>Palavra ${j.i + 1}</b> de ${j.total}</p><p class="come-vidas" id="come-vidas"></p></div>
    <div class="come-alvo"><p>${esc(w.pt)}</p><div class="come-vagas" id="come-vagas" role="img" lang="en"></div></div>
    <div class="come-area" id="come-area"><div class="come-campo" id="come-campo"><canvas id="come-tela" width="${LADO_COME * 60}" height="${LADO_COME * 60}" role="img" aria-label="Jardim com letras, obstáculos e bichinhos"></canvas>${capa}</div>
    <p class="suave peq" id="come-aviso" aria-live="polite">${j.fase === "jogando" ? "" : "&nbsp;"}</p>
    <div class="come-setas" id="come-setas">${[[["e", "Esquerda", "m15 5-7 7 7 7"], ["d", "Direita", "m9 5 7 7-7 7"]], [["c", "Cima", "m5 15 7-7 7 7"], ["b", "Baixo", "m5 9 7 7 7-7"]]].map((g, k) => `<div class="${k ? "em-pe" : "deitado"}">${g.map(([d, t, p]) => `<button data-dir="${d}" aria-label="${t}">${icone(`<path d="${p}"/>`, 36)}</button>`).join("")}</div>`).join("")}</div>
    </div><div class="come-op"><button class="bt-texto" data-acao="come-ver" id="come-ver">${verPalavra ? "Esconder a palavra" : "Mostrar a palavra"}</button><button class="bt-texto" data-acao="come-vel" id="come-vel">Velocidade: ${VELOC[velCome][0]}</button></div>`;
  placarCome(); pintarCome(performance.now()); if (j.fase !== "jogando") $("come-ja").focus({preventScroll: true});
}
function pintarCome(agora) {
  const tela = $("come-tela"), j = jogo; if (!tela || j?.tipo !== "come") return; const g = tela.getContext("2d"), L = LADO_COME, C = 60, fonte = getComputedStyle(document.body).fontFamily; g.imageSmoothingEnabled = false;
  for (let q = 0; q < L * L; q++) { g.fillStyle = (q % L + Math.floor(q / L)) % 2 ? "#D3EAC6" : "#DEF1D3"; g.fillRect(q % L * C, Math.floor(q / L) * C, C, C); }
  const bicho = (n, x, y, dy = 0) => IMG_COME.jogo?.complete && g.drawImage(IMG_COME.jogo, BICHOS_COME.indexOf(n) * 20, 0, 20, 20, Math.round(x * C), Math.round(y * C + dy), C, C);
  j.m.forEach((v, q) => v && bicho(["arbusto", "pedra", "tronco"][v - 1], q % L, Math.floor(q / L)));
  const ficha = (l, x, y, c, r) => { g.fillStyle = "#3A2A32"; g.beginPath(); g.roundRect(x - r - 3, y - r - 3, r * 2 + 6, r * 2 + 6, 13); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x - r, y - r, r * 2, r * 2, 10); g.fill(); g.fillStyle = "#26332A"; g.font = `800 ${r * 1.6}px ${fonte}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(l.toUpperCase(), x, y + 2); };
  for (const s of j.soltas) ficha(s.l, (s.q % L + .5) * C, (Math.floor(s.q / L) + .5) * C, s.c, 21);
  /* rabinho de letras já comidas, da mais nova para a mais antiga */
  const o = j.eu; for (let k = Math.min(j.comidas, j.rastro.length - 1) - 1; k >= 0; k--) { const a = j.rastro[k + 1], b = j.rastro[k], t = o.de === o.para ? 1 : o.t; ficha(j.letras[j.comidas - 1 - k], (a % L + (b % L - a % L) * t + .5) * C, (Math.floor(a / L) + (Math.floor(b / L) - Math.floor(a / L)) * t + .5) * C, "#FFFFFF", 15); }
  const [x, y] = lugar(o); if (agora > j.brilho || Math.floor(agora / 130) % 2) { const r = IMG_COME.rostos; if (r?.complete) g.drawImage(r, 0, 0, 16, 15, Math.round(x * C + 2), Math.round(y * C + 3 - (o.dir ? Math.abs(Math.sin(agora / 110)) * 5 : 0)), 56, 53); }
  for (const b of j.bichos) { const [a, c] = lugar(b); bicho(b.n, a, c, Math.sin(agora / 160 + b.de) * 3); }
}
function rodarCome() {
  const j = jogo; let antes = performance.now();
  const quadro = agora => { if (jogo !== j || j.fase !== "jogando" || !$("come-tela")) return; const dt = Math.min(60, agora - antes); antes = agora; if (!document.hidden && !$("janela").open) andarCome(dt, agora); pintarCome(agora); requestAnimationFrame(quadro); };
  requestAnimationFrame(quadro);
}
{
  /* vários dedos ao mesmo tempo: cada um comanda pelas setas ou deslizando em qualquer lugar da área do jogo */
  const dedos = new Map(), lado = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "d" : "e" : dy > 0 ? "b" : "c", valendo = () => jogo?.tipo === "come" && jogo.fase === "jogando";
  const seta = e => document.elementFromPoint(e.clientX, e.clientY)?.closest("#come-setas [data-dir]"), acender = () => { const on = new Set([...dedos.values()].map(d => d.seta)); document.querySelectorAll("#come-setas [data-dir]").forEach(b => b.classList.toggle("on", on.has(b.dataset.dir))); };
  $("jogo").addEventListener("pointerdown", e => {
    if (!valendo() || !e.target.closest("#come-area")) return; const b = e.target.closest("[data-dir]"); e.target.releasePointerCapture?.(e.pointerId);
    dedos.set(e.pointerId, {x: e.clientX, y: e.clientY, seta: b?.dataset.dir || null}); if (b) virarCome(b.dataset.dir); acender();
  });
  document.addEventListener("pointermove", e => {
    const d = dedos.get(e.pointerId); if (!d) return;
    if (d.seta) { const b = seta(e); if (b && b.dataset.dir !== d.seta) { d.seta = b.dataset.dir; virarCome(d.seta); acender(); } return; }
    const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 10) { virarCome(lado(dx, dy)); d.x = e.clientX; d.y = e.clientY; }
  });
  for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, e => { if (dedos.delete(e.pointerId)) acender(); });
  $("jogo").addEventListener("contextmenu", e => { if (e.target.closest("#come-area")) e.preventDefault(); });
  document.addEventListener("keydown", e => { const d = {ArrowUp: "c", ArrowDown: "b", ArrowLeft: "e", ArrowRight: "d"}[e.key]; if (d && jogo?.tipo === "come" && jogo.fase === "jogando") { e.preventDefault(); virarCome(d); } });
}
const ACOES_COME = {
  "come-ja": () => { jogo.fase = "jogando"; jogo.brilho = performance.now() + 1500; desenharJogo(); $("come-area").scrollIntoView({block: "end"}); rodarCome(); },
  "come-segue": () => { const j = jogo; j.i++; if (j.i >= j.total) j.fim = true; else prepararFase(); desenharJogo(); },
  "come-ver": () => { verPalavra = !verPalavra; $("come-ver").textContent = verPalavra ? "Esconder a palavra" : "Mostrar a palavra"; placarCome(); },
  "come-vel": () => { const l = Object.keys(VELOC); velCome = l[(l.indexOf(velCome) + 1) % 3]; $("come-vel").textContent = `Velocidade: ${VELOC[velCome][0]}`; },
};
const BICHOS_COME = ["geleia", "morcego", "aranha", "arbusto", "pedra", "tronco"];
IMG_COME.jogo = Object.assign(new Image(), {src: "/img/jogo.png"}); IMG_COME.rostos = new Image();
for (const i of Object.values(IMG_COME)) i.onload = () => pintarCome(performance.now());
