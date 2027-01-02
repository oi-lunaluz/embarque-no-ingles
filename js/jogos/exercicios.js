"use strict";
/* ---------- exercícios ---------- */
let jogo = null;
function comecar(tipo) {
  if (tipo.startsWith("fala")) return comecarFala(tipo); if (tipo === "caca") return comecarCaca(); if (tipo === "come") return comecarCome();
  const vistas = palavrasNivel().filter(w => minhaPalavra(w.en));
  const fila = tipo === "aprender" ? porAprender().slice(0, 6) : tipo === "rever" ? vistas : tipo === "flash" ? (paraFlash().length ? paraFlash() : palavrasDe(eu).filter(w => w.n < 4)).slice(0, 20)
    : tipo === "teste" ? misturado(embaralhar(palavrasNivel()).slice(0, 10)) : tipo === "novas" ? misturado(embaralhar(recentes)) : tipo === "misto" ? misturado(sortear(10))
    : tipo === "foto" ? embaralhar(praticaveis().flat().filter(adivinhavel).slice(0, 10)) : tipo === "frase" ? embaralhar(praticaveis().flat().map(comLacuna).filter(Boolean).slice(0, 10)) : sortear(tipo === "pares" ? 6 : 10);
  if (!fila.length) return;
  jogo = {tipo, fila, cheio: pontosNoNivel(eu) >= PONTOS_NIVEL, i: 0, certos: 0, erradas: [], novas: [], total: fila.length, resp: null, vira: false, bicho: umDe(BICHOS), seguidas: 0};
  if (tipo === "pares") { jogo.esq = embaralhar(fila.map((_, i) => i)); jogo.dir = embaralhar(fila.map((_, i) => i)); jogo.ok = new Set(); jogo.sel = null; jogo.falhas = new Set(); }
  desenharJogo(); scrollTo(0, 0); if (["ouvir", "aprender", "rever"].includes(tipo)) ouvirSePuder(fila[0].en);
}
function parar() { jogo = null; pararVoz(); if (podeOuvir) speechSynthesis.cancel(); $("jogo").innerHTML = ""; desenharJogo(); desenhar(); scrollTo(0, 0); }
function distancia(a, b) { let l = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const m = [i]; for (let j = 1; j <= b.length; j++) m[j] = Math.min(l[j] + 1, m[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = m; } return l[b.length]; }
function desenharJogo() {
  if (jogo?.fila && !jogo.tipo.startsWith("fala")) adiantarFoto(jogo.fila[jogo.i + 1]);
  $("vocab-casa").hidden = !!jogo; $("jogo").hidden = !jogo; if (!jogo) return;
  if (jogo.tipo === "laranjas") return desenharLaranjas();
  const j = jogo, w = j.fila[j.i], modo = w?.modo || j.tipo, tit = {flash: "Flashcards", aprender: "Palavras novas", rever: "Rever as palavras", novas: "Praticar as novas", "fala-rever": "Falar de novo"}[j.tipo] || (j.tipo === "teste" ? `Teste do nível ${j.passou ? dadosNivel(eu).n - 1 : dadosNivel(eu).n}` : [...TREINOS, ...FALAS].find(t => t[0] === j.tipo)[1]);
  const topo = `<div class="jogo-topo"><h1 style="font-size:1.5rem">${tit}</h1><button class="bt-texto" data-acao="parar-jogo">Sair</button></div>`;
  const nomeCada = {flash: "Carta", aprender: "Palavra", rever: "Palavra"}[j.tipo] || "Pergunta";
  const conta = j.i < j.total ? `<b>${nomeCada} ${j.i + 1}</b> de ${j.total}` : `<b>Revendo os erros</b>, ${j.i - j.total + 1} de ${j.fila.length - j.total}`;
  const barra = (f, t) => { const de = j.andou ?? 0, ate = f / t * 100; j.andou = ate; return `<p class="contagem num" id="conta">${conta}</p><div class="trilho ${eu}"><div class="barra"><i style="width:${ate}%;background:var(--p)"></i></div><span class="anda${de !== ate ? " andando" : ""}" style="--de:${de}%;--ate:${ate}%">${bicho(j.bicho ||= umDe(BICHOS), 36)}</span></div>`; };
  if (["aprender", "rever"].includes(j.tipo)) return desenharAprender(topo, barra);
  if (j.fim || !w) {
    const err = [...new Set(j.erradas.map(x => x.en))];
    if (!j.contou) { j.contou = 1; const d = dadosNivel(eu), n = itens[`aula:treinos:${eu}`]?.n || 0, lista = [[`aula:treinos:${eu}`, {n: n + 1, s: segundaDe(hoje()), q: (itens[`aula:treinos:${eu}`]?.s === segundaDe(hoje()) ? itens[`aula:treinos:${eu}`].q : 0) + 1}], [`aula:conta:${eu}`, contaDoTreino(j)]]; j.precisa = j.cheio ? 7 : 9; j.passou = j.tipo === "teste" && j.certos >= j.precisa;
      if (j.passou) lista.push([`aula:nivel:${eu}`, {n: d.n + 1, b: pontos(eu) + 10, em: hoje()}]); porVarios(lista); j.medalhas = conferirMedalhas(); j.boa = j.tipo === "teste" ? j.passou : j.total > 1 && j.certos / j.total >= .7; if (j.boa || j.medalhas.length) confete(); }
    const recado = `<p class="zoeira">${esc(j.frase ||= zoar(j.perfeito ? "perfeito" : j.boa ? "fimbom" : "fimruim"))}</p>`, premio = (j.perfeito ? `<div class="premio">${bicho("coelho", 54)}<div><b>100%! Você ganhou um minijogo</b><button class="bt bt-cheio" data-acao="premio" id="premio">Jogar agora</button></div></div>` : "") + novasHtml(j.medalhas), fala = j.tipo.startsWith("fala"), festa = j.boa ? turma(j.perfeito ? "100%" : "Yes!") : `<div class="turma">${personagem(j.bicho || eu, "♥")}</div>`;
    if (j.tipo === "teste") {
      const d = dadosNivel(eu); $("jogo").innerHTML = `${topo}<div class="cartao resultado">${festa}<span class="selo-nivel grande ${eu} num">${Math.min(FIM, d.n)}</span><h2 tabindex="-1" id="jogo-fim">${j.passou ? d.n > FIM ? "Você terminou todos os níveis!" : `Você subiu para o nível ${d.n}: ${NOMES_NIVEL[d.n - 1]}` : `Foram ${j.certos} de ${j.total}. Precisa de ${j.precisa} para subir`}</h2>${recado}<p>${j.passou ? `Acertou ${j.certos} de ${j.total}.${d.n > FIM ? "" : " Tem 12 palavras novas esperando você."}` : "Pode tentar de novo quando quiser, as perguntas mudam."}</p>${err.length ? `<p>Foram para os seus flashcards: <b lang="en">${err.map(esc).join(", ")}</b></p>` : ""}<div class="checks">${j.passou ? "" : `<button class="bt bt-cheio" data-acao="treinar" data-id="misto">Treinar mais um pouco</button><button class="bt bt-leve" data-acao="treinar" data-id="teste">Tentar de novo</button>`}<button class="bt bt-leve" data-acao="parar-jogo">Voltar às palavras</button></div>${premio}</div>`;
      if (!j.festa) { j.festa = 1; $("jogo-fim").focus({preventScroll: true}); } return;
    }
    $("jogo").innerHTML = `${topo}<div class="cartao resultado">${festa}<h2 tabindex="-1" id="jogo-fim">${fala ? `${j.certos} de ${j.total} saíram claras` : j.tipo === "flash" ? `${j.certos} de ${j.total} você sabia` : `Você acertou ${j.certos} de ${j.total}`}</h2>${recado}${j.novas.length ? `<p>✓ Aprendidas: <b lang="en">${j.novas.map(esc).join(", ")}</b></p>` : ""}${premio}${err.length ? `<p>${fala ? "Para treinar mais" : j.tipo === "flash" ? "Estas continuam nos flashcards" : "Estas foram para os seus flashcards"}: <b lang="en">${err.map(esc).join(", ")}</b></p>` : `<p>Nenhum erro. ✓</p>`}<div class="checks"><button class="bt bt-cheio" data-acao="treinar" data-id="${j.tipo}">Fazer mais uma</button>${j.tipo !== "flash" && !fala && err.length ? `<button class="bt bt-leve" data-acao="treinar" data-id="flash">Ver os flashcards</button>` : ""}<button class="bt bt-leve" data-acao="parar-jogo">Voltar às palavras</button></div></div>`;
    if (!j.festa) { j.festa = 1; $("jogo-fim").focus({preventScroll: true}); } return;
  }
  if (j.tipo.startsWith("fala")) return desenharFala(topo, barra);
  if (j.tipo === "flash") {
    $("jogo").innerHTML = `${topo}${barra(Math.min(j.i + 1, j.total), j.total)}<div class="ficha"><button data-acao="virar-ficha" id="ficha" class="${eu}${j.vira ? " virada" : ""}" aria-label="${j.vira ? esc(w.pt) : esc(w.en) + ". Toque para ver a tradução"}"><span class="face"><b lang="en">${esc(w.en)}</b><span class="suave">Toque para virar</span></span><span class="face verso">${temFoto(w) ? `<span class="foto-mini" style="background-image:url(&quot;${urlFoto(w.en).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29")}&quot;)"></span>` : ""}<b>${esc(w.pt)}</b>${w.ex ? `<span lang="en">${esc(w.ex)}</span>` : ""}</span></button></div>
      <div class="dupla"><button class="bt bt-leve" data-acao="ficha-nao" id="ficha-nao">Ainda não sei</button><button class="bt bt-cheio" data-acao="ficha-sim" id="ficha-sim">Já sei</button></div><div style="display:grid;justify-items:center;margin-top:10px"><button class="bt-texto" data-acao="ouvir" data-id="${esc(w.en)}">Ouvir a palavra</button></div>`; return;
  }
  if (j.tipo === "caca") return desenharCaca(topo); if (j.tipo === "come") return desenharCome(topo);
  if (j.tipo === "pares") {
    const col = (l, lado) => `<div>${l.map(i => `<button data-par="${lado}${i}" ${lado === "e" ? 'lang="en"' : ""} class="${j.ok.has(i) ? "ok" : j.nao === lado + i ? "nao" : ""}" ${j.ok.has(i) ? "disabled" : ""} aria-pressed="${j.sel === lado + i}">${esc(lado === "e" ? j.fila[i].en : j.fila[i].pt)}</button>`).join("")}</div>`;
    $("jogo").innerHTML = `${topo}<p class="contagem num" id="conta"><b>${j.ok.size} de ${j.fila.length}</b> pares formados</p><p class="suave">Toque em uma palavra e depois na tradução dela.</p><div class="pares">${col(j.esq, "e")}${col(j.dir, "d")}</div>`; return;
  }
  const r = j.resp, certa = modo === "frase" ? w.alvo : w.en, escreve = ["escrever", "foto", "ouvir", "frase"].includes(modo); j.certa = certa; j.escreve = escreve && j.tipo !== "teste";
  if (w.dica === undefined) w.dica = j.escreve ? ajudaPara(w, certa) : null;
  const perg = etiquetaAssunto(w.a).replace("assunto\"", "assunto\" style=\"margin-top:18px\"") + (modo === "foto" ? `${fotoHtml(w, true)}${w.dica && !r ? "" : `<p class="suave foto-dica">Começa com <b lang="en">${esc(w.en[0].toUpperCase())}</b> e tem ${soLetras(w.en).length} letras${w.en.includes(" ") ? `, em ${w.en.split(" ").length} palavras` : ""}</p>`}` : modo === "escrever" || modo === "escolha" ? `<p class="pergunta">${esc(w.pt)}</p>` : modo === "ouvir" ? `<div style="display:grid;justify-items:center;margin:24px 0"><button class="tocar" style="width:88px;height:88px" data-acao="ouvir" data-id="${esc(w.en)}" aria-label="Ouvir de novo">${SOM.replace(/"22"/g, '"38"')}</button></div>` : `<p class="pergunta" lang="en">${esc(w.antes)}<span style="border-bottom:3px solid;padding:0 1.2em"></span>${esc(w.depois)}</p><p class="suave">${esc(w.frasePt)}</p>`);
  if (modo === "escolha" && !r) {
    w.op ||= embaralhar([w.en, ...embaralhar(TRILHA.slice(0, Math.max(2, nivelDe(eu))).flatMap(x => x.palavras).filter(y => y.pt !== w.pt && limpo(y.en) !== limpo(w.en))).slice(0, 3).map(y => y.en)]);
    $("jogo").innerHTML = `${topo}${barra(Math.min(j.i + 1, j.total), j.total)}${perg}<div class="escolhas">${w.op.map((o, i) => `<button lang="en" data-acao="escolher" data-id="${esc(o)}" id="op-${i}">${esc(o)}</button>`).join("")}</div>`; return;
  }
  $("jogo").innerHTML = `${topo}${barra(Math.min(j.i + 1, j.total), j.total)}${perg}<form id="jogo-form" novalidate>${r && escreve && r.tipo !== "certo" ? mostrarErro(r.dado, certa) : !r && w.dica ? campoCasas(w.dica, certa) : `<label class="rotulo" style="margin-top:14px">${modo === "frase" ? "A palavra que falta" : modo === "escolha" ? "Você escolheu" : "Em inglês"}<input class="campo" id="jogo-r" lang="en" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="100" value="${esc(r?.dado)}" ${r ? "readonly" : ""} enterkeyhint="go"></label>`}
    ${r ? `<div class="volta com-cena ${r.tipo === "certo" ? "certo" : r.tipo === "errado" ? "errado" : ""}" role="status"><div><b>${r.tipo === "certo" ? j.seguidas > 2 ? `✓ ${j.seguidas} seguidas!` : "✓ Isso!" : r.tipo === "quase" ? "Quase! Só um detalhe." : "Ainda não. Foi para os flashcards."}</b>${j.escreve && r.tipo === "certo" && w.dica ? `<p class="peq">${r.prox ? "Na próxima, menos letras prontas." : "Na próxima, você escreve sem ajuda."}</p>` : ""}<p><span lang="en">${esc(w.en)}</span>: ${esc(w.pt)}</p>${daTrilha(w.en)?.ex || w.ex ? `<p class="peq" lang="en" style="margin-top:4px">${esc(daTrilha(w.en)?.ex || w.ex)}</p>` : ""}${j.escreve && r.tipo !== "certo" ? proximaVez(r.prox) : ""}</div>${cena(r.tipo === "certo" ? "certo" : "errado", r.frase ||= zoar(r.tipo === "certo" ? j.seguidas > 2 ? "seguidas" : "certo" : !limpo(r.dado) ? "vazio" : r.tipo), r.quem ||= sortearQuem())}</div>` : ""}
    <div class="${r ? "" : "dupla"}" style="margin-top:14px;display:grid">${r ? "" : `<button type="button" class="bt bt-leve" data-acao="nao-sei">Não sei</button>`}<button class="bt bt-cheio" id="jogo-ir">${r ? j.i + 1 < j.fila.length ? j.i + 1 === j.total ? "Rever os erros" : "Próxima" : "Ver resultado" : "Conferir"}</button></div></form>`;
  $(r ? "jogo-ir" : "jogo-r").focus({preventScroll: true});
}
/* conhecer a palavra antes de praticar: ouvir, ler, ver em uma frase */
function desenharAprender(topo, barra) {
  const j = jogo, w = j.fila[j.i], novo = j.tipo === "aprender";
  if (!w) {
    const falta = porAprender().length;
    $("jogo").innerHTML = `${topo}<div class="cartao resultado"><h2 tabindex="-1" id="jogo-fim">${novo ? j.total === 1 ? "Mais uma palavra conhecida" : `${j.total} palavras conhecidas` : "Todas revistas"} ✓</h2><ul class="lista-novas">${j.fila.map(x => `<li><b lang="en">${esc(x.en)}</b><span>${esc(x.pt)}</span></li>`).join("")}</ul><div class="checks"><button class="bt bt-cheio" data-acao="treinar" data-id="${novo ? "novas" : "misto"}" id="praticar-novas">Praticar agora, ${novo ? Math.min(10, j.total * 3) : quantas("misto")} perguntas</button>${novo && falta ? `<button class="bt bt-leve" data-acao="treinar" data-id="aprender">Aprender mais ${Math.min(6, falta)}</button>` : ""}<button class="bt bt-leve" data-acao="parar-jogo">Voltar às palavras</button></div></div>`;
    $("jogo-fim").focus({preventScroll: true}); return;
  }
  const t = daTrilha(w.en) || w, m = achaNaFrase(w.en, t.ex);
  $("jogo").innerHTML = `${topo}${barra(j.i + 1, j.total)}<div class="cartao conhecer ${eu}">${fotoHtml(w)}${etiquetaAssunto(w.a)}<p class="nova-en" lang="en">${esc(w.en)}</p><p class="nova-pt">${esc(w.pt)}</p>${podeOuvir ? `<button class="bt bt-leve ouvir-nova" data-acao="ouvir" data-id="${esc(w.en)}">${SOM} Ouvir a palavra</button>` : ""}${t.ex ? `<div class="exemplo"><p lang="en">${m ? `${esc(t.ex.slice(0, m.index))}<mark>${esc(m[0])}</mark>${esc(t.ex.slice(m.index + m[0].length))}` : esc(t.ex)}</p><p class="suave">${esc(t.exPt)}</p>${podeOuvir ? `<button class="bt-texto" data-acao="ouvir" data-id="${esc(t.ex)}">Ouvir a frase</button>` : ""}</div>` : ""}</div>
    <div class="dupla" style="margin-top:14px">${novo ? `<button class="bt bt-leve" data-acao="ja-sabia" id="ja-sabia">Já sabia essa</button>` : `<button class="bt bt-leve" data-acao="nova-antes" ${j.i ? "" : "disabled"}>Anterior</button>`}<button class="bt bt-cheio" data-acao="nova-vista" id="nova-vista">${j.i + 1 < j.total ? "Próxima" : "Terminar"}</button></div>${novo && j.i ? `<div style="display:grid;justify-items:center;margin-top:6px"><button class="bt-texto" data-acao="nova-antes">Voltar para a anterior</button></div>` : ""}`;
}
/* "já sabia" entra no caderno como firme; as outras começam do zero */
function passarNova(n) {
  const j = jogo, w = j.fila[j.i]; if (j.tipo === "aprender" && !minhaPalavra(w.en)) guardarPalavra(w, n ? {n, v: somarDias(hoje(), ESPERA[n])} : {});
  j.i++; if (j.i >= j.fila.length) recentes = j.fila.map(x => minhaPalavra(x.en) || x); desenharJogo(); scrollTo(0, 0); if (j.fila[j.i]) ouvirSePuder(j.fila[j.i].en);
}
function responder(dado) {
  const j = jogo, w = j.fila[j.i], teste = j.tipo === "teste", a = limpo(dado), b = limpo(j.certa), tipo = a === b ? "certo" : a && b.length > 3 && distancia(a, b) === 1 ? "quase" : "errado";
  j.resp = {dado, tipo}; const alvo = w; if (j.escreve) j.resp.prox = anotarEscrita(w, j.certa, dado, tipo === "certo")?.m;
  if (tipo === "certo" || (teste && tipo === "quase")) { if (!w.repetida) j.certos++; anotarResposta(alvo, true); } else if (tipo === "errado") { if (!w.repetida) j.erradas.push(w); anotarResposta(alvo, false); }
  j.seguidas = tipo === "certo" ? j.seguidas + 1 : 0; if (j.seguidas && j.seguidas % 3 === 0) confetinho();
  if (tipo !== "certo" && !w.repetida && !teste) j.fila.push({...w, repetida: true, dica: undefined});
  if (j.tipo !== "ouvir") ouvirSePuder(w.en); desenharJogo();
}
const ouvirSePuder = t => { if (podeOuvir) ouvir(t); };
$("jogo").addEventListener("submit", e => {
  e.preventDefault(); const j = jogo; if (!j) return;
  if (!j.resp) { const v = $("jogo-r").value.trim(), d = j.fila[j.i].dica; if (!v) { $("jogo-r").focus(); return; } return responder(d ? montar(d.m, j.certa, v) : v); }
  j.resp = null; j.i++; if (j.i >= j.fila.length) j.fim = true; desenharJogo(); if (!j.fim && j.tipo === "ouvir") ouvir(j.fila[j.i].en);
});
$("jogo").addEventListener("click", e => {
  const b = e.target.closest("[data-par]"), j = jogo; if (!b || !j) return;
  const v = b.dataset.par; j.nao = null;
  if (!j.sel || j.sel[0] === v[0]) { j.sel = j.sel === v ? null : v; return desenharJogo(); }
  const x = +j.sel.slice(1), y = +v.slice(1), en = j.sel[0] === "e" ? x : y; j.sel = null;
  if (j.fila[x].pt === j.fila[y].pt) { j.ok.add(en); if (!j.falhas.has(en)) { j.certos++; anotarResposta(j.fila[en], true); } if (j.ok.size === j.fila.length) j.fim = true; }
  else { j.nao = v; if (!j.falhas.has(en)) { j.falhas.add(en); j.erradas.push(j.fila[en]); anotarResposta(j.fila[en], false); } }
  desenharJogo();
});
function respostaFicha(sabe) {
  const j = jogo, w = j.fila[j.i]; if (sabe) { if (!w.repetida) j.certos++; anotarResposta(w, true); } else { if (!w.repetida) j.erradas.push(w); anotarResposta(w, false); if (!w.repetida) j.fila.push({...w, repetida: true}); }
  j.i++; j.vira = false; if (j.i >= j.fila.length) j.fim = true; desenharJogo(); $("ficha")?.focus({preventScroll: true});
}
