"use strict";
/* ---------- caça-palavras ----------
   A pista é uma frase com um espaço; a palavra que completa está escondida nas letras.
   Marca arrastando o dedo ou tocando na primeira e na última letra. */
const MARCAS = ["#F9DC6B", "#F7B4C2", "#A9D8F5", "#B7DFA4", "#CDB9F3", "#F9C08F", "#9FE0D6", "#E3D3B8"];
const soLetras = t => t.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
const cabeNoCaca = w => { const n = soLetras(w.en).length; return n >= 3 && n <= 10; };
const paraCaca = () => { const v = new Set(); return praticaveis().flat().filter(w => cabeNoCaca(w) && !v.has(soLetras(w.en)) && v.add(soLetras(w.en))); };
function montarGrade(palavras) {
  for (let lado = Math.max(8, ...palavras.map(p => p.length)); lado < 13; lado++) for (let t = 0; t < 60; t++) {
    const g = Array(lado * lado).fill(""); let ok = true;
    for (const p of [...palavras].sort((a, b) => b.length - a.length)) {
      let pos = null;
      for (let k = 0; k < 120 && !pos; k++) {
        const [dx, dy] = [[1, 0], [0, 1], [1, 1]][Math.floor(Math.random() * 3)], x = Math.floor(Math.random() * (lado - dx * (p.length - 1))), y = Math.floor(Math.random() * (lado - dy * (p.length - 1)));
        const c = [...p].map((_, i) => (y + dy * i) * lado + x + dx * i); if (c.every((q, i) => !g[q] || g[q] === p[i])) pos = c;
      }
      if (!pos) { ok = false; break; } pos.forEach((q, i) => g[q] = p[i]);
    }
    if (ok) return {lado, letras: g.map(l => l || "aeiourstlnmdcbpghfwyk"[Math.floor(Math.random() * 21)])};
  }
}
function comecarCaca(lista) {
  const fila = (lista || embaralhar(paraCaca().slice(0, 12)).slice(0, 6)).map(w => comLacuna(w) || {...w}); if (!fila.length) return;
  jogo = {tipo: "caca", fila, ...montarGrade(fila.map(w => soLetras(w.en))), achou: {}, dica: {}, pista: 0, ini: null, i: 0, certos: 0, erradas: [], novas: [], total: fila.length};
  desenharJogo(); scrollTo(0, 0);
}
/* onde a palavra está, procurando nas mesmas direções em que ela pode ter sido escondida */
function acharNaGrade(p) {
  const {lado, letras} = jogo; for (let q = 0; q < letras.length; q++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) { const x = q % lado + dx * (p.length - 1), y = Math.floor(q / lado) + dy * (p.length - 1); if (x < lado && y < lado) { const c = [...p].map((_, i) => q + i * (dy * lado + dx)); if (c.every((z, i) => letras[z] === p[i])) return c; } } return [];
}
function linhaEntre(a, b) {
  const l = jogo.lado, x = a % l, y = Math.floor(a / l), dx = b % l - x, dy = Math.floor(b / l) - y, n = Math.max(Math.abs(dx), Math.abs(dy)); if (!n) return [a];
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null; return Array.from({length: n + 1}, (_, i) => (y + Math.sign(dy) * i) * l + x + Math.sign(dx) * i);
}
function desenharCaca(topo) {
  const j = jogo, w = j.fila[j.pista], feitas = Object.keys(j.achou).length, cor = {}, n = soLetras(w.en).length;
  Object.entries(j.achou).forEach(([k, c]) => c.forEach(q => cor[q] = MARCAS[k % MARCAS.length]));
  $("jogo").innerHTML = `${topo}<p class="contagem num" id="conta"><b>${feitas} de ${j.total}</b> palavras encontradas</p>
    <div class="cartao caca-pista"><button data-acao="pista" data-id="-1" aria-label="Pista anterior">${icone('<path d="m15 5-7 7 7 7"/>')}</button><div aria-live="polite">${w.frase ? `<p class="caca-frase" lang="en">${esc(w.antes)}<span class="lacuna" aria-label="palavra que falta"></span>${esc(w.depois)}</p><p class="suave">${esc(w.frasePt)}</p>` : `<p class="caca-frase">${esc(w.pt)}</p><p class="suave">Como é em inglês?</p>`}<p class="peq suave num">${w.frase && w.pt !== w.frasePt ? `${esc(w.pt)}, ` : ""}${n} letras</p></div><button data-acao="pista" data-id="1" aria-label="Próxima pista">${icone('<path d="m9 5 7 7-7 7"/>')}</button></div>
    <div class="caca" id="caca" style="--lado:${j.lado}">${j.letras.map((l, q) => `<button data-q="${q}" lang="en" class="${j.dica[j.pista] === q ? "dica-l" : ""}${j.ini === q ? " sel" : ""}" ${cor[q] ? `style="background:${cor[q]}"` : ""}>${l.toUpperCase()}</button>`).join("")}</div>
    <p class="suave peq" id="caca-ajuda" style="margin-top:10px">${j.ini !== null ? "Agora toque na última letra." : "Arraste o dedo sobre a palavra, ou toque na primeira e na última letra."}</p>
    <div class="checks" style="margin-top:10px"><button class="bt bt-leve" data-acao="dica-caca" id="dica-caca">${j.dica[j.pista] === undefined ? "Mostrar a primeira letra" : "Mostrar a palavra"}</button></div>
    ${feitas ? `<ul class="caca-achadas">${Object.keys(j.achou).map(k => { const x = j.fila[k]; return `<li><button data-acao="ouvir" data-id="${esc(x.en)}" style="background:${MARCAS[k % MARCAS.length]}"><b lang="en">${esc(x.en)}</b> ${esc(x.pt)}</button></li>`; }).join("")}</ul>` : ""}`;
}
function achouPalavra(k, casas, mostrada) {
  const j = jogo, w = j.fila[k]; j.achou[k] = casas; j.ini = null;
  if (mostrada) j.erradas.push(w); else j.certos++; anotarResposta(w, !mostrada); ouvirSePuder(w.en);
  const falta = j.fila.map((_, i) => i).filter(i => !j.achou[i]);
  if (!falta.length) { desenharJogo(); setTimeout(() => { if (jogo === j) { j.fim = true; desenharJogo(); if (!j.erradas.length) confete(); } }, 1100); return; }
  if (j.achou[j.pista]) j.pista = falta.find(i => i > j.pista) ?? falta[0]; desenharJogo();
}
function tentarMarca(a, b) {
  const j = jogo, c = linhaEntre(a, b); j.ini = null; if (c) { const t = c.map(q => j.letras[q]).join(""), inv = [...t].reverse().join(""), k = j.fila.findIndex((w, i) => !j.achou[i] && [t, inv].includes(soLetras(w.en))); if (k >= 0) return achouPalavra(k, c); }
  desenharJogo(); $("caca-ajuda").textContent = "Não é essa. Tente de novo!";
}
{
  let de = null, ate = null; const casaEm = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest("#caca [data-q]"); return b ? +b.dataset.q : null; };
  const pintar = () => { const c = new Set(linhaEntre(de, ate) || [de]); document.querySelectorAll("#caca [data-q]").forEach(b => b.classList.toggle("sel", c.has(+b.dataset.q))); };
  const viva = () => jogo?.tipo === "caca" && !jogo.fim && Object.keys(jogo.achou).length < jogo.total;
  $("jogo").addEventListener("pointerdown", e => { const b = e.target.closest("#caca [data-q]"); if (!b || !viva()) return; b.releasePointerCapture?.(e.pointerId); de = ate = +b.dataset.q; });
  document.addEventListener("pointermove", e => { if (de === null) return; const q = casaEm(e); if (q !== null && q !== ate) { ate = q; pintar(); } });
  document.addEventListener("pointerup", () => { if (de === null) return; const a = de, b = ate; de = null; if (viva() && a !== b) { jogo.arrastou = Date.now(); tentarMarca(a, b); } });
  document.addEventListener("pointercancel", () => { if (de !== null) { de = null; if (viva()) desenharJogo(); } });
  $("jogo").addEventListener("click", e => { const b = e.target.closest("#caca [data-q]"); if (!b || !viva() || Date.now() - (jogo.arrastou || 0) < 350) return; const q = +b.dataset.q; if (jogo.ini === null) { jogo.ini = q; desenharJogo(); } else if (jogo.ini === q) { jogo.ini = null; desenharJogo(); } else tentarMarca(jogo.ini, q); });
}
/* criar o jogo com palavras próprias; elas também entram no caderno */
function formCaca() {
  let n = 3; const linha = i => `<div class="caca-linha"><p><b>Palavra ${i + 1}</b></p><label class="rotulo">Em inglês<input class="campo" id="f-cen-${i}" lang="en" maxlength="30" autocomplete="off" autocapitalize="none"></label><label class="rotulo">Em português<input class="campo" id="f-cpt-${i}" maxlength="80" autocomplete="off" autocapitalize="none"></label><label class="rotulo">Frase em inglês com ela, se quiser<input class="campo" id="f-cex-${i}" lang="en" maxlength="160" autocomplete="off"></label></div>`;
  abrirForm("Criar um caça-palavras", `<p class="suave">Escreva as palavras que você quer aprender. Na frase, o jogo esconde a palavra e deixa o espaço.</p><div id="f-caca" style="display:grid;gap:18px">${[0, 1, 2].map(linha).join("")}</div><button type="button" class="bt bt-leve" id="f-mais-uma">Mais uma palavra</button>`, () => {
    const l = [], vistas = new Set();
    for (let i = 0; i < n; i++) {
      const en = $("f-cen-" + i).value.trim(), pt = $("f-cpt-" + i).value.trim(), ex = $("f-cex-" + i).value.trim(); if (!en && !pt && !ex) continue;
      if (!cabeNoCaca({en})) return ["f-cen-" + i, "Use palavras de 3 a 10 letras."]; if (!pt) return ["f-cpt-" + i, "Escreva o que ela quer dizer."];
      if (vistas.has(soLetras(en))) return ["f-cen-" + i, "Essa palavra já está na lista."]; if (ex && !achaNaFrase(en, ex)) return ["f-cex-" + i, `A frase precisa ter “${en}” escrita igual.`];
      vistas.add(soLetras(en)); l.push({en, pt, ex});
    }
    if (l.length < 2) return ["f-cen-0", "Coloque pelo menos duas palavras."];
    porVarios(l.map(w => { const m = minhaPalavra(w.en); return m ? [m.k, dadosPalavra({...m, pt: w.pt, ex: w.ex || m.ex})] : [`aula:palavra-${novoId()}:${eu}`, dadosPalavra(w)]; }));
    comecarCaca(l.map(w => { const m = minhaPalavra(w.en), p = achaNaFrase(w.en, w.ex); return p ? {...m, frase: w.ex, frasePt: w.pt, antes: w.ex.slice(0, p.index), depois: w.ex.slice(p.index + p[0].length)} : m; }));
  }, "Jogar");
  $("f-mais-uma").onclick = () => { $("f-caca").insertAdjacentHTML("beforeend", linha(n)); $("f-cen-" + n).focus(); if (++n === 8) $("f-mais-uma").hidden = true; }; $("f-cen-0").focus();
}
const ACOES_CACA = {
  "criar-caca": formCaca, "pista": d => { const j = jogo; let k = j.pista; do k = (k + +d + j.total) % j.total; while (j.achou[k] && k !== j.pista); j.pista = k; desenharJogo(); },
  "dica-caca": () => { const j = jogo, k = j.pista, c = acharNaGrade(soLetras(j.fila[k].en)); if (j.achou[k]) return; if (j.dica[k] === undefined) { j.dica[k] = c[0]; desenharJogo(); } else achouPalavra(k, c, true); },
};
