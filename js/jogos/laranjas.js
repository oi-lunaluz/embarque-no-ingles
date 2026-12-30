"use strict";
/* ---------- minijogo de prêmio: chuva de laranjas ----------
   Ganha quem acerta 100% de um exercício. 30 segundos: arraste para pegar as laranjas e fuja das pedras. */
const FRUTA = {laranja: {v: 1, c: "#F08A2C", s: "#C96A24"}, ouro: {v: 3, c: "#F9CF4A", s: "#E0A92C"}, pedra: {v: -2, c: "#8E979F", s: "#69727A"}};
const IMG_BICHOS = new Image();
function comecarLaranjas() {
  const c = contaDe(eu); if (!c.vale) return; por(`aula:conta:${eu}`, {...c, vale: c.vale - 1}); IMG_BICHOS.src = "/img/bichos.png";
  jogo = {tipo: "laranjas", quem: umDe(BICHOS), pontos: 0, falta: 30, x: 160, alvo: 160, frutas: [], solta: 0, treme: 0, textos: []}; desenharJogo(); scrollTo(0, 0);
  const j = jogo; let antes = performance.now();
  const quadro = agora => { if (jogo !== j || j.acabou) return; const dt = Math.min(.05, (agora - antes) / 1000); antes = agora; if (!document.hidden) andarLaranjas(j, dt); pintarLaranjas(j); requestAnimationFrame(quadro); };
  requestAnimationFrame(quadro);
}
function andarLaranjas(j, dt) {
  const seg = Math.ceil(j.falta); j.falta -= dt; j.solta -= dt; j.x += (j.alvo - j.x) * Math.min(1, dt * 14); j.treme = Math.max(0, j.treme - dt);
  if (j.solta <= 0) { const r = Math.random(); j.frutas.push({t: r < .1 ? "ouro" : r < .32 ? "pedra" : "laranja", x: 20 + Math.random() * 280, y: -14, v: 130 + Math.random() * 60 + (30 - j.falta) * 4}); j.solta = .62 - (30 - j.falta) * .011; }
  j.frutas = j.frutas.filter(f => {
    f.y += f.v * dt; if (f.y > 326 && f.y < 372 && Math.abs(f.x - j.x) < 34) { const v = FRUTA[f.t].v; j.pontos = Math.max(0, j.pontos + v); j.textos.push({x: f.x, y: 316, t: v > 0 ? "+" + v : "" + v, vida: .7}); if (v < 0) { j.treme = .35; navigator.vibrate?.(60); } $("lar-pontos").textContent = j.pontos; return false; }
    return f.y < 420;
  });
  j.textos = j.textos.filter(t => (t.vida -= dt, t.y -= 40 * dt, t.vida > 0));
  if (Math.ceil(j.falta) !== seg) $("lar-tempo").textContent = Math.max(0, Math.ceil(j.falta));
  if (j.falta <= 0) { j.acabou = true; const c = contaDe(eu); j.recorde = j.pontos > c.rec; if (j.recorde) { por(`aula:conta:${eu}`, {...c, rec: j.pontos}); confete(); } desenharJogo(); }
}
function pintarLaranjas(j) {
  const tela = $("laranjas"); if (!tela) return; const c = tela.getContext("2d"), k = tela.width / 320; c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingEnabled = false;
  c.fillStyle = "#CFEAF7"; c.fillRect(0, 0, 320, 400); c.fillStyle = "#FFFFFF"; for (const [x, y] of [[30, 50], [190, 30], [120, 110], [250, 150]]) { c.fillRect(x, y, 48, 10); c.fillRect(x + 10, y - 8, 26, 8); }
  c.fillStyle = "#8CCB6E"; c.fillRect(0, 366, 320, 34); c.fillStyle = "#6FB152"; for (let x = 0; x < 320; x += 20) c.fillRect(x, 366, 10, 5);
  for (const f of j.frutas) { const {c: cor, s} = FRUTA[f.t], x = Math.round(f.x), y = Math.round(f.y); c.fillStyle = "#2A2025"; c.fillRect(x - 9, y - 12, 18, 24); c.fillRect(x - 12, y - 9, 24, 18); c.fillStyle = cor; c.fillRect(x - 7, y - 10, 14, 20); c.fillRect(x - 10, y - 7, 20, 14); c.fillStyle = s; c.fillRect(x - 7, y + 5, 14, 5); if (f.t !== "pedra") { c.fillStyle = "#56993F"; c.fillRect(x, y - 15, 7, 4); } c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(x - 6, y - 6, 4, 4); }
  const tr = j.treme ? Math.sin(j.treme * 60) * 4 : 0; if (IMG_BICHOS.complete && IMG_BICHOS.naturalWidth) c.drawImage(IMG_BICHOS, BICHOS.indexOf(j.quem) * 18, 0, 18, 18, Math.round(j.x - 32 + tr), 312, 64, 64);
  c.font = "700 18px sans-serif"; c.textAlign = "center"; for (const t of j.textos) { c.fillStyle = t.t[0] === "+" ? "#2F6424" : "#A3324A"; c.fillText(t.t, t.x, t.y); }
}
function desenharLaranjas() {
  const j = jogo, rec = Math.max(contaDe(eu).rec, j.pontos), topo = `<div class="jogo-topo"><h1 style="font-size:1.5rem">Chuva de laranjas</h1><button class="bt-texto" data-acao="parar-jogo">Sair</button></div>`;
  if (j.acabou) {
    const vale = contaDe(eu).vale, dela = temDupla() ? contaDe(outra()).rec : 0;
    $("jogo").innerHTML = `${topo}<div class="cartao resultado"><div class="turma certo">${personagem(j.quem, String(j.pontos))}</div><h2 tabindex="-1" id="jogo-fim">${j.recorde ? "Recorde novo!" : `Você fez ${j.pontos} pontos`}</h2><p class="num">Seu recorde: ${rec}${dela ? `. O de ${esc(nome(outra()))}: ${dela}` : ""}</p><div class="checks">${vale ? `<button class="bt bt-cheio" data-acao="premio">Jogar de novo (${vale})</button>` : ""}<button class="bt bt-leve" data-acao="parar-jogo">Voltar às palavras</button></div>${vale ? "" : `<p class="suave peq">Acerte 100% de um exercício para ganhar outra partida.</p>`}</div>`;
    $("jogo-fim").focus({preventScroll: true}); return;
  }
  $("jogo").innerHTML = `${topo}<p class="contagem lar-placar num"><span><b id="lar-pontos">${j.pontos}</b> pontos</span><span><b id="lar-tempo">${Math.ceil(j.falta)}</b> segundos</span></p><canvas id="laranjas" width="640" height="800" role="img" aria-label="Arraste para os lados ou use as setas para pegar as laranjas"></canvas><p class="suave peq" style="margin-top:8px">Arraste o dedo para pegar as laranjas. A dourada vale 3. Fuja das pedras.</p>`;
}
{ const mira = e => { const t = $("laranjas"); if (jogo?.tipo !== "laranjas" || !t) return; const r = t.getBoundingClientRect(); jogo.alvo = Math.max(24, Math.min(296, (e.clientX - r.left) / r.width * 320)); };
  $("jogo").addEventListener("pointerdown", e => { if (e.target.id === "laranjas") { mira(e); e.target.setPointerCapture?.(e.pointerId); } }); $("jogo").addEventListener("pointermove", e => { if (e.target.id === "laranjas") mira(e); });
  document.addEventListener("keydown", e => { if (jogo?.tipo === "laranjas" && !jogo.acabou && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); jogo.alvo = Math.max(24, Math.min(296, jogo.alvo + (e.key === "ArrowLeft" ? -45 : 45))); } }); }
