"use strict";
/* ---------- escrever com ajuda que vai sumindo ----------
   1ª vez: as primeiras letras já vêm prontas. Acertou: na próxima, sem ajuda. Errou: volta com o que ela acertou pronto e só o que errou em branco.
   aula:escrita-<palavra>:<pessoa> {f: erros seguidos, m: "no big ____" ou "" (sem ajuda), l: ajuda leve} */
const chaveEscrita = w => `aula:escrita-${resumir(limpo(w.en))}:${eu}`;
const semAcento = c => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0] || c, plano = t => [...reta(t).toLowerCase()].map(semAcento).join("");
const ehLetra = c => /[a-z0-9]/.test(semAcento(c.toLowerCase()));
const pedacos = t => [...t.matchAll(/[^\s-]+/g)].map(m => ({t: m[0], i: m.index}));        // palavras, com a posição de cada uma
/* mostra = posições que já vêm prontas; nunca entrega tudo */
function mascara(certa, mostra) {
  const c = [...certa], vagas = c.map((x, i) => i).filter(i => ehLetra(c[i]) && !mostra.has(i));
  return vagas.length ? c.map((x, i) => vagas.includes(i) ? "_" : x).join("") : "";
}
/* quais letras de uma palavra entregar: a primeira, uma do meio, uma perto do fim... sempre sobram pelo menos duas (ou uma, nas bem curtas) */
function letrasDe(p, n) {
  const pos = [...p.t].map((c, k) => k).filter(k => ehLetra(p.t[k])), t = pos.length, max = Math.max(0, t - (t > 3 ? 2 : 1)), ordem = [0, t >> 1, t - 2, 1, (t >> 1) + 1, 2];
  return [...new Set(ordem.filter(k => k >= 0 && k < t))].slice(0, Math.min(n, max)).map(k => p.i + pos[k]);
}
function mascaraNova(certa) {
  const ps = pedacos(certa), mostra = new Set();
  ps.forEach((p, k) => { const t = [...p.t].filter(ehLetra).length, n = ps.length > 1 && t <= 2 ? t : k ? 1 : t < 4 ? 1 : t < 9 ? 2 : 3; for (let q = 0, d = 0; q < p.t.length && d < n; q++) if (ehLetra(p.t[q])) { mostra.add(p.i + q); d++; } });
  return mascara(certa, mostra);
}
/* compara letra por letra: [o que escreveu, o certo], com "" onde faltou ou sobrou */
function alinhar(a, b) {
  const x = [...a], y = [...b], px = [...plano(a)], py = [...plano(b)], igual = (i, j) => px[i] === py[j] || (/[\s-]/.test(px[i]) && /[\s-]/.test(py[j])), d = Array.from({length: x.length + 1}, (_, i) => Array.from({length: y.length + 1}, (_, j) => i && j ? 0 : i + j));
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (igual(i - 1, j - 1) ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
  const r = []; let i = x.length, j = y.length;
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + (igual(i - 1, j - 1) ? 0 : 1)) { i--; j--; r.unshift({a: x[i], b: y[j], ok: igual(i, j), j}); }
    else if (j && d[i][j] === d[i][j - 1] + 1) { j--; r.unshift({a: "", b: y[j], ok: false, j}); }
    else { i--; r.unshift({a: x[i], b: "", ok: false, j}); }
  }
  r.custo = d[x.length][y.length]; return r;
}
/* primeiro casa palavra com palavra, depois letra com letra: "no big idea" só marca o "idea" */
function comparar(dado, certa) {
  let a = reta(dado).trim().replace(/\s+/g, " "); const art = /^(to|the|a|an) /i, ca = art.exec(certa), da = art.exec(a);
  if (da && !ca) a = a.slice(da[0].length); if (ca && !da) a = ca[0] + a;
  const A = pedacos(a), B = pedacos(certa), junto = t => plano(t).replace(/[^a-z0-9]/g, "");
  if (junto(a) === junto(certa) || B.length === 1 && A.length === 1) return [{l: alinhar(a, certa)}];
  const c = Array.from({length: A.length + 1}, (_, i) => Array.from({length: B.length + 1}, (_, j) => i ? j ? 0 : A.slice(0, i).reduce((s, p) => s + p.t.length, 0) : B.slice(0, j).reduce((s, p) => s + p.t.length, 0))), par = (i, j) => alinhar(A[i - 1].t, B[j - 1].t);
  for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) c[i][j] = Math.min(c[i - 1][j - 1] + par(i, j).custo, c[i - 1][j] + A[i - 1].t.length, c[i][j - 1] + B[j - 1].t.length);
  const r = []; let i = A.length, j = B.length;
  while (i || j) {
    if (i && j && c[i][j] === c[i - 1][j - 1] + par(i, j).custo) { r.unshift({p: B[j - 1], l: par(i, j)}); i--; j--; }
    else if (j && c[i][j] === c[i][j - 1] + B[j - 1].t.length) { j--; r.unshift({p: B[j], l: alinhar("", B[j].t)}); }
    else { i--; r.unshift({p: null, l: alinhar(A[i].t, "")}); }
  }
  return r;
}
/* depois do erro: o que estava certo fica pronto, o que errou ela escreve. A cada novo erro, uma letra a mais */
function mascaraDoErro(certa, dado, f) {
  const ps = pedacos(certa), mostra = new Set(), dif = limpo(dado) ? comparar(dado, certa) : [], certas = new Set(dif.filter(g => g.p && g.l.every(x => x.ok)).map(g => g.p.i));
  for (const p of ps) {
    if (certas.has(p.i)) { for (let k = 0; k < p.t.length; k++) mostra.add(p.i + k); continue; }
    const letras = [...p.t].filter(ehLetra).length; if (ps.length > 1 && letras <= 2 && !certas.size) { for (let k = 0; k < p.t.length; k++) mostra.add(p.i + k); continue; }
    const l = ps.length === 1 && dif.length === 1 ? dif[0].l : dif.find(g => g.p?.i === p.i)?.l, boas = l ? l.filter(x => x.b && x.ok).length : 0;
    if (l && boas / letras >= .6 && (!certas.size || f > 1)) {      // quase toda certa: em branco fica o trecho errado e, nas maiores, as vizinhas
      const erradas = new Set(); l.forEach((x, k) => { if (!x.ok) for (const v of letras < 5 || f > 2 ? [k] : [k - 1, k, k + 1]) if (l[v]?.b) erradas.add(l[v].j); });
      if (erradas.size) { [...p.t].forEach((c, k) => { if (!erradas.has(k)) mostra.add(p.i + k); }); continue; }
    }
    letrasDe(p, certas.size ? f - 1 : f + 1).forEach(k => mostra.add(k));
  }
  return mascara(certa, mostra) || mascaraNova(certa);
}
const serve = (m, certa) => m && m.length === certa.length && [...m].every((c, i) => c === "_" || c.toLowerCase() === certa[i].toLowerCase());
/* a ajuda desta pergunta, ou null para escrever do zero */
function ajudaPara(w, certa) {
  const s = itens[chaveEscrita(w)]; if (!s) return w.n >= 4 ? null : {m: mascaraNova(certa), nota: "Primeira vez escrevendo esta: comecei para você."};
  if (!s.m) return null;
  const leve = () => { return mascara(certa, new Set(pedacos(certa).flatMap(p => letrasDe(p, 1)))); };
  return s.l ? {m: leve(), nota: "Está melhorando: agora só o comecinho."} : {m: serve(s.m, certa) ? s.m : mascaraDoErro(certa, "", s.f || 1), nota: "Coloquei umas letras para ajudar. Escreva só o que falta."};
}
function anotarEscrita(w, certa, dado, certo) {
  const k = chaveEscrita(w), s = itens[k] || {f: 0, m: ""};
  if (certo) { if (s.f >= 2 && s.m && !s.l) por(k, {f: 1, m: "_", l: 1}); else if (!itens[k] || s.m || s.f) por(k, {f: 0, m: ""}); }
  else { const f = Math.min(5, (s.f || 0) + 1); por(k, {f, m: mascaraDoErro(certa, dado, f)}); }
  return itens[k];
}
const soVagas = t => [...plano(t)].filter(c => /[a-z0-9]/.test(c));
/* junta as letras prontas com as digitadas; quem escrever a palavra inteira também acerta */
function montar(m, certa, digitado) {
  if (limpo(digitado) === limpo(certa)) return digitado.trim(); const d = soVagas(digitado), n = [...m].filter(c => c === "_").length;
  if (d.length > n) return soVagas(certa).join("").endsWith(d.join("")) ? certa : digitado.trim();
  return [...m].map(c => c === "_" ? d.shift() || "" : c).join("");
}
function casasHtml(m, digitado = "") {
  const d = soVagas(digitado); let vez = false;
  return m.split(/(?<=[\s-])/).map(p => `<span class="cs-palavra">${[...p].map(c => { if (c === " ") return ""; if (c !== "_") return `<i class="dada">${esc(c)}</i>`; const x = d.shift(); if (x) return `<i>${esc(x)}</i>`; const v = !vez; vez = true; return `<i class="${v ? "vez" : ""}"></i>`; }).join("")}</span>`).join("");
}
const campoCasas = (dica, certa) => `<p class="suave peq casas-nota">${dica.nota}</p><div class="casas" style="--t:${Math.max(...pedacos(certa).map(p => p.t.length))}"><div id="casas" lang="en" data-frase aria-hidden="true">${casasHtml(dica.m)}</div><input id="jogo-r" lang="en" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Escreva as ${[...dica.m].filter(c => c === "_").length} letras que faltam. ${esc([...dica.m].map(c => c === "_" ? "vazio" : c === " " ? "espaço" : c).join(" "))}"></div>`;
$("jogo").addEventListener("input", e => { const w = jogo?.fila?.[jogo.i]; if (e.target.id === "jogo-r" && w?.dica && $("casas")) $("casas").innerHTML = casasHtml(w.dica.m, e.target.value); });
/* onde errou: em cima o que escreveu, embaixo o certo */
function mostrarErro(dado, certa) {
  if (!limpo(dado)) return `<p class="certa-grande" lang="en">${esc(certa)}</p>`;
  const g = comparar(dado, certa), cel = x => `<span class="${x.ok ? "" : "dif"}"><i class="${x.ok ? "" : x.a ? "ruim" : "faltou"}">${x.a === " " ? "␣" : esc(x.a)}</i><i class="${x.ok ? "" : x.b ? "boa" : "nada"}">${x.b === " " ? "␣" : esc(x.b)}</i></span>`, ops = [];
  for (const {p, l} of g) {
    const ruins = l.filter(x => !x.ok); if (!ruins.length) continue; const antes = ops.length, inteira = l.map(x => x.b).join(""), escrita = l.map(x => x.a).join("");
    if (!escrita) ops.push(`faltou “${esc(inteira)}”`); else if (!inteira) ops.push(`sobrou “${esc(escrita)}”`); else if (ruins.length > 2 && ruins.length > l.length / 2) ops.push(`você escreveu “${esc(escrita)}”, o certo é “${esc(inteira)}”`);
    else for (const x of ruins) { const k = l.indexOf(x), y = l[k + 1], z = l[k - 1], troca = (p, q) => p && q && !p.ok && !q.ok && p.a && q.a && plano(p.a) === plano(q.b) && plano(p.b) === plano(q.a); if (troca(z, x)) continue; if (troca(x, y)) { ops.push(`“${esc(x.b)}” e “${esc(y.b)}” trocados de lugar`); continue; } if (x.b === "'" && !x.a) { ops.push("faltou o apóstrofo (')"); continue; } const onde = l.length > 2 ? k === 0 ? " no começo" : k === l.length - 1 ? " no final" : "" : ""; ops.push(x.a && x.b ? `${x.b === " " ? "espaço" : `“${esc(x.b)}”`} no lugar de “${esc(x.a)}”${onde}` : x.b ? x.b === " " ? "faltou o espaço" : `faltou o “${esc(x.b)}”${onde}` : x.a === " " ? "sobrou um espaço" : `sobrou o “${esc(x.a)}”${onde}`); }
    if (g.length > 1 && escrita && inteira && ruins.length <= 2 && ops.length > antes) ops.push(`em “${esc(inteira)}” ` + ops.splice(antes).slice(0, 2).join(" e "));
  }
  return `<div class="erro-caixa"><p class="erro-diz">${maiusc(ops.slice(0, 3).join("; "))}${ops.length > 3 ? "..." : ""}.</p><div class="erro-linhas" lang="en" data-frase aria-hidden="true">${g.map(({l}) => `<span class="erro-palavra">${l.map(cel).join("")}</span>`).join("")}</div><p class="peq erro-leg">Em cima, o que você escreveu. Embaixo, o certo.</p></div>`;
}
const proximaVez = m => m ? `<p class="peq proxima">Na próxima, você só completa: <b lang="en" data-frase>${m.split(" ").map(p => `<span style="white-space:nowrap">${esc(p.replace(/_/g, "_\u2009"))}</span>`).join("\u2002 ")}</b></p>` : "";
