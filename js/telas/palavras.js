"use strict";
/* ---------- vocabulário ----------
   n = nível (0 a 4, 4 é aprendida), e = erros, v = próxima revisão */
const ESPERA = [0, 1, 3, 7, 30], NIVEIS = ["Nova", "Começando", "Quase lá", "Firme", "Aprendida"];
const limpo = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, " ").replace(/^(to|the|a|an) (?=\S)/, "").replace(/\s+/g, " ").trim();
const palavrasDe = p => Object.entries(itens).filter(([k]) => k.startsWith("aula:palavra-") && k.endsWith(":" + p)).map(([k, v]) => ({n: 0, e: 0, ...v, k})).sort((a, b) => (b.em || "").localeCompare(a.em || "") || a.en.localeCompare(b.en));
const minhaPalavra = en => palavrasDe(eu).find(w => limpo(w.en) === limpo(en));
const embaralhar = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const podeOuvir = "speechSynthesis" in self;
function ouvir(t) { if (!podeOuvir) return avisar("Este navegador não tem voz em inglês."); const f = new SpeechSynthesisUtterance(t); f.lang = "en-US"; f.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(f); }
const dadosPalavra = w => ({en: w.en, pt: w.pt, ...(w.ex ? {ex: w.ex} : {}), ...(w.a ? {a: w.a} : {}), n: w.n || 0, e: w.e || 0, v: w.v || hoje(), em: w.em || hoje()});
const guardarPalavra = (w, mais = {}) => por(w.k || `aula:palavra-${novoId()}:${eu}`, {...dadosPalavra(w), ...mais});
/* errou: entra (ou volta) para os flashcards. acertou na data certa: sobe um nível. */
function anotarResposta(w, certo) {
  const m = minhaPalavra(w.en);
  if (!certo) { guardarPalavra(m || {en: w.en, pt: w.pt, ex: w.ex, a: w.a}, {n: 0, e: (m?.e || 0) + 1, v: hoje()}); return; }
  if (m && m.n < 4 && (m.v || "") <= hoje()) { const n = m.n + 1; guardarPalavra(m, {n, v: somarDias(hoje(), ESPERA[n])}); if (n === 4 && jogo) jogo.novas.push(m.en); }
}
const paraFlash = () => palavrasDe(eu).filter(w => w.n < 4 && (w.v || "") <= hoje()).sort((a, b) => b.e - a.e || a.n - b.n);
const palavrasNivel = (n = nivelDe(eu)) => TRILHA[n - 1].palavras;
/* os exercícios só usam palavras que você já viu: as do nível primeiro, sem esquecer as que você erra */
const porAprender = () => { const l = palavrasNivel(); return [...l.filter((_, i) => i % 2 === 0), ...l.filter((_, i) => i % 2)].filter(w => !minhaPalavra(w.en)); };
function praticaveis() {
  const doNivel = new Set(palavrasNivel().map(w => limpo(w.en))), l = palavrasDe(eu).filter(w => !/[.?!]$/.test(w.en)).sort((a, b) => b.e - a.e || a.n - b.n || (a.v || "").localeCompare(b.v || ""));
  return [l.filter(w => doNivel.has(limpo(w.en))), l.filter(w => !doNivel.has(limpo(w.en)))];
}
function sortear(n, so) {
  if (so) return embaralhar(so).slice(0, n);
  const [a, b] = praticaveis(), nb = Math.min(b.length, Math.max(Math.floor(n * .3), n - a.length)); return embaralhar([...a.slice(0, n - nb), ...b.slice(0, nb)]);
}
/* tira a palavra da frase de exemplo dela */
function comLacuna(w) {
  const t = daTrilha(w.en), ex = t?.ex || w.ex, m = achaNaFrase(w.en, ex);
  if (nivelDe(eu) <= FACEIS && ex?.length > 42) return null;      // no começo, só frases curtas
  return m ? {...w, modo: "frase", frase: ex, frasePt: t?.exPt || w.pt, alvo: m[0], antes: ex.slice(0, m.index), depois: ex.slice(m.index + m[0].length)} : null;
}
/* mistura escolher, escrever e completar: sempre 10 perguntas, e a mesma palavra nunca volta do mesmo jeito */
function misturado(l) {
  const f = [], M = ["escolha", "escrever", "frase"];
  for (let v = 0; v < 3; v++) l.forEach((w, i) => { if (f.length >= 10) return; let m = M[(i + v) % 3]; if (m === "escrever" && adivinhavel(w) && i % 3) m = "foto"; const q = m === "frase" ? comLacuna(w) : {...w, modo: m}; if (q) f.push(q); });
  return embaralhar(f);
}
const quantas = tipo => { const l = praticaveis().flat(); return tipo === "foto" ? Math.min(10, l.filter(adivinhavel).length) : tipo === "come" ? Math.min(5, paraCome().length) : tipo === "caca" ? Math.min(6, paraCaca().length) : tipo === "pares" ? Math.min(6, l.length) : tipo === "frase" ? Math.min(10, l.filter(comLacuna).length) : tipo === "misto" ? Math.min(10, l.length * 2) : Math.min(10, l.length); };
let recentes = [];
let filtroVocab = "todas";
const TREINOS = [["come", "Come-letras", "Ande pelo jardim, coma as letras e fuja dos bichinhos", '<path d="M12 4a8 8 0 1 0 7 12l-7-4 7-4a8 8 0 0 0-7-4zM18 12h.01M21 12h.01"/>'], ["caca", "Caça-palavras", "Procure nas letras a palavra que completa a frase", '<path d="M4 4h12v7M4 4v12h7M4 8h12M4 12h7M8 4v12M12 4v7M15.500 18.500a3 3 0 1 0 0-.01M18 20l2.500 2"/>'], ["misto", "Treino misturado", "Escolher, escrever e completar", '<path d="M4 7h4l8 10h4M4 17h4l2.500-3M13.500 10 16 7h4M18 5l2 2-2 2M18 15l2 2-2 2"/>'], ["foto", "O que é isso?", "Veja a foto e escreva em inglês", '<path d="M4 7h4l1.500-2.500h5L16 7h4v12H4zM12 16a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z"/>'], ["escrever", "Escrever", "Leia em português e escreva em inglês", '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>'], ["ouvir", "Ouvir e escrever", "Escute a palavra e escreva o que ouviu", '<path d="M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6"/>'], ["frase", "Completar a frase", "Descubra a palavra que falta", '<path d="M4 7h16M4 12h4M16 12h4M4 17h10M10 12.500h4"/>'], ["pares", "Formar pares", "Ligue cada palavra à tradução", '<path d="M4 5h6v6H4zM14 13h6v6h-6zM10 8h4a3 3 0 0 1 3 3v2"/>']];
function desenharVocab() {
  const minhas = palavrasDe(eu), delas = temDupla() ? palavrasDe(outra()) : [], seg = segundaDe(hoje()), flash = paraFlash().length, sabe = l => l.filter(w => w.n >= 4).length, s = nivelDe(eu), meta = meuJeito(eu).meta, novas = minhas.filter(w => (w.em || "") >= seg).length;
  $("vocab-numeros").innerHTML = `<div class="numeros num${temDupla() ? "" : " sozinho"}">${[[eu, minhas], ...(temDupla() ? [[outra(), delas]] : [])].map(([p, l]) => `<div class="cartao">${etiqueta(p)}<b>${sabe(l)}</b><span class="suave peq">${sabe(l) === 1 ? "aprendida" : "aprendidas"} de ${l.length} no caderno</span></div>`).join("")}</div><p class="suave num" style="margin-top:10px">${novas >= meta ? `✓ Sua meta da semana está feita: ${novas} palavras novas.` : `Nesta semana você guardou ${novas} de ${meta} palavras novas.`}</p>`;
  $("vocab-nivel").innerHTML = cartaoMeuNivel();
  const emEstudo = minhas.filter(w => w.n < 4).length;
  $("ir-flash").innerHTML = `<span><b>Flashcards</b><span>${flash ? `${flash} ${flash === 1 ? "carta" : "cartas"} para hoje, começando pelas que você mais erra` : emEstudo ? "Tudo em dia. Toque para treinar mesmo assim" : "Aprenda palavras novas para começar"}</span></span>${icone('<path d="m9 5 7 7-7 7"/>')}`; $("ir-flash").disabled = !emEstudo;
  const lista = palavrasNivel(), falta = porAprender().length, vistas = lista.length - falta, pode = praticaveis().flat().length >= 4, prox = Math.min(6, falta);
  $("aprender").innerHTML = `<div class="cartao aprender ${eu}"><div class="aprender-topo"><p><b class="num">${vistas} de ${lista.length}</b> palavras do nível ${s} já vistas</p><div class="bolinhas" aria-hidden="true">${lista.map((_, i) => `<i class="${i < vistas ? "on" : ""}"></i>`).join("")}</div></div>${falta ? `<button class="bt bt-cheio" data-acao="treinar" data-id="aprender" id="aprender-ir">Aprender ${prox === 1 ? "a última palavra" : `${prox} palavras novas`}</button>` : `<p class="suave">✓ Você já viu todas deste nível. Agora é praticar.</p>`}${vistas ? `<button class="bt bt-leve" data-acao="treinar" data-id="rever" id="rever-ir">Rever as ${vistas === 1 ? "que já vi" : `${vistas} que já vi`}</button>` : ""}</div>`;
  $("pratica-nota").textContent = pode ? "Só entram palavras que você já viu." : "Aprenda as primeiras palavras para abrir os exercícios.";
  $("treinos").innerHTML = TREINOS.filter(t => t[0] !== "ouvir" || podeOuvir).map(([id, t, d, ic]) => `<button id="treino-${id}" ${id === "misto" ? 'class="toda"' : ""} data-acao="treinar" data-id="${id}" ${pode && quantas(id) ? "" : "disabled"}>${icone(ic, 26)}<b>${t}</b><span>${d}</span>${pode && quantas(id) ? `<span class="quantas num">${quantas(id)} ${id === "pares" ? "pares" : ["caca", "come"].includes(id) ? quantas(id) === 1 ? "palavra" : "palavras" : quantas(id) === 1 ? "pergunta" : "perguntas"}</span>` : ""}</button>`).join("");
  desenharFalas(pode); const vale = contaDe(eu).vale; $("minijogo").innerHTML = vale ? `<button class="porta" data-acao="premio" id="premio-guardado">${bicho("coelho", 54)}<span><b>Chuva de laranjas</b><span>${vale === 1 ? "Você tem 1 partida de prêmio" : `Você tem ${vale} partidas de prêmio`}</span></span></button>` : "";
  const F = [["todas", `Todas (${minhas.length})`], ["estudo", `Ainda não sei (${emEstudo})`], ["sei", `Aprendi (${sabe(minhas)})`], ["nivel", `Do nível ${s}`], ...(temDupla() ? [["dela", `De ${nome(outra())}`]] : [])]; if (filtroVocab === "dela" && !temDupla()) filtroVocab = "todas";
  $("vocab-filtros").innerHTML = F.map(([v, t]) => `<button id="vf-${v}" data-vf="${v}" aria-pressed="${v === filtroVocab}">${esc(t)}</button>`).join("");
  const som = w => `<button class="som" data-acao="ouvir" data-id="${esc(w.en)}" aria-label="Ouvir ${esc(w.en)}">${SOM}</button>`;
  const nivel = (w, p) => `<span class="nivel ${p}">${[1, 2, 3, 4].map(i => `<i class="${w.n >= i ? "on" : ""}"></i>`).join("")}<span>${NIVEIS[w.n]}${w.e ? `, ${w.e} ${w.e === 1 ? "erro" : "erros"}` : ""}</span></span>`;
  const alheia = (w, extra = "") => `<div class="palavra">${som(w)}<p><b lang="en">${esc(w.en)}</b><br>${esc(w.pt)}${extra}</p>${minhaPalavra(w.en) ? `<span class="suave peq">✓ no caderno</span>` : `<button class="bt-texto" data-acao="copiar-palavra" data-id="${esc(w.en + "|" + w.pt + "|" + (w.ex || "") + "|" + (w.a || ""))}">Guardar</button>`}</div>`;
  const l = filtroVocab === "estudo" ? minhas.filter(w => w.n < 4) : filtroVocab === "sei" ? minhas.filter(w => w.n >= 4) : minhas;
  $("vocab-lista").innerHTML = filtroVocab === "nivel" ? `<div class="cartao"><p class="suave" style="margin-bottom:6px">Nível ${s}: ${NOMES_NIVEL[s - 1]}</p>${palavrasNivel().map(w => alheia(w, "<br>" + etiquetaAssunto(w.a))).join("")}${palavrasNivel().every(w => minhaPalavra(w.en)) ? "" : `<button class="bt bt-leve" data-acao="guardar-semana" style="margin-top:10px">Guardar todas</button>`}</div>`
    : filtroVocab === "dela" ? delas.length ? `<div class="cartao">${delas.map(w => alheia(w, nivel(w, outra()))).join("")}</div>` : `<p class="vazio">${esc(nome(outra()))} ainda não guardou nenhuma palavra.</p>`
    : l.length ? `<div class="cartao">${l.map(w => `<div class="palavra">${som(w)}<div><p><b lang="en">${esc(w.en)}</b><br>${esc(w.pt)}</p>${w.ex ? `<p class="suave peq" lang="en">${esc(w.ex)}</p>` : ""}${nivel(w, eu)}</div><div style="display:grid;justify-items:end"><button class="bt-texto" data-acao="${w.n >= 4 ? "esqueci" : "aprendi"}" data-id="${esc(w.k)}">${w.n >= 4 ? "Rever" : "Aprendi"}</button><button class="bt-texto" data-acao="editar-palavra" data-id="${esc(w.k)}" id="ed-${esc(w.k)}">Editar</button></div></div>`).join("")}</div>`
    : `<p class="vazio">${filtroVocab === "sei" ? "As palavras que você marcar como aprendidas ficam aqui." : filtroVocab === "estudo" ? "Nenhuma palavra em estudo." : "Seu caderno está vazio. Guarde uma palavra nova ou comece pelas do seu nível."}</p>`;
}
$("vocab-filtros").addEventListener("click", e => { const b = e.target.closest("[data-vf]"); if (b) { filtroVocab = b.dataset.vf; desenhar(); } });
$("nova-palavra").addEventListener("submit", e => {
  e.preventDefault(); const en = $("np-en").value.trim(), pt = $("np-pt").value.trim(), ex = $("np-ex").value.trim(), erro = (t, c) => { $("np-erro").textContent = t; $(c).focus(); };
  $("np-erro").textContent = "";
  if (!limpo(en)) return erro("Escreva a palavra em inglês.", "np-en"); if (!pt) return erro("Escreva o que ela quer dizer.", "np-pt");
  if (minhaPalavra(en)) return erro("Essa palavra já está no seu caderno.", "np-en");
  e.target.reset(); guardarPalavra({en, pt, ex}); avisar(`“${en}” guardada ✓`); $("np-en").focus();
});
function formPalavra(k) {
  const w = itens[k];
  abrirForm("Editar palavra", `<label class="rotulo">Em inglês<input class="campo" id="f-en" lang="en" maxlength="80" value="${esc(w.en)}" autocomplete="off"></label><label class="rotulo">Em português<input class="campo" id="f-pt" maxlength="80" value="${esc(w.pt)}" autocomplete="off"></label><label class="rotulo">Uma frase com ela<input class="campo" id="f-ex" lang="en" maxlength="160" value="${esc(w.ex)}" autocomplete="off"></label><button type="button" class="bt bt-leve" data-acao="apagar-palavra" data-id="${esc(k)}">Tirar do caderno</button>`, () => {
    const en = $("f-en").value.trim(), pt = $("f-pt").value.trim(); if (!limpo(en)) return ["f-en", "Escreva a palavra em inglês."]; if (!pt) return ["f-pt", "Escreva o que ela quer dizer."];
    por(k, dadosPalavra({...w, en, pt, ex: $("f-ex").value.trim()})); avisar("Palavra salva ✓");
  });
}
