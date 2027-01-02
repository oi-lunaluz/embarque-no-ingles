"use strict";
/* ---------- cenas de séries ----------
   Quatro passos: assistir, escolher a palavra, escrever e falar. O vídeo fica parado no lugar e só a parte de baixo muda.
   aula:cena-<id>:eu {ok, em} */
let cena_ = null;
const cenaFeita = (id, p = eu) => !!itens[`aula:cena-${id}:${p}`]?.ok, alvoCena = c => c.frase.match(/\[(.+)\]/)[1], textoCena = c => c.frase.replace(/[\[\]]/g, "");
const legendaCena = (c, tapada) => `<p class="cena-legenda" lang="en">${esc(c.frase).replace(/\[(.+)\]/, tapada ? `<span class="falta"><span class="so-leitor">palavra que falta</span></span>` : "<mark>$1</mark>")}</p>`;
function desenharCenas() {
  $("cenas-lista").innerHTML = CENAS.map(c => `<button type="button" class="cena-item" data-acao="abrir-cena" data-id="${c.id}" id="cena-${c.id}"><img src="https://i.ytimg.com/vi/${c.v}/mqdefault.jpg" alt="" loading="lazy" width="112" height="63"><span><b>${esc(c.serie)}</b><span class="suave peq">${esc(c.t)}</span><span class="peq forte">${cenaFeita(c.id) ? `✓ Você aprendeu <span lang="en">${esc(alvoCena(c))}</span>` : `${c.tipo}, ${c.ate - c.de} segundos`}</span></span></button>`).join("");
}
function tocarCena() {
  const c = cena_.c; pararVoz();
  $("cena-video").innerHTML = `<iframe title="Cena de ${esc(c.serie)}" src="https://www.youtube.com/embed/${c.v}?start=${c.de}&end=${c.ate}&autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}
const pausarCena = () => $("cena-video").querySelector("iframe")?.contentWindow?.postMessage(JSON.stringify({event: "command", func: "pauseVideo", args: []}), "https://www.youtube.com");
function abrirCena(id) { const c = CENAS.find(x => x.id === id); cena_ = {c, passo: 0, ops: embaralhar([alvoCena(c), ...c.outras]), quem: sortearQuem()}; $("cena-titulo").textContent = c.serie; $("cena-yt").href = `https://www.youtube.com/watch?v=${c.v}&t=${c.de}s`; $("cena-canal").textContent = c.canal; desenharCena(); if (!$("cena-janela").open) $("cena-janela").showModal(); $("cena-janela").scrollTop = 0; tocarCena(); }
const PASSOS_CENA = ["Assista e repare na palavra", "Qual palavra completa?", "Agora escreva", "Fale a frase"];
function desenharCena() {
  const s = cena_, c = s.c, r = s.r, alvo = alvoCena(c), certo = r?.tipo === "certo", adiante = t => `<button class="bt bt-cheio" data-acao="cena-adiante" id="cena-adiante">${t}</button>`, volta = (titulo, extra = "") => `<div class="volta com-cena ${certo ? "certo" : r.tipo === "quase" ? "" : "errado"}" role="status"><div><b>${titulo}</b>${extra}</div>${cena(certo ? "certo" : "errado", r.frase, s.quem)}</div>`;
  const topo = `<p class="contagem num">${s.passo < 4 ? `<b>Passo ${s.passo + 1}</b> de 4. ${PASSOS_CENA[s.passo]}` : "Cena completa"}</p>`, denovo = `<button class="bt bt-leve" data-acao="cena-rever" id="cena-rever">Ver de novo</button>`;
  let h = "";
  if (s.passo === 0) h = `${legendaCena(c)}<p class="suave">${esc(c.pt)}</p><div class="cena-nota"><b>${c.tipo}: <span lang="en">${esc(alvo)}</span></b><p>${esc(maiusc(c.pal))}. ${esc(c.nota)}</p></div><div class="dupla">${denovo}${adiante("Praticar")}</div>`;
  if (s.passo === 1) h = `${legendaCena(c, !certo)}<p class="suave">${esc(c.pt)}</p><div class="cena-ops" lang="en">${s.ops.map((o, i) => `<button class="bt bt-leve ${r && o === alvo && certo ? "foi" : r?.dado === o && !certo ? "nao-foi" : ""}" data-acao="cena-escolher" data-id="${i}" id="cena-op-${i}" ${certo ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>${r ? volta(certo ? "✓ Isso!" : "Não é essa. Ouça de novo.") : ""}<div class="dupla">${denovo}${certo ? adiante("Continuar") : "<span></span>"}</div>`;
  if (s.passo === 2) h = `${legendaCena(c, !r)}<p class="suave">${esc(c.pt)}</p>${r ? volta(certo ? "✓ Isso!" : r.tipo === "quase" ? "Quase!" : "Ainda não.", certo ? "" : `<p>${r.dado ? `Você escreveu <b lang="en">${esc(r.dado)}</b>. ` : ""}O certo é <b lang="en">${esc(alvo)}</b>.</p>`) : `<form id="cena-form" novalidate><label class="rotulo">A parte que falta<input class="campo" id="cena-campo" lang="en" maxlength="40" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label><button class="bt bt-cheio" style="margin-top:10px;width:100%">Conferir</button></form>`}<div class="dupla">${denovo}${r ? certo ? adiante("Continuar") : `<button class="bt bt-cheio" data-acao="cena-tentar" id="cena-tentar">Tentar de novo</button>` : "<span></span>"}</div>`;
  if (s.passo === 3) h = `${legendaCena(c)}<p class="suave">${esc(c.pt)}</p>${podeFalar ? certo ? "" : `<div class="fala cena-fala"><button class="mic${s.ouvindo ? " ouvindo" : ""}" data-acao="cena-falar" id="cena-mic" aria-label="${s.ouvindo ? "Terminei de falar" : "Falar"}">${MIC}</button><p class="suave" id="cena-diz" aria-live="polite">${s.ouvindo ? "Estou ouvindo, pode falar" : esc(s.aviso || (r ? "Toque para tentar de novo" : "Toque e imite a cena"))}</p></div>` : `<p>Este navegador não reconhece voz. Fale em voz alta junto com a cena e siga.</p>`}${r ? volta(certo ? "✓ Deu para entender bem!" : r.tipo === "quase" ? "Quase! Faltou um pedaço." : "Ainda não entendi essa.", `<p>Eu entendi: <b lang="en">${esc(r.dito)}</b></p>`) : ""}<div class="dupla">${denovo}${certo || !podeFalar ? adiante("Terminar") : `<button class="bt bt-leve" data-acao="cena-adiante" id="cena-adiante">Pular</button>`}</div>`;
  if (s.passo === 4) { const prox = CENAS.find(x => !cenaFeita(x.id)); h = `<h2 tabindex="-1" id="cena-fim">Você aprendeu <span lang="en">${esc(alvo)}</span></h2><p>${esc(maiusc(c.pal))}. Já está no seu caderno e volta nos exercícios.</p><div class="dupla"><button class="bt bt-leve" data-acao="fechar-cena" id="cena-sair">Voltar às séries</button>${prox ? `<button class="bt bt-cheio" data-acao="abrir-cena" data-id="${prox.id}" id="cena-proxima">Próxima cena</button>` : `<button class="bt bt-cheio" data-acao="abrir-cena" data-id="${c.id}" id="cena-proxima">Repetir esta</button>`}</div>`; }
  $("cena-corpo").innerHTML = topo + h;
}
function julgarCena(r) { const s = cena_; r.frase = zoar(r.tipo === "certo" ? "certo" : r.vazio ? "vazio" : r.tipo === "quase" ? "quase" : s.passo === 3 ? "fala" : "errado"); s.r = r; if (r.tipo === "certo") confetinho(); desenharCena(); $("cena-janela").scrollTo({top: 9999, behavior: "smooth"}); }
$("cena-corpo").addEventListener("submit", e => { e.preventDefault(); const dado = $("cena-campo").value.trim(), a = limpo(dado), b = limpo(alvoCena(cena_.c)); julgarCena({dado, vazio: !a, tipo: a === b ? "certo" : a && distancia(a, b) <= (b.length > 5 ? 2 : 1) ? "quase" : "errado"}); });
$("cena-janela").addEventListener("close", () => { pararVoz(); $("cena-video").innerHTML = $("cena-corpo").innerHTML = ""; cena_ = null; });
const ACOES_CENA = {
  "abrir-cena": abrirCena, "fechar-cena": () => $("cena-janela").close(), "cena-rever": () => { if (cena_.ouvindo) { cena_.ouvindo = false; desenharCena(); } tocarCena(); $("cena-janela").scrollTo({top: 0}); },
  "cena-tentar": () => { cena_.r = null; desenharCena(); $("cena-campo").focus(); },
  "cena-escolher": i => { const dado = cena_.ops[i]; julgarCena({dado, tipo: dado === alvoCena(cena_.c) ? "certo" : "errado"}); },
  "cena-adiante": () => {
    const s = cena_, c = s.c; pararVoz(); Object.assign(s, {passo: s.passo + 1, r: null, ouvindo: false, aviso: "", quem: sortearQuem()});
    if (s.passo === 4) { pausarCena(); por(`aula:cena-${c.id}:${eu}`, {ok: true, em: hoje()}); if (!minhaPalavra(alvoCena(c))) guardarPalavra({en: alvoCena(c), pt: c.pal, ex: textoCena(c), a: c.a}); confete(); }
    desenharCena(); $("cena-janela").scrollTo({top: 0}); if (s.passo === 1 || s.passo === 2) tocarCena(); if (s.passo === 4) $("cena-fim").focus({preventScroll: true});
  },
  "cena-falar": () => {
    const s = cena_; if (escuta) { try { escuta.stop(); } catch {} return; } pausarCena(); s.r = null; s.aviso = ""; s.ouvindo = true; desenharCena();
    escutar("en-US", 10, (ditos, erro) => { if (cena_ !== s || s.passo !== 3) return; s.ouvindo = false; if (!ditos.length) { s.aviso = ERRO_VOZ[erro] || "Não ouvi nada. Fale assim que a cor mudar."; return desenharCena(); } julgarCena(avaliarIngles(textoCena(s.c), ditos)); }, t => { if ($("cena-diz")) $("cena-diz").textContent = `“${t}”`; });
  }
};
