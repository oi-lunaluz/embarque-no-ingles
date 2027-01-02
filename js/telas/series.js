"use strict";
/* ---------- séries e desenhos ----------
   aula:serie-<id>:eu {s: "vendo" ou "vi", te: temporada, ep: episódio, em} e, nas que a pessoa adicionou, t (nome) e m (minutos) */
let filtroSerie = "todas";
const chaveSerie = (id, p = eu) => `aula:serie-${id}:${p}`, estadoSerie = (id, p = eu) => itens[chaveSerie(id, p)] || {};
const seriesVisiveis = () => CATALOGO.filter(x => x.tema !== "lgbt" || querTema("lgbt"));
const seriesDe = (p, s) => Object.entries(itens).filter(([k, v]) => k.startsWith("aula:serie-") && k.endsWith(":" + p) && v.s === s).map(([k, v]) => { const id = k.slice(11, -p.length - 1); return {...CATALOGO.find(x => x.id === id), ...v, id}; }).filter(x => x.t).sort((a, b) => (b.em || "").localeCompare(a.em || ""));
const faseDe = n => FASES.findIndex(f => n <= f.ate), deNivel = f => f ? FASES[f - 1].ate + 1 : 1;
/* a primeira que falta da fase da pessoa; acabou a fase, vai para a próxima */
function indicada() { const f = faseDe(nivelDe(eu)), l = seriesVisiveis().filter(x => !estadoSerie(x.id).s); return l.find(x => x.f >= f) || l[0]; }
const fichaSerie = x => [x.tipo === "desenho" ? "Desenho" : x.tipo === "serie" ? "Série" : "", x.m && `${+x.m} min`, x.onde].filter(Boolean).join(", ");
const ondePassa = x => `<a class="bt-texto" href="https://www.justwatch.com/br/busca?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener">Onde passa</a>`;
const nomeSerie = x => `<b>${esc(x.t)}</b>${x.en ? `<span class="suave peq" lang="en" data-frase>${esc(x.en)}</span>` : ""}`;
function cartaoVendo(x) {
  const k = esc(x.id);
  return `<article class="cartao serie-vendo" id="vendo-${k}"><div>${nomeSerie(x)}<span class="suave peq">${esc(fichaSerie(x))}</span></div>
    <div class="serie-ep"><p class="num">Temporada ${x.te || 1}, episódio ${x.ep || 1}</p><button class="bt bt-cheio" data-acao="serie-mais" data-id="${k}" id="mais-ep-${k}">Vi este episódio</button></div>
    <div class="acoes"><button class="bt-texto" data-acao="serie-editar" data-id="${k}" id="ed-serie-${k}">Mudar episódio</button><button class="bt-texto" data-acao="serie-vi" data-id="${k}" id="fim-serie-${k}">Terminei</button><button class="bt-texto" data-acao="serie-tirar" data-id="${k}">Parar</button></div></article>`;
}
function linhaSerie(x) {
  const e = estadoSerie(x.id), d = temDupla() ? estadoSerie(x.id, outra()) : {}, k = x.id;
  return `<li><div>${nomeSerie(x)}<span class="suave peq">${esc(fichaSerie(x))}</span></div><p class="peq">${esc(x.pq)}</p>${d.s ? `<p class="peq">${etiqueta(outra())} ${d.s === "vi" ? "já viu" : "está vendo"}</p>` : ""}
    <div class="acoes">${e.s === "vendo" ? `<span class="serie-selo">Vendo agora</span>` : e.s === "vi" ? `<button class="bt-texto forte" data-acao="serie-tirar" data-id="${k}" id="s-vi-${k}" aria-label="Desmarcar ${esc(x.t)}">✓ Já vi</button><button class="bt-texto" data-acao="serie-ver" data-id="${k}">Ver de novo</button>` : `<button class="bt-texto forte" data-acao="serie-ver" data-id="${k}" id="s-ver-${k}">Começar a ver</button><button class="bt-texto" data-acao="serie-vi" data-id="${k}" id="s-ja-${k}">Já vi</button>`}${ondePassa(x)}</div></li>`;
}
function desenharSeries() {
  desenharCenas();
  const vendo = seriesDe(eu, "vendo"), dela = temDupla() ? seriesDe(outra(), "vendo") : [], i = indicada(), n = nivelDe(eu), minha = faseDe(n), minhasVistas = seriesDe(eu, "vi").filter(x => !CATALOGO.some(y => y.id === x.id));
  $("series-vendo").innerHTML = (vendo.map(cartaoVendo).join("") || `<p class="suave">Nada por enquanto. Comece pela indicação ou adicione a sua.</p>`) + (dela.length ? `<p class="series-dela">${etiqueta(outra())} está vendo ${dela.map(x => `<b>${esc(x.t)}</b> <span class="num">(T${x.te || 1} E${x.ep || 1})</span>`).join(", ")}</p>` : "");
  $("series-indica").innerHTML = i ? `<article class="cartao serie-indica"><p class="suave peq">${i.f === minha ? `Boa para o seu nível ${n}` : i.f > minha ? "Você já viu as do seu nível. Que tal subir um degrau?" : "Ainda falta esta"}</p><h2>${esc(i.t)}</h2><p class="suave peq">${esc([i.en, fichaSerie(i)].filter(Boolean).join(". "))}</p><p>${esc(i.pq)}</p><p class="peq">${esc(FASES[i.f].dica)}</p><div class="checks"><button class="bt bt-cheio" data-acao="serie-ver" data-id="${i.id}" id="indica-ver">Começar a ver</button><button class="bt bt-leve" data-acao="serie-vi" data-id="${i.id}" id="indica-vi">Já vi essa</button></div></article>` : `<p class="vazio">Você já viu todas da lista. Adicione as próximas você!</p>`;
  $("serie-filtros").innerHTML = [["todas", "Tudo"], ["desenho", "Desenhos"], ["serie", "Séries"]].map(([v, t]) => `<button data-fs="${v}" id="fs-${v}" aria-pressed="${v === filtroSerie}">${t}</button>`).join("");
  $("series-fases").innerHTML = FASES.map((f, k) => {
    const l = seriesVisiveis().filter(x => x.f === k && (filtroSerie === "todas" || x.tipo === filtroSerie)), id = "fase-" + k, aberta = abertos.has(id) || k === minha && !abertos.has("x" + id); if (!l.length) return "";
    return `<details class="dia-aula fase-serie" data-det="${id}" ${aberta ? "open" : ""}><summary id="${id}"><b class="num">${k + 1}</b><span><b>${f.t}</b><span class="suave peq num">${k === minha ? "Sua fase agora" : `A partir do nível ${deNivel(k)}`}. Você viu ${l.filter(x => estadoSerie(x.id).s === "vi").length} de ${l.length}</span></span></summary><div class="dia-corpo"><p class="suave peq">${f.dica}</p><ul class="series-lista">${l.map(linhaSerie).join("")}</ul></div></details>`;
  }).join("");
  $("series-minhas").innerHTML = minhasVistas.length ? `<h2 class="sub">Outras que já vi</h2><div class="cartao"><ul class="series-lista">${minhasVistas.map(x => `<li><div>${nomeSerie(x)}</div><div class="acoes"><button class="bt-texto" data-acao="serie-ver" data-id="${esc(x.id)}">Ver de novo</button><button class="bt-texto" data-acao="serie-tirar" data-id="${esc(x.id)}">Tirar da lista</button></div></li>`).join("")}</ul></div>` : "";
}
$("serie-filtros").addEventListener("click", e => { const b = e.target.closest("[data-fs]"); if (b) { filtroSerie = b.dataset.fs; desenhar(); } });
$("series-fases").addEventListener("toggle", e => { const k = e.target.dataset?.det; if (!k) return; abertos.delete(e.target.open ? "x" + k : k); abertos.add(e.target.open ? k : "x" + k); }, true);
const tituloSerie = id => CATALOGO.find(x => x.id === id)?.t || estadoSerie(id).t || "";
const mudarSerie = (id, x) => por(chaveSerie(id), {...estadoSerie(id), ...x, em: hoje()});
function formSerie(id) {
  const x = id ? estadoSerie(id) : {}, minha = !CATALOGO.some(y => y.id === id);
  abrirForm(id ? esc(tituloSerie(id)) : "Adicionar uma série", `${minha ? `<label class="rotulo">Nome da série ou desenho<input class="campo" id="f-serie" maxlength="60" value="${esc(x.t)}" autocomplete="off"></label>` : ""}<div class="duas-col"><label class="rotulo">Temporada<input class="campo num" id="f-te" inputmode="numeric" maxlength="2" value="${x.te || 1}" autocomplete="off"></label><label class="rotulo">Episódio<input class="campo num" id="f-ep" inputmode="numeric" maxlength="4" value="${x.ep || 1}" autocomplete="off"></label></div>`, () => {
    const t = minha ? $("f-serie").value.trim() : "", te = parseInt($("f-te").value, 10), ep = parseInt($("f-ep").value, 10);
    if (minha && !t) return ["f-serie", "Escreva o nome."]; if (!(te > 0)) return ["f-te", "Use um número a partir de 1."]; if (!(ep > 0)) return ["f-ep", "Use um número a partir de 1."];
    const igual = !id && CATALOGO.find(y => limpo(y.t) === limpo(t) || y.en && limpo(y.en) === limpo(t));
    mudarSerie(id || igual?.id || "x" + novoId(), {...(minha && !igual ? {t} : {}), s: "vendo", te, ep}); avisar("Salvo ✓");
  });
}
const ACOES_SERIE = {
  "abrir-series": () => abrirTela("series"), "nova-serie": () => formSerie(), "serie-editar": formSerie,
  "serie-ver": id => { mudarSerie(id, {s: "vendo", te: 1, ep: 1}); avisar(`Vendo agora: ${tituloSerie(id)} ✓`); $("series-vendo").scrollIntoView({block: "center"}); },
  "serie-mais": id => { const e = estadoSerie(id); mudarSerie(id, {ep: (e.ep || 1) + 1}); registro(hoje(), eu).ok ? avisar("Mais um episódio ✓") : avisar("Mais um episódio ✓", "Marcar o inglês de hoje", () => marcarDia(hoje(), {ok: true, o: "serie"})); },
  "serie-vi": id => { const antes = estadoSerie(id).s; mudarSerie(id, {s: "vi"}); const p = indicada(); if (antes === "vendo") confete(); avisar(p ? `Próxima indicação: ${p.t}` : "Você viu todas ✓"); },
  "serie-tirar": id => { const k = chaveSerie(id), antes = itens[k]; por(k, null); avisar("Tirada da sua lista.", "Desfazer", () => por(k, antes)); }
};
