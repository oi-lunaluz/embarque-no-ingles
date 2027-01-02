"use strict";
/* ---------- navegação e desenho ---------- */
const TELAS = ["hoje", "plano", "palavras", "videos", "series", "cartas", "ideias", "ajustes"];
let tela = "hoje";
function mostrar(t) {
  tela = TELAS.includes(t) ? t : "hoje"; TELAS.forEach(x => $("tela-" + x).hidden = x !== tela);
  const links = [...document.querySelectorAll(".menu a,#mais a")], marca = (x, sim) => sim ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current");
  links.forEach(a => marca(a, a.hash === "#" + tela)); marca($("abrir-mais"), !!document.querySelector("#mais a[aria-current]"));
  if (tela === "ajustes" && sessao) verColegas();
}
function irPara(t) { mostrar(t); scrollTo(0, 0); try { history.pushState(null, "", "#" + t); } catch {} }
const abrirTela = t => { irPara(t); desenhar(); };
for (const id of ["menu", "mais"]) $(id).addEventListener("click", e => { const a = e.target.closest("a"); if (a) { e.preventDefault(); $("mais").close(); if (jogo) parar(); abrirTela(a.hash.slice(1)); } else if (e.target === $("mais")) $("mais").close(); });
for (const ev of ["popstate", "hashchange"]) addEventListener(ev, () => { if (/^#(convite|senha|dupla)-/.test(location.hash)) return location.reload(); mostrar(location.hash.slice(1)); desenhar(); });
const DESENHO = {hoje: () => desenharHoje(), plano: () => desenharPlano(), palavras: () => desenharVocab(), videos: () => desenharVideos(), series: () => desenharSeries(), cartas: () => desenharCartas(), ideias: () => desenharIdeias(), ajustes: () => desenharJeito()};
function desenhar() {
  desenharEstado(); if (!perfil) return;
  const ativo = document.activeElement, foco = ativo?.id, cursor = ativo?.tagName === "TEXTAREA" ? ativo.selectionStart : null;
  document.documentElement.dataset.cor = corDe("eu");
  $("abrir-ajustes").innerHTML = `${rosto("eu")}<span>${esc(nome(eu))}</span>`; $("hoje-titulo").textContent = temDupla() ? "Hoje" : `Oi, ${nome(eu)}!`;
  DESENHO[tela]();
  if (foco && document.activeElement?.id !== foco) { $(foco)?.focus({preventScroll: true}); if (cursor !== null) $(foco)?.setSelectionRange?.(cursor, cursor); }
}

/* ---------- o que cada botão faz ---------- */
const ACOES = {
  "ir-estudos": () => { miniDia = miniMes = null; abrirTela("hoje"); }, "ir-aula": d => { miniDia = d; miniMes = null; abrirTela("hoje"); },
  "abrir-ingles": () => { planoSem = null; if (aulaDoDia(hoje())) abertos.add(hoje()); abrirTela("plano"); },
  "abrir-aula": d => { planoSem = aulaDoDia(d).s; abertos.clear(); abertos.add(d); abrirTela("plano"); $("det-" + d).scrollIntoView({block: "start"}); },
  "abrir-carta": s => { cartaSem = +s; abrirTela("cartas"); }, "abrir-vocab": () => abrirTela("palavras"), "abrir-ideias": () => abrirTela("ideias"),
  "fiz-isso": x => { const [d, o] = x.split("|"), r = registro(d, eu); marcarDia(d, r.ok && r.o === o ? {ok: false, o: null} : {ok: true, o}); },
  "editar-dia": formDia, "semana-antes": () => { planoSem = Math.max(0, semVista() - 1); desenhar(); }, "semana-depois": () => { planoSem = Math.min(CURSO.length - 1, semVista() + 1); desenhar(); }, "mais-passo": () => $("f-passos-dia").insertAdjacentHTML("beforeend", linhaPasso()), "tira-passo": i => $("lp-" + i).remove(), "dia-original": k => { $("janela").close(); por(k, null); avisar("Aula original de volta ✓"); }, "inicio-curso": formInicioCurso,
  "semana-padrao": () => { const antes = itens["aula:semana"]; por("aula:semana", null); avisar("Semana original de volta ✓", "Desfazer", () => antes && por("aula:semana", antes)); },
  "ouvir": ouvir, "treinar": comecar, "parar-jogo": parar, "nao-sei": () => responder(""), "escolher": o => responder(o), "nova-vista": () => passarNova(0), "ja-sabia": () => passarNova(3), "nova-antes": () => { jogo.i--; desenharJogo(); ouvirSePuder(jogo.fila[jogo.i].en); }, "virar-ficha": () => { jogo.vira = !jogo.vira; $("ficha").classList.toggle("virada", jogo.vira); $("ficha").setAttribute("aria-label", jogo.vira ? jogo.fila[jogo.i].pt : jogo.fila[jogo.i].en); }, "ficha-sim": () => respostaFicha(true), "ficha-nao": () => respostaFicha(false),
  "creditos-fotos": creditosFotos, ...ACOES_CACA, ...ACOES_COME, ...ACOES_FALA, "premio": comecarLaranjas, "ver-medalhas": () => { if (jogo) parar(); abrirTela("ajustes"); $("sec-medalhas").scrollIntoView({block: "start"}); },
  "copiar-palavra": x => { const [en, pt, ex, a] = x.split("|"); if (!minhaPalavra(en)) guardarPalavra({en, pt, ex, a}); avisar(`“${en}” guardada ✓`); }, "guardar-semana": () => { const l = palavrasNivel().filter(w => !minhaPalavra(w.en)); porVarios(l.map(w => [`aula:palavra-${novoId()}:${eu}`, dadosPalavra(w)])); avisar(`${l.length} palavras guardadas ✓`); },
  "aprendi": k => { guardarPalavra({...itens[k], k}, {n: 4}); avisar(`Aprendida: ${itens[k].en} ✓`); }, "esqueci": k => { guardarPalavra({...itens[k], k}, {n: 0, v: hoje()}); avisar("Voltou para os flashcards."); }, "editar-palavra": formPalavra, "apagar-palavra": k => { $("janela").close(); const antes = itens[k]; por(k, null); avisar("Palavra tirada do caderno.", "Desfazer", () => por(k, antes)); },
  "abrir-videos": () => abrirTela("videos"), "novo-video": () => formVideo(), "excluir-video": id => excluir("aula", id, "Vídeo excluído."),
  "vi-video": id => { const r = registroVideo(id, eu), ok = !r.ok; por(`aula:vi-${id}:${eu}`, {...r, ok, em: hoje()}); if (!ok) return avisar("Desmarcado."); registro(hoje(), eu).ok ? avisar("Mais um vídeo ✓") : avisar("Mais um vídeo ✓", "Marcar o inglês de hoje", () => marcarDia(hoje(), {ok: true, o: "vlog"})); },
  "ouvi-palavra": x => { const [id, i] = x.split("|"), r = registroVideo(id, eu), c = new Set(r.c || []); c.has(+i) ? c.delete(+i) : c.add(+i); por(`aula:vi-${id}:${eu}`, {...r, c: [...c]}); const v = VIDEOS.find(y => y.id === id); if (c.size === v.pal.length && c.has(+i)) { confete(); avisar("Você achou todas ✓"); } },
  "guardar-video": id => { const l = VIDEOS.find(v => v.id === id).pal.filter(w => !minhaPalavra(w.en)); porVarios(l.map(w => [`aula:palavra-${novoId()}:${eu}`, dadosPalavra(w)])); avisar(l.length === 1 ? "Palavra guardada ✓" : `${l.length} palavras guardadas ✓`); },
  "abrir-envelope": s => { por(`aula:abri-s${dois(+s + 1)}:${eu}`, {ok: true}); confete(); }, "folhear": n => { pagina += +n; desenharLivro(); }, "editar-livro": formLivro, "imprimir-livro": imprimirLivro,
  "sortear-ideia": () => { const n = ideias().length; let x; do x = Math.floor(Math.random() * n); while (n > 1 && x === sorteada); sorteada = x; desenhar(); }, "nova-ideia": () => formIdeia(), "editar-ideia": formIdeia, "excluir-ideia": id => excluir("aula", id, "Ideia excluída."),
  ...ACOES_CONTA, ...ACOES_SERIE, ...ACOES_CENA, "abrir-mais": () => $("mais").showModal(), "fechar-mais": () => $("mais").close(), "fechar": () => $("janela").close()
};
document.addEventListener("click", e => { const b = e.target.closest("[data-acao]"); if (b) ACOES[b.dataset.acao](b.dataset.id); });

/* ---------- partida ---------- */
async function comecarSite() {
  lerLink(); const salvo = ler(CHAVE_PERFIL); if (salvo.eu) perfil = salvo;
  mostrar(location.hash.slice(1));
  sb = self.supabase.createClient(CONFIG.url, CONFIG.chave);
  sb.auth.onAuthStateChange((ev, s) => { if (ev === "TOKEN_REFRESHED") sessao = s; if (ev === "SIGNED_OUT" && sessao) { sessao = null; telaEntrada("Sua sessão terminou. Entre de novo."); } });
  const {data} = await sb.auth.getSession();
  if (!data.session || modoEntrada !== "entrar") return telaEntrada();
  sessao = data.session;
  try { if (!await lerPerfil()) { sessao = null; await sb.auth.signOut({scope: "local"}); limparAparelho(); return telaEntrada("Esta conta não tem mais acesso ao curso. Peça um convite novo."); } }
  catch { conexao = "fora"; if (!perfil) return telaEntrada("Sem conexão com a internet. Conecte e entre de novo."); }
  aoEntrar(); setTimeout(() => { if (sessao && !jogo) { const n = conferirMedalhas(); if (n.length) avisar(n.length === 1 ? `Medalha nova: ${n[0].t} ✓` : `Você já tem ${n.length} medalhas novas ✓`, "Ver", () => ACOES["ver-medalhas"]()); } }, 2500); if (tela === "ajustes") verColegas();
}
const voltar = () => { if (sessao) { enviar(); puxar(); } };
addEventListener("online", voltar); setInterval(() => { if (!document.hidden && sessao) puxar(); }, 60000);
document.addEventListener("visibilitychange", () => document.hidden ? enviar() : voltar());
comecarSite();
