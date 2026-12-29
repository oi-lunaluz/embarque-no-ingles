"use strict";
/* ---------- tocar numa palavra da frase ----------
   Toda frase em inglês vira um conjunto de palavras tocáveis: significado, pronúncia e guardar no caderno.
   O dicionário mora aqui no site; nada é enviado para fora. */
const reta = t => String(t).replace(/[’‘]/g, "'"), RE_PALAVRA = /[A-Za-zÀ-ÿ]+(?:[’'-][A-Za-zÀ-ÿ]+)*/g;
function significado(palavra) {
  const w = reta(palavra).toLowerCase(), tem = x => Object.hasOwn(DICIO, x) ? DICIO[x] : null;
  if (tem(w)) return {pt: tem(w)};
  const meu = minhaPalavra(w) || TRILHA.flatMap(x => x.palavras).find(x => x.en.toLowerCase() === w); if (meu?.pt) return {pt: meu.pt};
  /* plural, passado e -ing caem na forma simples */
  const formas = [[/'s$/, ""], [/ies$/, "y"], [/es$/, ""], [/s$/, ""], [/ied$/, "y"], [/ed$/, ""], [/ed$/, "e"], [/(.)\1ed$/, "$1"], [/ing$/, ""], [/ing$/, "e"], [/(.)\1ing$/, "$1"], [/ly$/, ""], [/er$/, ""], [/est$/, ""]];
  for (const [r, t] of formas) { if (!r.test(w)) continue; const b = w.replace(r, t); if (b.length > 1 && tem(b)) return {pt: tem(b), base: b}; }
  return null;
}
/* a palavra faz parte de uma expressão nesta frase? vale a mais comprida */
function expressaoEm(frase, i, n) {
  let melhor = null;
  const ver = (r, pt) => { for (const m of frase.matchAll(r)) if (m.index <= i && m.index + m[0].length >= i + n && m[0].length > n && m[0].length > (melhor?.en.length || 0)) melhor = {en: m[0], pt}; };
  EXPRESSOES.forEach(([r, pt]) => ver(r, pt));
  for (const w of [...TRILHA.flatMap(x => x.palavras), ...VIDEOS.flatMap(v => v.pal), ...palavrasDe(eu)]) if (/[ -]/.test(w.en) && w.pt) ver(new RegExp(`(?<![a-z])${reta(w.en).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "gi"), w.pt);
  return melhor;
}
let frasesPt = null;
function traducaoDaFrase(t) {
  frasesPt ||= new Map([...TRILHA.flatMap(x => [...x.frases, ...x.palavras.map(w => [w.ex, w.exPt])]), ...Object.values(EXEMPLOS), ...CURSO.map(c => c.carta)].filter(x => x[0] && x[1]).map(x => [reta(x[0]), x[1]]));
  return frasesPt.get(t);
}
function marcarFrases(raiz) {
  const l = [...raiz.querySelectorAll?.('[lang="en"]:not([data-frase])') || []]; if (raiz.matches?.('[lang="en"]:not([data-frase])')) l.push(raiz);
  for (const el of l) {
    const ficha = el.closest("#ficha"); if (el.matches("button,input,textarea,.come-vagas") || el.closest("dialog") || (ficha ? !el.closest(".verso") : el.closest("button,a"))) continue;
    el.dataset.frase = ""; const texto = el.textContent; if ((texto.match(RE_PALAVRA) || []).length < 2) continue;
    const nos = [], anda = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (anda.nextNode()) nos.push(anda.currentNode);
    let pos = 0;
    for (const no of nos) {
      const t = no.data, f = document.createDocumentFragment(); let fim = 0;
      for (const m of t.matchAll(RE_PALAVRA)) {
        f.append(t.slice(fim, m.index)); const s = document.createElement("span"); s.className = "pl"; s.textContent = m[0]; s.dataset.i = pos + m.index;
        if (!ficha) { s.tabIndex = 0; s.setAttribute("role", "button"); }
        f.append(s); fim = m.index + m[0].length;
      }
      f.append(t.slice(fim)); pos += t.length; no.replaceWith(f);
    }
  }
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && marcarFrases(n)))).observe($("conteudo"), {childList: true, subtree: true});

function dizer(t, ritmo) { if (!podeOuvir) return avisar("Este navegador não tem voz em inglês."); const f = new SpeechSynthesisUtterance(t); f.lang = "en-US"; f.rate = ritmo; speechSynthesis.cancel(); speechSynthesis.speak(f); }
let palavraAberta = null;
function fecharPalavra(foco) { if (!palavraAberta) return; const {s} = palavraAberta; s.classList.remove("aberta"); $("balao").hidden = true; palavraAberta = null; if (foco) s.focus?.({preventScroll: true}); }
function abrirPalavra(s) {
  if (palavraAberta?.s === s) return fecharPalavra(); fecharPalavra();
  const el = s.closest("[data-frase]"), cru = reta(el.textContent), i = +s.dataset.i, en = reta(s.textContent), sig = significado(en), ex = expressaoEm(cru, i, en.length);
  /* só a oração tocada; com lacuna, a frase não é lida, para não estragar o exercício */
  const lacuna = el.querySelector(".lacuna,span:not(.pl)"), partes = [...cru.matchAll(/[^.!?…\n]+[.!?…]*/g)], frase = traducaoDaFrase(cru.trim()) ? cru.trim() : (partes.find(m => m.index <= i && m.index + m[0].length > i)?.[0] || cru).trim(), pt = traducaoDaFrase(frase);
  const ctx = lacuna ? "" : frase.slice(0, 160), guarda = sig && {en: en === "I" ? en : (sig.base || en.toLowerCase()).replace(/^i'/, "I'"), pt: sig.pt, ex: ctx}, guardaEx = ex && {en: ex.en.toLowerCase().replace(/\bi\b/g, "I"), pt: ex.pt, ex: ctx};
  if ("dicaPl" in document.documentElement.dataset) { delete document.documentElement.dataset.dicaPl; try { localStorage.setItem("ingles:tocou", "1"); } catch {} }
  palavraAberta = {s, en, frase, guarda, guardaEx}; s.classList.add("aberta");
  const b = $("balao"), botao = (w, q) => { const tenho = minhaPalavra(w.en); return `<button class="bt-texto" data-balao="${q}" ${tenho ? "disabled" : ""}>${tenho ? "✓ Já está nas suas palavras" : `Guardar “${esc(w.en)}” nas minhas palavras`}</button>`; };
  b.innerHTML = `<div class="bl-topo"><b lang="en">${esc(en)}</b><button class="bl-x" data-balao="fechar" aria-label="Fechar">${icone('<path d="M6 6l12 12M18 6 6 18"/>', 20)}</button></div>
    ${sig ? `<p class="bl-pt">${esc(sig.pt)}</p>${sig.base ? `<p class="suave peq">vem de <span lang="en">${esc(sig.base)}</span></p>` : ""}` : `<p class="suave">Essa ainda não está no dicionário.</p><a class="bt-texto bl-fora" href="https://translate.google.com/?sl=en&tl=pt&op=translate&text=${encodeURIComponent(en)}" target="_blank" rel="noopener">Ver no Google Tradutor</a>`}
    <div class="bl-som"><button class="bt bt-cheio" data-balao="ouvir">${SOM} Ouvir</button><button class="bt bt-leve" data-balao="devagar">Devagar</button></div>
    ${ex ? `<div class="bl-parte"><p>Nesta frase faz parte de <b lang="en">${esc(ex.en)}</b>: ${esc(ex.pt)}</p>${botao(guardaEx, "guardar-ex")}</div>` : ""}
    ${lacuna ? "" : `<div class="bl-frase">${pt ? `<p class="suave peq">${esc(pt)}</p>` : ""}<button class="bt-texto" data-balao="frase">Ouvir a frase toda</button></div>`}
${guarda ? botao(guarda, "guardar") : ""}`;
  b.hidden = false; posicionarBalao();
}
function posicionarBalao() {
  const b = $("balao"), r = palavraAberta.s.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, m = 12;
  b.style.left = Math.max(m, Math.min(innerWidth - w - m, r.left + r.width / 2 - w / 2)) + "px";
  b.style.top = Math.max(m, r.bottom + 8 + h <= innerHeight - m ? r.bottom + 8 : r.top - 8 - h >= m ? r.top - 8 - h : innerHeight - h - m) + "px";
}
/* na captura, para a palavra dentro do cartão não virar o cartão */
document.addEventListener("click", e => {
  const s = e.target.closest?.(".pl"), a = e.target.closest?.("[data-balao]");
  if (s) { const f = s.closest("#ficha"); if (f && !f.classList.contains("virada")) return; e.preventDefault(); e.stopPropagation(); return abrirPalavra(s); }
  if (!palavraAberta) return;
  if (!a) { if (!e.target.closest?.("#balao")) fecharPalavra(); return; }
  const {en, frase, guarda, guardaEx} = palavraAberta, anota = w => { guardarPalavra(w); a.disabled = true; a.textContent = "✓ Guardada nas suas palavras"; };
  ({fechar: () => fecharPalavra(true), ouvir: () => dizer(en, .85), devagar: () => dizer(en, .5), frase: () => dizer(frase, .85),
guardar: () => anota(guarda), "guardar-ex": () => anota(guardaEx)})[a.dataset.balao]();
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") fecharPalavra(true); if (e.key === "Enter" && !e.target.closest?.("#balao,.pl")) fecharPalavra(); if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".pl")) { e.preventDefault(); abrirPalavra(e.target); $("balao").querySelector("[data-balao=ouvir]")?.focus(); } });
addEventListener("scroll", () => fecharPalavra(), {passive: true}); addEventListener("resize", () => fecharPalavra());
/* a dica aparece até a primeira palavra tocada */
try { if (!localStorage.getItem("ingles:tocou")) document.documentElement.dataset.dicaPl = ""; } catch {}
