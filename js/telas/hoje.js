"use strict";
/* ---------- tela Hoje ---------- */
let miniMes = null, miniDia = null;
const diaMini = () => miniDia || hoje();
function marcarDia(data, dados) {
  const antes = registro(data, eu), novo = {...antes, ...dados}; por(chaveDia(data, eu), novo);
  if (novo.ok && !antes.ok) { avisar(`${maiusc(tempo(infoDia(data).min || 30))} de inglês ✓`); if (registro(data, outra()).ok) confete(); } else if (antes.ok && !novo.ok) avisar("Dia desmarcado.");
}
function linhasFiz(x, pre) {
  const r = registro(x.data, eu), d = registro(x.data, outra()), o = OPCOES_LIVRE.find(y => y[0] === d.o);
  return `<label class="fiz ${eu}${r.ok ? " cheia" : ""}"><input type="checkbox" class="marca-meta" id="${pre}fiz-${x.data}" data-fiz="${x.data}" ${r.ok ? "checked" : ""}><span>Fiz ${fichaHora(x.min)}</span></label>
    ${temDupla() ? `<div class="fiz ${outra()}${d.ok ? " cheia" : ""}"><input type="checkbox" class="marca-meta" disabled ${d.ok ? "checked" : ""} aria-label="${esc(nome(outra()))}"><span>${esc(nome(outra()))} ${d.ok ? o ? `fez: ${o[1].toLowerCase()}` : "fez" : "ainda não marcou"}</span></div>` : ""}
    ${x.min < 60 || x.fora ? `<div><p class="suave peq" style="margin-top:10px">O que você fez?</p><div class="fichas ${eu}">${OPCOES_LIVRE.map(([v, t]) => `<button type="button" id="${pre}o-${x.data}-${v}" data-acao="fiz-isso" data-id="${x.data}|${v}" aria-pressed="${r.o === v && !!r.ok}">${t}</button>`).join("")}</div></div>` : ""}`;
}
function desenharHoje() {
  const seg = segundaDe(hoje()), dias = [...Array(7)].map((_, i) => somarDias(seg, i)), alvo = dias.reduce((t, d) => t + (infoDia(d).fora ? 0 : infoDia(d).min), 0);
  $("ing-semana").innerHTML = gente().map(p => { const m = dias.reduce((t, d) => t + minutosDia(d, p), 0); return `<div class="num">${etiqueta(p)}<b>${tempo(m)}</b><span class="suave peq">${alvo ? `de ${tempo(alvo)} nesta semana` : "nesta semana"}</span>${alvo ? `<div class="barra"><i style="width:${Math.min(100, m / alvo * 100)}%;background:var(--${p})"></i></div>` : ""}</div>`; }).join("");
  const sel = diaMini(), base = miniMes || sel.slice(0, 7), [a, m] = base.split("-").map(Number), ini = segundaDe(`${base}-01`), ult = new Date(a, m, 0).getDate(), celulas = Math.ceil(((deIso(base + "-01").getDay() + 6) % 7 + ult) / 7) * 7;
  $("mini-titulo").textContent = `${maiusc(MESES[m - 1])} de ${a}`;
  $("mini").innerHTML = [...Array(celulas)].map((_, i) => {
    const d = somarDias(ini, i), x = infoDia(d), fora = !d.startsWith(base), quem = gente().filter(p => registro(d, p).ok);
    return `<button class="num${x.min >= 60 ? " hora" : ""}${fora ? " fora" : ""}${d === hoje() ? " hoje" : ""}" id="mini-${d}" data-mini="${d}" ${fora ? "tabindex='-1' disabled" : ""} aria-pressed="${d === sel}" aria-label="${+d.slice(8)} de ${MESES[m - 1]}, ${esc(x.titulo)}${quem.length ? ", feito por " + quem.map(p => esc(nome(p))).join(" e ") : ""}">${+d.slice(8)}<span class="pontos">${quem.map(p => `<i style="background:var(--${p})"></i>`).join("")}</span></button>`;
  }).join("");
  $("mini-legenda").innerHTML = `<span><i class="q"></i>dia de 1 hora</span>${gente().map(p => `<span><i style="background:var(--${p})"></i>${esc(nome(p))} fez</span>`).join("")}`;
  $("ing-semana").classList.toggle("sozinho", !temDupla());
  const x = infoDia(sel), s = x.s ?? semanaDeHoje(), carta = gente().map(p => !!itens[chaveCarta(s, p)]);
  $("ing-dia").innerHTML = `<p class="suave">${sel === hoje() ? "Hoje, " : ""}${sel === hoje() ? SEMANA[deIso(sel).getDay()] : maiusc(SEMANA[deIso(sel).getDay()])}, ${+sel.slice(8)} de ${MESES[+sel.slice(5, 7) - 1]}</p>
    <h2>${esc(x.titulo)}</h2><p style="margin-top:4px">${x.a === "folga" && !x.editado ? "Dia de descansar. Se quiser, vale meia hora." : `${maiusc(tempo(x.min))}. ${x.fora ? sel < inicioCurso() ? `O curso começa em ${dataBr(inicioCurso())}.` : "O curso já terminou, mas o inglês continua." : `Semana ${x.s + 1}: ${CURSO[x.s].tema}.`}`}</p>${linhasFiz(x, "r")}
    ${x.fora ? "" : `<button class="bt bt-leve" data-acao="abrir-aula" data-id="${sel}" id="abrir-aula" style="margin-top:12px;width:100%">Ver a aula deste dia</button><button class="bt-texto" data-acao="abrir-carta" data-id="${s}" id="abrir-carta" style="margin:6px 0 -8px -10px;text-align:left">Carta da semana: ${carta.every(Boolean) ? temDupla() ? "as duas prontas ✓" : "pronta ✓" : temDupla() && (carta[0] || carta[1]) ? `falta a de ${esc(nome(gente()[carta.indexOf(false)]))}` : "ainda não escrita"}</button>`}`;
  const med = MEDALHAS.filter(m => medalhasDe(eu)[m.id]).slice(-4);
  $("hoje-niveis").innerHTML = `<button class="cartao hoje-medalhas" data-acao="ver-medalhas" id="hoje-medalhas"><b>Minhas medalhas</b><span class="medalhas-fila">${med.length ? med.map(m => medalha(m)).join("") : `<span class="suave">Termine um exercício para começar a coleção.</span>`}</span></button>` + `<button class="cartao" id="ver-niveis" data-acao="abrir-vocab" style="width:100%;text-align:left;margin-top:14px">${gente().map(linhaNivel).join("")}</button>`;
}
$("mini").addEventListener("click", e => { const b = e.target.closest("[data-mini]"); if (b) { miniDia = b.dataset.mini; miniMes = null; desenhar(); } });
const mudarMini = n => { const [a, m] = (miniMes || diaMini().slice(0, 7)).split("-").map(Number); miniMes = iso(new Date(a, m - 1 + n, 1)).slice(0, 7); desenhar(); };
$("mini-antes").onclick = () => mudarMini(-1); $("mini-depois").onclick = () => mudarMini(1);
document.addEventListener("change", e => {
  const f = e.target.dataset; if (!f) return;
  if (f.fiz) marcarDia(f.fiz, {ok: e.target.checked});
  if (f.passo) { const r = registro(f.dia, eu), n = +f.passo, p = new Set(r.p || []); if (e.target.checked) p.add(n); else p.delete(n); marcarDia(f.dia, {p: [...p], ok: !!r.ok || p.size === infoDia(f.dia).passos.length}); }
});
