"use strict";
/* ---------- vídeos ---------- */
let filtroVideo = "todos";
const temasVisiveis = () => Object.entries(TEMAS).filter(([t]) => t !== "lgbt" || querTema("lgbt"));
const registroVideo = (id, p) => itens[`aula:vi-${id}:${p}`] || {};
const videosNossos = () => todos("aula").filter(x => x.id.startsWith("video-")).map(x => ({...x, u: linkSeguro(x.u), pal: [], nosso: true, canal: "adicionado aqui"}));
/* cada dia sugere um: LGBT no sábado, os outros temas se revezam */
function videoDoDia(data, tema) {
  const n = Math.round(deIso(data) / 864e5), l = videosDoCurso().filter(v => !VIDEO_SEMANA_IDS.includes(v.id) && v.m < 40 && v.tema === (tema || (deIso(data).getDay() === 6 && querTema("lgbt") ? "lgbt" : ["vlog", "grwm", "dia"][Math.floor(n / 7) % 3])));
  return l[Math.floor(n / 7) % l.length];
}
function cartaoVideo(v, pre) {
  const r = registroVideo(v.id, eu), dela = registroVideo(v.id, outra()), c = new Set(r.c || []), k = esc(v.id), falta = v.pal.filter(w => !minhaPalavra(w.en)).length;
  return `<article class="filme" id="${pre}v-${k}"><div class="filme-topo"><span><b>${esc(v.t)}</b><span class="suave peq">${esc(v.canal)}${v.m ? `, ${+v.m} min` : ""}${v.nosso ? "" : v.lento ? "" : ", velocidade normal"}</span></span><a class="tocar" href="${esc(v.u)}" target="_blank" rel="noopener" aria-label="Assistir: ${esc(v.t)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></a></div>
    ${v.pal.length ? `<details class="abre-mais" data-det="${pre}${k}" ${pre !== "l" || abertos.has(pre + k) ? "open" : ""}><summary><span>Caça às palavras, <span class="num">${c.size} de ${v.pal.length}</span></span></summary><p class="peq"><span class="suave">${v.tipo === "fala" ? "Todas aparecem no vídeo, às vezes em outra forma. Toque quando ouvir." : "Palavras do assunto. Toque nas que você ouvir."}</span></p><div class="fichas ${eu}">${v.pal.map((w, i) => `<button type="button" id="${pre}c-${k}-${i}" data-acao="ouvi-palavra" data-id="${k}|${i}" aria-pressed="${c.has(i)}"><span lang="en">${esc(w.en)}</span>${c.has(i) ? `: ${esc(w.pt)}` : ""}</button>`).join("")}</div></details>` : ""}
    <div class="acoes" style="margin:8px 0 0 -10px"><button class="bt-texto${r.ok ? " forte" : ""}" id="${pre}vi-${k}" data-acao="vi-video" data-id="${k}" aria-pressed="${!!r.ok}">${r.ok ? "✓ Já vi" : "Marcar como visto"}</button>${v.pal.length ? falta ? `<button class="bt-texto" data-acao="guardar-video" data-id="${k}">Guardar ${falta === 1 ? "a palavra" : `as ${falta} palavras`}</button>` : `<span class="suave peq" style="padding:12px 10px">✓ palavras guardadas</span>` : ""}${v.nosso ? `<button class="bt-texto" data-acao="excluir-video" data-id="${k}">Excluir</button>` : ""}</div>${dela.ok ? `<p class="peq">${etiqueta(outra(), "✓ ")} já viu</p>` : ""}</article>`;
}
function desenharVideos() {
  const todosV = [...videosDoCurso(), ...videosNossos()], h = videoDoDia(hoje()), vistos = todosV.filter(v => registroVideo(v.id, eu).ok).length;
  $("video-hoje").innerHTML = cartaoVideo(h, "h");
  $("video-filtros").innerHTML = [["todos", "Todos"], ...temasVisiveis(), ["nossos", temDupla() ? "Nossos" : "Meus"], ["falta", "Não vi ainda"]].map(([v, t]) => `<button id="fv-${v}" data-fv="${v}" aria-pressed="${v === filtroVideo}">${t}</button>`).join("");
  const l = todosV.filter(v => filtroVideo === "todos" || (filtroVideo === "nossos" ? v.nosso : filtroVideo === "falta" ? !registroVideo(v.id, eu).ok : v.tema === filtroVideo));
  $("videos").innerHTML = `<p class="suave num" style="margin-bottom:8px">Você já viu ${vistos} de ${todosV.length}.${["lgbt", "serie"].includes(filtroVideo) ? " Nos de velocidade normal, ligue a legenda em inglês e diminua para 0,75x nas configurações do YouTube." : ""}</p>` + (l.map(v => cartaoVideo(v, "l")).join("") || `<p class="vazio">Nenhum vídeo aqui ainda.</p>`);
}
$("videos").addEventListener("toggle", e => { const k = e.target.dataset?.det; if (k) e.target.open ? abertos.add(k) : abertos.delete(k); }, true);
$("video-filtros").addEventListener("click", e => { const b = e.target.closest("[data-fv]"); if (b) { filtroVideo = b.dataset.fv; desenhar(); } });
function formVideo() {
  abrirForm("Adicionar um vídeo", `<label class="rotulo">Nome<input class="campo" id="f-video" maxlength="80" autocomplete="off"></label><label class="rotulo">Link<input class="campo" id="f-link-video" type="url" maxlength="300" placeholder="https://" autocomplete="off"></label><label class="rotulo">Quantos minutos, se souber<input class="campo num" id="f-min-video" inputmode="numeric" maxlength="3" autocomplete="off"></label>${opcoes("Tema", "f-tema", temasVisiveis(), "vlog")}`, () => {
    const t = $("f-video").value.trim(), u = $("f-link-video").value.trim(); if (!t) return ["f-video", "Dê um nome para o vídeo."]; if (!linkSeguro(u)) return ["f-link-video", "O link precisa começar com https://"];
    por("aula:video-" + novoId(), {t, u, m: parseInt($("f-min-video").value, 10) || 0, tema: marcada("f-tema")}); avisar("Vídeo adicionado ✓");
  });
}
