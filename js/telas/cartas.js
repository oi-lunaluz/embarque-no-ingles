"use strict";
/* ---------- cartas e livro ---------- */
const CHAVE_RASC = "ingles:rascunhos", rascunhos = ler(CHAVE_RASC);
const CAPAS = {verde: "#2F5D3A", lilas: "#654A9E", noite: "#26332A", vinho: "#7A2E3F"};
let cartaSem = null, pagina = 0;
const pedidoCarta = s => itens["aula:estilo"]?.casal && temDupla() ? CURSO[s].carta : CARTAS_AMIZADE[s] || CURSO[s].carta;
const cartaVista = () => cartaSem ?? semanaDeHoje(), livro = () => ({titulo: temDupla() ? "Nossas cartas em inglês" : "Minhas cartas em inglês", dedicatoria: "", cor: "noite", ...itens["aula:livro"]});
const lacrada = s => !itens["aula:lacre"]?.off && !itens[chaveCarta(s, eu)];
const abri = s => !!itens[`aula:abri-s${dois(s + 1)}:${eu}`]?.ok;
const contaPalavras = t => (t.match(/[A-Za-zÀ-ÿ']+/g) || []).length;
const alvoCarta = s => 30 + s * 6;
function contarCarta() { const s = cartaVista(), n = contaPalavras($("carta").value); $("carta-conta").textContent = `${n >= alvoCarta(s) ? "✓ " : ""}${n} de ${alvoCarta(s)} palavras`; }
function desenharCartas() {
  const s = cartaVista(), c = pedidoCarta(s), k = chaveCarta(s, eu), minha = itens[k], dela = itens[chaveCarta(s, outra())], ela = esc(nome(outra())), o = outra();
  $("carta-semana").textContent = `Semana ${s + 1}: ${CURSO[s].tema}`; $("carta-antes").disabled = !s; $("carta-depois").disabled = s === CURSO.length - 1; for (const x of ["antes", "depois"]) $("carta-" + x).style.opacity = $("carta-" + x).disabled ? .3 : 1;
  $("carta-pedido").innerHTML = `<h3 lang="en" style="font-size:1.125rem">${c[0]}</h3><p class="suave">${c[1]}</p>`;
  if (document.activeElement !== $("carta") || $("carta").dataset.k !== k) { $("carta").value = rascunhos[k] ?? minha?.texto ?? ""; $("carta").dataset.k = k; }
  $("carta").placeholder = temDupla() ? `Dear ${nome(o)},` : "Hello!"; contarCarta();
  $("carta-inicios").innerHTML = c[2].split(/(?<=[…!.])\s+(?=[A-Z])/).map(t => `<button type="button" lang="en" data-inicio="${esc(t.replace(/\s*…\s*$/, "") + " ")}">${esc(t)}</button>`).join("");
  $("salvar-carta").textContent = minha ? "Salvar mudanças" : temDupla() ? "Selar e enviar" : "Guardar carta";
  const selo = icone('<path d="M12 20s-7-4.500-7-9.500A3.800 3.800 0 0 1 12 8a3.800 3.800 0 0 1 7 2.500C19 15.500 12 20 12 20z" fill="currentColor"/>', 26), env = (t, d, extra) => `<${extra ? "button" : "div"} class="envelope ${o}" ${extra || ""}><span><span><b>${t}</b>${d}</span><span class="lacre">${selo}</span></span></${extra ? "button" : "div"}>`;
  $("carta-dela").innerHTML = !temDupla() ? "" : !dela ? `<p class="suave" style="margin-top:14px">A carta de ${ela} desta semana ainda não chegou.</p>` : lacrada(s) ? env(`Chegou uma carta de ${ela}`, "Mande a sua para poder abrir.") : !abri(s) ? env(`Carta de ${ela}`, "Toque para abrir.", `data-acao="abrir-envelope" data-id="${s}" id="abrir-envelope"`) : `<div class="papel" style="margin-top:14px"><h3>De ${ela}</h3><p class="carta-lida" lang="en">${esc(dela.texto)}</p></div>`;
  desenharLivro();
}
function folhas() { const l = [{t: "capa"}]; if (livro().dedicatoria) l.push({t: "dedica"}); CURSO.forEach((_, s) => gente().forEach(p => l.push({t: "carta", s, p}))); return [...l, {t: "fim"}]; }
function htmlFolha(f) {
  const v = livro(), nomes = gente().map(p => esc(nome(p))).join(" e ");
  if (f.t === "capa") return `<div class="folha capa" style="background:${CAPAS[v.cor] || CAPAS.noite}"><h3>${esc(v.titulo)}</h3><span class="capa-rostos">${gente().map(rosto).join("")}</span><p>${nomes}<br>${inicioCurso().slice(0, 4)}</p></div>`;
  if (f.t === "dedica") return `<div class="folha branca"><p class="carta-lida" style="color:var(--tinta);font-style:italic">${esc(v.dedicatoria)}</p></div>`;
  if (f.t === "fim") { const n = CURSO.reduce((t, _, s) => t + gente().filter(p => itens[chaveCarta(s, p)]).length, 0); return `<div class="folha branca"><h3 style="color:var(--tinta)">The end</h3><p>${n} ${n === 1 ? "carta escrita" : "cartas escritas"} por ${nomes}.</p></div>`; }
  const x = itens[chaveCarta(f.s, f.p)], q = esc(nome(f.p));
  if (!x) return `<div class="folha branca"><p>Semana ${f.s + 1}<br><b>${q} vai escrever aqui</b></p>${f.p === eu ? `<button class="bt bt-leve" data-acao="abrir-carta" data-id="${f.s}">Escrever esta carta</button>` : ""}</div>`;
  if (f.p !== eu && (lacrada(f.s) || !abri(f.s))) return `<div class="folha branca"><p>Semana ${f.s + 1}<br><b>A carta de ${q} está lacrada</b></p><button class="bt bt-leve" data-acao="abrir-carta" data-id="${f.s}">${lacrada(f.s) ? "Escrever a minha para abrir" : "Ir até o envelope"}</button></div>`;
  return `<div class="folha"><h3 lang="en">${pedidoCarta(f.s)[0]}</h3><p class="carta-lida" lang="en">${esc(x.texto)}</p><p class="assina">${q}, ${dataBr(x.em || dataAula(f.s, 3))}</p></div>`;
}
function desenharLivro() {
  const l = folhas(); pagina = Math.max(0, Math.min(pagina, l.length - 1)); const n = CURSO.reduce((t, _, s) => t + gente().filter(p => itens[chaveCarta(s, p)]).length, 0);
  $("livro").innerHTML = `<div class="livro">${htmlFolha(l[pagina])}</div><div class="virar"><button class="seta" data-acao="folhear" data-id="-1" id="pag-antes" aria-label="Página anterior" ${pagina ? "" : 'disabled style="opacity:.3"'}>${icone('<path d="m15 5-7 7 7 7"/>')}</button><span class="num peq" aria-live="polite">${pagina ? `Página ${pagina} de ${l.length - 1}` : `${n} de ${CURSO.length * gente().length} cartas`}</span><button class="seta" data-acao="folhear" data-id="1" id="pag-depois" aria-label="Próxima página" ${pagina < l.length - 1 ? "" : 'disabled style="opacity:.3"'}>${icone('<path d="m9 5 7 7-7 7"/>')}</button></div><div class="checks" style="justify-content:center;margin-top:8px"><button class="bt-texto" data-acao="editar-livro">Mudar a capa</button><button class="bt-texto" data-acao="imprimir-livro">Salvar em PDF</button></div>`;
}
$("carta").addEventListener("input", () => { rascunhos[$("carta").dataset.k] = $("carta").value; gravar(CHAVE_RASC, rascunhos); contarCarta(); });
$("carta-inicios").addEventListener("click", e => { const b = e.target.closest("[data-inicio]"); if (!b) return; const c = $("carta"), v = c.value; c.value = v + (v && !/\s$/.test(v) ? " " : "") + b.dataset.inicio; c.dispatchEvent(new Event("input")); c.focus(); c.setSelectionRange(c.value.length, c.value.length); });
$("carta-form").addEventListener("submit", e => {
  e.preventDefault(); const k = $("carta").dataset.k, texto = $("carta").value.trim(), antes = itens[k], s = cartaVista();
  if (!texto && !antes) { avisar("Escreva a sua carta primeiro."); $("carta").focus(); return; }
  delete rascunhos[k]; gravar(CHAVE_RASC, rascunhos); $("carta").blur();
  por(k, texto ? {texto, em: antes?.em || hoje()} : null);
  if (texto && !antes) { confete(); avisar(!temDupla() ? "Carta guardada ✓" : itens[chaveCarta(s, outra())] ? `Carta enviada ✓ Agora você pode abrir a de ${nome(outra())}.` : "Carta enviada ✓"); } else avisar(texto ? "Carta salva ✓" : "Carta apagada.");
});
const mudarCarta = n => { cartaSem = Math.min(CURSO.length - 1, Math.max(0, cartaVista() + n)); desenhar(); };
$("carta-antes").onclick = () => mudarCarta(-1); $("carta-depois").onclick = () => mudarCarta(1);
function formLivro() {
  const v = livro();
  abrirForm("A capa do livro", `<label class="rotulo">Título<input class="campo" id="f-livro" maxlength="60" value="${esc(v.titulo)}" autocomplete="off"></label><label class="rotulo">Dedicatória, se quiser<textarea class="campo" id="f-dedica" maxlength="400" rows="3">${esc(v.dedicatoria)}</textarea></label>${opcoes("Cor da capa", "f-capa", [["noite", "Verde-noite"], ["verde", "Verde"], ["lilas", "Lilás"], ["vinho", "Vinho"]], v.cor)}`, () => {
    const titulo = $("f-livro").value.trim(); if (!titulo) return ["f-livro", "O livro precisa de um título."]; por("aula:livro", {titulo, dedicatoria: $("f-dedica").value.trim(), cor: marcada("f-capa")}); pagina = 0; desenhar(); avisar("Capa nova ✓");
  });
}
function imprimirLivro() {
  let i = $("impresso"); if (!i) { i = document.createElement("div"); i.id = "impresso"; document.body.append(i); }
  i.innerHTML = folhas().filter(f => f.t !== "carta" || (itens[chaveCarta(f.s, f.p)] && (f.p === eu || (!lacrada(f.s) && abri(f.s))))).map(htmlFolha).join(""); print();
}
