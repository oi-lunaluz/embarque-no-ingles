"use strict";
/* ---------- falar ----------
   O navegador escuta e devolve o que entendeu; o site compara com o esperado. O áudio não é guardado nem enviado para o nosso banco.
   aula:fala-<texto>:eu {en, pt, u: última nota, m: melhor nota, t: tentativas, em} */
const Reconhece = self.SpeechRecognition || self.webkitSpeechRecognition, podeFalar = !!Reconhece, podeGravar = !!(navigator.mediaDevices?.getUserMedia && self.MediaRecorder);
const MIC = icone('<path d="M12 4a2.500 2.500 0 0 1 2.500 2.500v5a2.500 2.500 0 0 1-5 0v-5A2.500 2.500 0 0 1 12 4zM6 11a6 6 0 0 0 12 0M12 17v3M9 20h6"/>', 38);
const FALAS = [["fala-le", "Ler em voz alta", "Está em inglês, fale em inglês", '<path d="M12 4a2.500 2.500 0 0 1 2.500 2.500v5a2.500 2.500 0 0 1-5 0v-5A2.500 2.500 0 0 1 12 4zM6 11a6 6 0 0 0 12 0M12 17v3"/>'], ["fala-frase", "Falar frases", "Leia a frase inteira em inglês", '<path d="M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5"/>'], ["fala-pt", "Dizer em português", "Está em inglês, fale o que quer dizer", '<path d="M4 6h9v7H8l-4 3zM13 10h7v9l-3-2h-6v-2"/>'], ["fala-en", "Dizer em inglês", "Está em português, fale em inglês", '<path d="M20 6h-9v7h5l4 3zM11 10H4v9l3-2h6v-2"/>']];
const PEDIDO = {"fala-le": "Leia em inglês", "fala-frase": "Leia a frase em inglês", "fala-pt": "Fale em português o que quer dizer", "fala-en": "Fale em inglês"};
const chaveFala = t => `aula:fala-${resumir(limpo(t))}:${eu}`;
const falasDe = () => Object.entries(itens).filter(([k]) => k.startsWith("aula:fala-") && k.endsWith(":" + eu)).map(([, v]) => v).sort((a, b) => a.u - b.u || (a.em || "").localeCompare(b.em || ""));
function filaFala(tipo) {
  if (tipo === "fala-rever") return falasDe().filter(f => f.u < 80).slice(0, 8).map(f => ({...f, modo: /\s\S+\s\S+/.test(f.en) ? "fala-frase" : "fala-le"}));
  const nota = t => itens[chaveFala(t)]?.u ?? -1, l = embaralhar(praticaveis().flat());
  if (tipo === "fala-frase") {
    const frases = l.map(w => { const t = daTrilha(w.en); return {en: t?.ex || w.ex, pt: t?.exPt || "", a: w.a}; }).filter(f => f.en && f.en.length < 110), apr = TRILHA[nivelDe(eu) - 1].frases.filter(f => f[2] === "apr").map(f => ({en: f[0], pt: f[1], a: "apr"})), vistas = new Set();
    return embaralhar([...apr.slice(0, 1), ...frases.sort((a, b) => nota(a.en) - nota(b.en))].filter(f => !vistas.has(f.en) && vistas.add(f.en)).slice(0, 8)).map(f => ({...f, modo: tipo}));
  }
  return embaralhar((tipo === "fala-le" ? l.sort((a, b) => nota(a.en) - nota(b.en)) : l).slice(0, 8)).map(w => ({...w, modo: tipo}));
}
function comecarFala(tipo) {
  const fila = filaFala(tipo); if (!fila.length) return;
  jogo = {tipo, fila, i: 0, certos: 0, erradas: [], novas: [], total: fila.length, resp: null, voz: "", tenta: 0, bicho: umDe(BICHOS)}; desenharJogo(); scrollTo(0, 0);
}

/* ---------- comparar o que foi ouvido ---------- */
const NUM_EN = {0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 15: "fifteen", 16: "sixteen", 17: "seventeen", 18: "eighteen", 19: "nineteen", 20: "twenty", 30: "thirty", 50: "fifty", 100: "hundred", 1000: "thousand"};
const NUM_PT = {1: "um", 2: "dois", 3: "três", 4: "quatro", 5: "cinco", 6: "seis", 7: "sete", 8: "oito", 9: "nove", 10: "dez", 11: "onze", 12: "doze", 15: "quinze", 20: "vinte", 100: "cem", 1000: "mil"};
const JUNTAS = {"i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is", "there's": "there is", "what's": "what is", "let's": "let us", "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "can not", "cannot": "can not", "won't": "will not", "isn't": "is not", "i'll": "i will", "i'd": "i would", "i've": "i have", "gonna": "going to", "wanna": "want to", "ok": "okay"};
const soltar = t => reta(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(\d)[.,](?=\d{3})/g, "$1");
const fichasEn = t => soltar(t).replace(/\d+/g, n => ` ${NUM_EN[n] || n} `).replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean).flatMap(p => (JUNTAS[p] || p).replace(/'/g, "").split(" "));
const quaseIgual = (a, b) => a === b || b.length > 5 && distancia(a, b) === 1;
/* maior trecho em comum, na ordem: quais fichas do certo foram ouvidas */
function emComum(certo, dito) {
  const n = certo.length, m = dito.length, t = Array.from({length: n + 1}, () => Array(m + 1).fill(0)), ok = Array(n).fill(false);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = quaseIgual(dito[j], certo[i]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (quaseIgual(dito[j], certo[i])) { ok[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  return ok;
}
/* nota de 0 a 100 e, palavra por palavra, o que foi entendido */
function avaliarIngles(certo, ditos) {
  const palavras = [...certo.matchAll(RE_PALAVRA)].map(m => m[0]).concat(/\d/.test(certo) && !RE_PALAVRA.test(certo) ? [certo] : []); RE_PALAVRA.lastIndex = 0; let melhor = null;
  for (const d of ditos) {
    const f = palavras.map(p => fichasEn(p)), ok = emComum(f.flat(), fichasEn(d)), junto = x => x.join(""); let k = 0, por_ = f.map(l => l.map(() => ok[k++]).every(Boolean)), nota = Math.round(ok.filter(Boolean).length / Math.max(1, ok.length) * 100);
    const a = junto(fichasEn(d)), b = junto(f.flat()); if (a === b) { nota = 100; por_ = por_.map(() => true); } else if (palavras.length < 3 && nota < 60 && a) nota = Math.max(nota, Math.round((1 - distancia(a, b) / Math.max(a.length, b.length)) * 75));
    if (!melhor || nota > melhor.nota) melhor = {nota, dito: d, palavras: palavras.map((p, i) => [p, por_[i]])};
  }
  return {...melhor, tipo: melhor.nota >= 80 ? "certo" : melhor.nota >= 50 ? "quase" : "errado"};
}
const SOBRA_PT = new Set("o a os as um uma uns umas de do da dos das se em no na para pra que e eu".split(" "));
const raizPt = p => p.replace(/(oes|ao)$/, "a").replace(/s$/, "").replace(/[oa]$/, "").replace(/r$/, "");
function avaliarPortugues(pt, ditos) {
  const fichas = t => { const l = soltar(t).replace(/\d+/g, n => ` ${soltar(NUM_PT[n] || n)} `).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean), f = l.filter(p => !SOBRA_PT.has(p)); return (f.length ? f : l).map(raizPt); };
  const serveEm = (alvo, dito) => { const a = fichas(alvo), d = fichas(dito); return a.length && a.every(x => d.some(y => x === y || x.length > 4 && distancia(x, y) <= 1)); };
  const alvos = pt.split(/[,;(]| ou /).map(x => x.replace(")", "").trim()).filter(Boolean), dito = ditos.find(d => alvos.some(a => serveEm(a, d)));
  return {tipo: dito ? "certo" : "errado", nota: dito ? 100 : 0, dito: dito || ditos[0]};
}

/* ---------- microfone ---------- */
let escuta = null, relogioVoz, gravador = null, minhaVoz = null;
function pararVoz() { clearTimeout(relogioVoz); const r = escuta; escuta = null; try { r?.abort(); } catch {} if (gravador?.state === "recording") { gravador.descarta = true; gravador.stop(); } if (minhaVoz) { URL.revokeObjectURL(minhaVoz); minhaVoz = null; } }
function escutar(lang, segundos, fim, parcial) {
  if (podeOuvir) speechSynthesis.cancel(); const r = new Reconhece(); escuta = r; Object.assign(r, {lang, interimResults: true, maxAlternatives: 5, continuous: false}); let ditos = [], erro = "", acabou = false;
  const terminar = () => { if (acabou) return; acabou = true; clearTimeout(relogioVoz); if (escuta !== r) return; escuta = null; fim(ditos, erro); };
  r.onresult = e => {
    const l = [...e.results], junta = k => { const p = l.map(x => (x[k] || x[0]).transcript.trim()); return p.length > 1 && p.at(-1).toLowerCase().startsWith(p[0].toLowerCase()) ? p.at(-1) : p.join(" "); };   // alguns celulares repetem o começo a cada resultado
    ditos = [...new Set([0, 1, 2, 3, 4].map(junta))].filter(Boolean); if (escuta === r) parcial(ditos[0] || "");
    if (l.at(-1).isFinal) { try { r.stop(); } catch {} setTimeout(terminar, 700); }
  };
  r.onerror = e => { erro = e.error; }; r.onend = terminar;
  relogioVoz = setTimeout(() => { try { r.stop(); } catch {} setTimeout(terminar, 1500); }, segundos * 1000);
  try { r.start(); } catch { erro = "inicio"; terminar(); }
}
const ERRO_VOZ = {"not-allowed": "O microfone está bloqueado. Libere o microfone para este site nas configurações do navegador e tente de novo.", "service-not-allowed": "O reconhecimento de voz está desligado neste celular. No iPhone, ligue o Ditado em Ajustes, Geral, Teclado.", "audio-capture": "Não achei um microfone neste aparelho.", network: "O reconhecimento de voz precisa de internet. Confira a conexão.", "language-not-supported": "Este navegador não reconhece fala nesse idioma. Tente pelo Chrome."};
function falarAgora() {
  const j = jogo, w = j.fila[j.i]; if (escuta) { try { escuta.stop(); } catch {} return; }
  if (!podeFalar) return gravarVoz();
  j.voz = "ouvindo"; j.resp = null; desenharJogo(); const pt = w.modo === "fala-pt";
  escutar(pt ? "pt-BR" : "en-US", w.modo === "fala-frase" ? 14 : 8, (ditos, erro) => {
    if (jogo !== j || j.fila[j.i] !== w) return; j.voz = "";
    if (!ditos.length) { j.aviso = ERRO_VOZ[erro] || "Não ouvi nada. Chegue mais perto e fale assim que a cor mudar."; return desenharJogo(); }
    j.aviso = ""; julgarFala(pt ? avaliarPortugues(w.pt, ditos) : avaliarIngles(w.en, ditos));
  }, t => { if ($("voz-diz")) $("voz-diz").textContent = `“${t}”`; });
}
function julgarFala(r) {
  const j = jogo, w = j.fila[j.i]; j.resp = r; j.tenta++; if (r.tipo === "certo" && !w.contou) { w.contou = 1; j.certos++; if (w.modo !== "fala-le" && w.modo !== "fala-frase") anotarResposta(w, true); }
  if (w.modo !== "fala-pt") { const k = chaveFala(w.en), a = itens[k]; por(k, {en: w.en, pt: w.pt, u: r.nota, m: Math.max(a?.m || 0, r.nota), t: (a?.t || 0) + 1, em: hoje()}); }
  j.seguidas = r.tipo === "certo" ? (j.seguidas || 0) + 1 : 0; if (r.tipo === "certo") confetinho(); desenharJogo(); if (r.tipo !== "certo" && w.modo !== "fala-pt") ouvirSePuder(w.en);
}
/* gravar para se ouvir e comparar: fica só na memória da página */
async function gravarVoz() {
  if (gravador?.state === "recording") return gravador.stop(); if (!podeGravar) return avisar("Este navegador não grava áudio.");
  if (podeOuvir) speechSynthesis.cancel(); const j = jogo, i = j.i; let fluxo; try { fluxo = await navigator.mediaDevices.getUserMedia({audio: true}); } catch { return avisar("Libere o microfone para gravar."); }
  if (jogo !== j || j.i !== i) return fluxo.getTracks().forEach(t => t.stop());
  const g = gravador = new MediaRecorder(fluxo), partes = []; g.ondataavailable = e => e.data.size && partes.push(e.data);
  g.onstop = () => { clearTimeout(relogioVoz); fluxo.getTracks().forEach(t => t.stop()); if (g.descarta || jogo !== j || j.i !== i) return; if (minhaVoz) URL.revokeObjectURL(minhaVoz); minhaVoz = URL.createObjectURL(new Blob(partes, {type: g.mimeType || "audio/mp4"})); j.gravando = false; desenharJogo(); tocarMinha(); };
  g.start(); j.gravando = true; desenharJogo(); relogioVoz = setTimeout(() => g.state === "recording" && g.stop(), 10000);
}
const tocarMinha = () => { if (minhaVoz) { if (podeOuvir) speechSynthesis.cancel(); new Audio(minhaVoz).play().catch(() => {}); } };

function desenharFala(topo, barra) {
  const j = jogo, w = j.fila[j.i], r = j.resp, ouvindo = j.voz === "ouvindo", ingles = w.modo !== "fala-en", certo = r?.tipo === "certo";
  const compara = podeGravar && w.modo !== "fala-pt" ? `<div class="checks compara">${podeOuvir ? `<button class="bt bt-leve" data-acao="ouvir" data-id="${esc(w.en)}">${SOM} A certa</button>` : ""}<button class="bt bt-leve${j.gravando ? " gravando" : ""}" data-acao="gravar-voz" id="gravar-voz">${j.gravando ? "Parar" : minhaVoz ? "Gravar de novo" : "Gravar a minha"}</button>${minhaVoz && !j.gravando ? `<button class="bt bt-leve" data-acao="tocar-minha" id="tocar-minha">Ouvir a minha</button>` : ""}</div>` : podeOuvir && r ? `<div class="checks compara"><button class="bt bt-leve" data-acao="ouvir" data-id="${esc(w.en)}">${SOM} Ouvir em inglês</button></div>` : "";
  const volta = r ? `<div class="volta com-cena ${certo ? "certo" : r.tipo === "errado" ? "errado" : ""}" role="status"><div><b>${r.livre ? "Boa! Seguimos." : certo ? r.nota === 100 ? "✓ Perfeito!" : "✓ Deu para entender bem!" : r.tipo === "quase" ? "Quase! Faltou um pedaço." : w.modo === "fala-pt" ? "Não era o que eu esperava." : "Ainda não entendi essa."}</b>
      ${r.livre || r.nota === 100 && w.modo !== "fala-pt" ? "" : `<p>Eu entendi: <b lang="${w.modo === "fala-pt" ? "pt" : "en"}">${esc(r.dito)}</b></p>`}${r.palavras?.length > 1 && !certo || r.palavras?.length > 2 ? `<p class="fala-palavras" lang="en">${r.palavras.map(([p, ok]) => `<span class="${ok ? "foi" : "nao-foi"}">${esc(p)}</span>`).join(" ")}</p>${r.palavras.some(p => !p[1]) ? `<p class="peq">As sublinhadas não ficaram claras. Toque nelas para ouvir.</p>` : ""}` : ""}
      ${w.modo === "fala-frase" ? "" : `<p><span lang="en">${esc(w.en)}</span>${w.pt ? `: ${esc(w.pt)}` : ""}</p>`}</div>${cena(certo ? "certo" : "errado", certo ? j.seguidas > 2 ? `${j.seguidas}x!` : umDe(FESTEJOS) : r.palavras ? (r.palavras.find(p => !p[1])?.[0][0] || "?").toUpperCase() : "?", w.quem ||= sortearQuem())}</div>` : "";
  $("jogo").innerHTML = `${topo}${barra(j.i + 1, j.total)}<p class="suave fala-pedido">${PEDIDO[w.modo]}</p><div class="cartao fala">${etiquetaAssunto(w.a)}<p class="pergunta${w.modo === "fala-frase" ? " longa" : ""}" ${ingles ? 'lang="en"' : ""}>${esc(ingles ? w.en : w.pt)}</p>${["fala-frase"].includes(w.modo) && w.pt ? `<p class="suave">${esc(w.pt)}</p>` : ""}
    ${!r && podeOuvir && ["fala-le", "fala-frase"].includes(w.modo) ? `<button class="bt-texto" data-acao="ouvir" data-id="${esc(w.en)}">Ouvir antes</button>` : ""}
    ${certo ? "" : `<button class="mic${ouvindo || !podeFalar && j.gravando ? " ouvindo" : ""}" data-acao="falar-agora" id="mic" aria-label="${ouvindo ? "Terminei de falar" : "Falar"}">${MIC}</button><p class="suave" id="voz-diz" aria-live="polite">${ouvindo ? "Estou ouvindo, pode falar" : j.aviso ? esc(j.aviso) : r ? "Toque para tentar de novo" : podeFalar ? "Toque e fale" : "Toque, fale e toque de novo para se ouvir"}</p>`}</div>
    ${volta}${r || !podeFalar ? compara : ""}
    <div class="${certo || r?.livre ? "" : "dupla"}" style="margin-top:14px;display:grid">${certo ? "" : r && w.modo === "fala-pt" || r && w.modo === "fala-en" ? `<button class="bt bt-leve" data-acao="fala-valeu" id="fala-valeu">Eu falei certo</button>` : !podeFalar && minhaVoz ? `<button class="bt bt-leve" data-acao="fala-valeu" id="fala-valeu">Saiu bem</button>` : `<span></span>`}<button class="bt ${certo ? "bt-cheio" : "bt-leve"}" data-acao="fala-proxima" id="fala-proxima">${j.i + 1 < j.total ? certo || r ? "Próxima" : "Pular" : "Ver resultado"}</button></div>`;
  if (certo) $("fala-proxima").focus({preventScroll: true});
}
function proximaFala() { const j = jogo, w = j.fila[j.i]; pararVoz(); if (!w.contou) j.erradas.push(w); Object.assign(j, {resp: null, voz: "", aviso: "", gravando: false}); if (++j.i >= j.total) j.fim = true; desenharJogo(); scrollTo(0, 0); }
const ACOES_FALA = {"falar-agora": falarAgora, "gravar-voz": gravarVoz, "tocar-minha": tocarMinha, "fala-proxima": proximaFala, "fala-valeu": () => { const w = jogo.fila[jogo.i]; julgarFala({tipo: "certo", nota: podeFalar ? Math.max(80, jogo.resp?.nota || 0) : 80, livre: true, dito: ""}); w.contou = 1; }};

/* na tela Palavras: os quatro jeitos de falar e como está a pronúncia */
function desenharFalas(pode) {
  const l = falasDe(), boas = l.filter(f => f.u >= 80).length, fracas = l.filter(f => f.u < 80);
  $("falas").innerHTML = FALAS.map(([id, t, d, ic]) => `<button id="treino-${id}" data-acao="treinar" data-id="${id}" ${pode && (podeFalar || podeGravar) ? "" : "disabled"}>${icone(ic, 26)}<b>${t}</b><span>${d}</span></button>`).join("");
  $("falas-nota").textContent = podeFalar ? "Toque no microfone e fale: o celular escreve o que entendeu e mostra o que não ficou claro." : podeGravar ? "Este navegador não entende fala, mas dá para gravar e se comparar. No Chrome ou no Safari ele também corrige." : "Para falar, abra o site no Chrome ou no Safari.";
  $("falas-resumo").innerHTML = l.length ? `<div class="cartao falas-resumo"><p><b class="num">${boas} de ${l.length}</b> já saem claras na sua voz</p><div class="barra"><i style="width:${boas / l.length * 100}%"></i></div>${fracas.length ? `<p class="suave peq">Para treinar mais:</p><div class="falas-fracas">${fracas.slice(0, 8).map(f => `<button data-acao="ouvir" data-id="${esc(f.en)}"><span lang="en">${esc(f.en.length > 34 ? f.en.slice(0, 32) + "…" : f.en)}</span> <small class="num">${f.u}%</small></button>`).join("")}</div><button class="bt bt-leve" data-acao="treinar" data-id="fala-rever" id="treino-fala-rever">Treinar ${fracas.length === 1 ? "essa" : `essas ${Math.min(8, fracas.length)}`}</button>` : `<p class="suave peq">✓ Nenhuma pendente por enquanto.</p>`}</div>` : "";
}
