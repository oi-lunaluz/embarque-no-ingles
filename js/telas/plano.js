"use strict";
/* ---------- plano ---------- */
let planoSem = null; const abertos = new Set();
const semVista = () => planoSem ?? semanaDeHoje();
const semanaPronta = (s, p) => semanaNossa().every((x, d) => x[1] < 60 || x[0] === "folga" || itens[chaveAula(s, d, p)]?.ok);
function corpoDia(x) {
  const r = registro(x.data, eu), c = CURSO[x.s], vendo = seriesDe(eu, "vendo")[0], indica = indicada();
  return `${x.passos.length ? `<ol class="passos-aula ${eu}">${x.passos.map((p, i) => { const u = linkSeguro(p.u); return `<li><label><input type="checkbox" class="marca-meta" id="passo-${x.data}-${i}" data-passo="${i}" data-dia="${x.data}" ${(r.p || []).includes(i) ? "checked" : ""}><span>${esc(p.t)}${p.m || p.canal ? `<small>${[p.canal && esc(p.canal), p.m && `${+p.m} min`].filter(Boolean).join(", ")}</small>` : ""}</span></label>${u ? `<a class="tocar" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Abrir: ${esc(p.t)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></a>` : p.f ? `<button type="button" class="som" data-acao="ouvir" data-id="${esc(p.f)}" aria-label="Ouvir a frase">${SOM}</button>` : ""}</li>`; }).join("")}</ol>` : `<p>${x.a === "folga" ? "Dia de descansar." : "Meia hora do jeito que você quiser: série, música, vlog. A sugestão de hoje:"}</p>${x.a === "livre" ? cartaoVideo(videoDoDia(x.data), "d") : ""}`}
    ${x.a === "conversa" ? `${cartaoVideo(videoDaSemana(x.s), "d")}<details class="abre-mais"><summary>Mais frases desta semana</summary><dl class="frases">${c.frases.map(([en, pt]) => `<div><button type="button" class="som" data-acao="ouvir" data-id="${esc(en)}" aria-label="Ouvir: ${esc(en)}">${SOM}</button><span><dt lang="en">${esc(en)}</dt><dd>${esc(pt)}</dd></span></div>`).join("")}</dl><a class="lugar" href="${linkVideo(c.ter[0])}" target="_blank" rel="noopener"><span><b>${c.ter[1]}</b><span class="suave peq">Se quiser revisar, BBC Learning English, ${c.ter[2]} min</span></span></a></details>` : ""}
    ${x.a === "serie" ? `<p class="num">${vendo ? `Você está vendo <b>${esc(vendo.t)}</b>, temporada ${vendo.te || 1}, episódio ${vendo.ep || 1}.` : indica ? `Uma boa para hoje: <b>${esc(indica.t)}</b>, ${indica.m} min.` : ""}</p><button class="bt bt-leve" data-acao="abrir-series" style="justify-self:start">${vendo ? "Abrir as minhas séries" : "Escolher uma série"}</button><h3>Um vídeo, se sobrar tempo</h3>${cartaoVideo(videoDoDia(x.data, "serie"), "d")}` : ""}
    <div class="checks">${x.a === "carta" ? `<button class="bt bt-leve" data-acao="abrir-carta" data-id="${x.s}">Escrever a carta</button>` : ""}${x.a === "carta" || x.a === "videos" ? `<button class="bt bt-leve" data-acao="abrir-vocab">Treinar palavras</button>` : ""}${x.a === "livre" ? `<button class="bt bt-leve" data-acao="abrir-videos">Ver todos os vídeos</button><button class="bt bt-leve" data-acao="abrir-ideias">Ver ideias</button>` : ""}</div>
    <div>${linhasFiz(x, "p")}</div><button class="bt-texto" data-acao="editar-dia" data-id="${x.data}" id="edia-${x.data}" style="justify-self:start;margin:-6px 0 -8px -10px">Editar este dia</button>`;
}
function desenharPlano() {
  const s = semVista(), agora = semanaDeHoje(), h = hoje();
  desenharPlacar();
  const ini = dataAula(s, 0), fim = dataAula(s, 6), mes = x => MESES[+x.slice(5, 7) - 1], feitos = p => [...Array(7)].filter((_, d) => registro(dataAula(s, d), p).ok).length;
  $("plano-tema").innerHTML = `<button data-acao="semana-antes" id="semana-antes" aria-label="Semana anterior" ${s ? "" : "disabled"}>${icone('<path d="m15 5-7 7 7 7"/>')}</button><div><h2>Semana ${s + 1}${s === agora && aulaDoDia(h) ? ", agora" : ""}</h2><p class="suave peq num">${ini.slice(5, 7) === fim.slice(5, 7) ? `${+ini.slice(8)} a ${+fim.slice(8)} de ${mes(fim)}` : `${+ini.slice(8)} de ${mes(ini)} a ${+fim.slice(8)} de ${mes(fim)}`}</p></div><button data-acao="semana-depois" id="semana-depois" aria-label="Próxima semana" ${s < CURSO.length - 1 ? "" : "disabled"}>${icone('<path d="m9 5 7 7-7 7"/>')}</button>`;
  $("rota").innerHTML = CURSO.map((c, i) => `<button class="${eu}${semanaPronta(i, eu) ? " pronta" : ""}" id="rota-${i}" data-semana="${i}" aria-pressed="${i === s}" aria-label="Semana ${i + 1} de ${CURSO.length}${semanaPronta(i, eu) ? ", completa" : ""}"><i></i></button>`).join("");
  $("plano-pe").innerHTML = `<p class="peq suave num">Dias feitos: ${gente().map(p => `${esc(nome(p))} ${feitos(p)} de 7`).join(", ")}</p><button class="bt-texto" data-acao="abrir-carta" data-id="${s}" id="plano-carta">Carta da semana</button>`;
  $("plano-dias").innerHTML = [...Array(7)].map((_, d) => { const x = infoDia(dataAula(s, d));
    return `<details class="dia-aula${x.data === h ? " agora" : ""}" data-det="${x.data}" ${abertos.has(x.data) ? "open" : ""}><summary id="det-${x.data}"><span class="quando">${SEMANA[(d + 1) % 7].slice(0, 3)}<b class="num">${+x.data.slice(8)}</b></span><span><b style="font-weight:650">${esc(x.titulo)}</b><span class="suave peq" style="display:block">${x.min ? tempo(x.min) : "sem estudo"}${x.data === h ? ", hoje" : ""}${x.editado ? ", editado" : ""}</span></span><span class="feitos" role="img" aria-label="${gente().map(p => `${esc(nome(p))}: ${registro(x.data, p).ok ? "feito" : "não feito"}`).join(", ")}">${gente().map(p => `<i class="${p}${registro(x.data, p).ok ? " sim" : ""}">✓</i>`).join("")}</span></summary><div class="dia-corpo">${corpoDia(x)}</div></details>`; }).join("");
}
$("rota").addEventListener("click", e => { const b = e.target.closest("[data-semana]"); if (b) { planoSem = +b.dataset.semana; desenhar(); } });
$("placar").addEventListener("toggle", e => { regrasAbertas = e.target.open; }, true);
$("plano-dias").addEventListener("toggle", e => { const k = e.target.dataset?.det; if (k) e.target.open ? abertos.add(k) : abertos.delete(k); }, true);
let nPasso = 0;
const linhaPasso = (p = {}) => `<div class="linha-passo" id="lp-${++nPasso}"><input class="campo" data-t maxlength="160" value="${esc(p.t)}" placeholder="O que fazer" aria-label="Passo"><button type="button" class="som" data-acao="tira-passo" data-id="${nPasso}" aria-label="Tirar este passo">${icone('<path d="M6 6l12 12M18 6 6 18"/>', 20)}</button><input class="campo" data-u type="url" maxlength="300" value="${esc(p.u)}" placeholder="Link, se tiver" aria-label="Link" data-m="${esc(p.m)}" data-canal="${esc(p.canal)}" data-f="${esc(p.f)}"></div>`;
function formDia(data) {
  const x = infoDia(data), k = `aula:plano-s${dois(x.s + 1)}d${x.d + 1}`;
  abrirForm("Editar este dia", `<p class="dica">${maiusc(SEMANA[deIso(data).getDay()])}, ${dataBr(data)}.${temDupla() ? " A mudança vale para a dupla." : ""}</p><label class="rotulo">O que vai ser<input class="campo" id="f-titulo" maxlength="60" value="${esc(x.titulo)}" autocomplete="off"></label>
    ${opcoes("Quanto tempo", "f-min", [[30, "30 min"], [60, "1 hora"], [90, "1 h 30"]], [30, 60, 90].includes(x.min) ? x.min : 30)}<fieldset><legend>Passos</legend><div id="f-passos-dia" style="display:grid;gap:12px">${(x.passos.length ? x.passos : [{}]).map(linhaPasso).join("")}</div><button type="button" class="bt-texto" data-acao="mais-passo" style="margin-left:-10px">Adicionar passo</button></fieldset>
    ${x.editado ? `<button type="button" class="bt bt-leve" data-acao="dia-original" data-id="${k}">Voltar à aula original</button>` : ""}`, () => {
    const titulo = $("f-titulo").value.trim(); if (!titulo) return ["f-titulo", "Dê um nome para este dia."];
    const passos = []; for (const l of $("f-passos-dia").children) { const [a, b] = l.querySelectorAll("input"), t = a.value.trim(), u = b.value.trim(); if (!t) continue; if (u && !linkSeguro(u)) { b.id = "f-link"; return ["f-link", "O link precisa começar com https://"]; } passos.push({t, ...(u ? {u} : {}), ...(+b.dataset.m ? {m: +b.dataset.m} : {}), ...(b.dataset.f && t.includes(b.dataset.f) ? {f: b.dataset.f} : {}), ...(b.dataset.canal && u ? {canal: b.dataset.canal} : {})}); }
    const novo = {titulo, min: +marcada("f-min"), passos}; if (passos.length > 12 || JSON.stringify(novo).length > 3500) return ["f-titulo", "Ficou grande demais. Use menos passos ou textos mais curtos."];
    por(k, novo); avisar("Dia atualizado ✓");
  });
}
function formInicioCurso() {
  abrirForm("Quando o curso começa", `<label class="rotulo">Primeira semana<input class="campo" id="f-inicio" type="date" value="${esc(inicioCurso())}"><span class="dica">O curso começa na segunda-feira da semana escolhida. Os dias já feitos continuam marcados.</span></label>`, () => {
    const v = $("f-inicio").value; if (!/^\d{4}-\d\d-\d\d$/.test(v)) return ["f-inicio", "Escolha uma data."];
    por("aula:inicio", {data: segundaDe(v)}); planoSem = null; miniDia = miniMes = null; desenhar(); avisar("Plano atualizado ✓");
  });
}
