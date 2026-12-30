"use strict";
/* ---------- a semana ----------
   Chaves: terminadas em :eu ou :par são de uma pessoa; as outras são do grupo (dupla).
   aula:semana {dias} | aula:plano-s01d1 (dia editado) | aula:s01d1:eu {ok,p,o} | aula:dia-<data>:eu (fora do curso)
   aula:palavra-<id>:eu | aula:carta-s01:eu | aula:abri-s01:eu | aula:livro | aula:lacre | aula:ideia-<id> | aula:meu:eu
   aula:fala-<texto>:eu | aula:conta:eu | aula:medalhas:eu (js/jogos/fala.js e js/medalhas.js) */
const ATIVIDADES = {videos: "Vídeos do curso", conversa: "Vídeo e conversa", carta: "Palavras e cartinha", serie: "Série em inglês", livre: "Escolha livre", propria: "Outra coisa", folga: "Folga"};
const SEMANA_PADRAO = [["videos", 60], ["conversa", 60], ["videos", 60], ["carta", 60], ["serie", 30], ["livre", 30], ["livre", 30]];
const OPCOES_LIVRE = [["serie", "Vi série"], ["vlog", "Vi um vlog"], ["estudo", "Estudei"], ["palavras", "Treinei palavras"], ["musica", "Ouvi música"], ["conversa", "Conversei em inglês"]];
const icone = (d, t = 22) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SOM = icone('<path d="M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>');
const somarDias = (data, n) => { const d = deIso(data); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
const segundaDe = data => somarDias(data, -(deIso(data).getDay() + 6) % 7);
const tempo = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? " " + m % 60 : ""}`;
const inicioCurso = () => itens["aula:inicio"]?.data || "2027-01-04";
const dataAula = (s, d) => somarDias(inicioCurso(), s * 7 + d);
const semanaNossa = () => { const x = itens["aula:semana"]?.dias; return Array.isArray(x) && x.length === 7 ? x : SEMANA_PADRAO; };
function aulaDoDia(data) {
  const n = Math.round((deIso(data) - deIso(inicioCurso())) / 864e5), s = Math.floor(n / 7);
  return n >= 0 && s < CURSO.length ? {s, d: n - s * 7} : null;
}
const semanaDeHoje = () => { const a = aulaDoDia(hoje()); return a ? a.s : hoje() < inicioCurso() ? 0 : CURSO.length - 1; };
const chaveAula = (s, d, p) => `aula:s${dois(s + 1)}d${d + 1}:${p}`, chaveCarta = (s, p) => `aula:carta-s${dois(s + 1)}:${p}`;
const chaveDia = (data, p) => { const a = aulaDoDia(data); return a ? chaveAula(a.s, a.d, p) : `aula:dia-${data}:${p}`; };
const registro = (data, p) => itens[chaveDia(data, p)] || {};
const meuJeito = p => ({serie: "", meta: 12, ...itens[`aula:meu:${p}`]});
const linkVideo = id => "https://www.youtube.com/watch?v=" + id;
const linkSeguro = u => /^https?:\/\/[^\s"'<>]+$/i.test(u || "") ? u : "";

function passosDe(s, a, vez, min) {
  const c = CURSO[s], p = (t, m, u, canal) => ({t, m, u, canal});
  if (a === "videos") {
    const l = (vez === "todos" ? [...c.seg, ...c.qua] : vez ? c.qua : c.seg).map(v => p(v[1], v[2], linkVideo(v[0]), "Curso em Vídeo, no YouTube")), sobra = Math.max(15, min - l.reduce((x, v) => x + v.m, 0));
    l.splice(1, 0, p("Pausa: um exercício de palavras para variar", 5));
    return [...l, p("Repita as frases dos vídeos em voz alta, sem olhar", Math.min(15, sobra - 10)), p("Guarde 5 palavras novas", 5)];
  }
  if (a === "conversa") {                                         // intercala: uma frase, um conteúdo, outra frase
    const v = videoDaSemana(s), f = n => ({t: `Fale em voz alta: “${c.frases[n][0]}”`, m: 2, f: c.frases[n][0]}), sobra = Math.max(10, min - v.m - 26), ex = Math.min(15, sobra);
    return [f(1), p(v.t, v.m, v.u, v.canal + ", no YouTube"), f(2), p(v.pal.length ? "Marque na lista as palavras que você ouviu" : "Anote 5 palavras que você reconheceu", 5), p("Reveja 3 minutos sem legenda, imitando o jeito de falar", 5), f(3), p("Conte 3 coisas do vídeo em inglês, para alguém ou em um áudio", 10 + sobra - ex), p("Faça um exercício de palavras", ex)];
  }
  if (a === "carta") return [p("Treine os seus flashcards", 10), p("Faça um exercício de escrever", 10), p("Escreva a carta da semana", 30), p("Leia a sua carta em voz alta", 10)];
  if (a === "serie") { const f = FASES_SERIE[Math.min(2, Math.floor(s / 4))]; return [p(f[0], 25), p(f[1], 5)]; }
  return [];
}
function infoDia(data) {
  const x = aulaDoDia(data);
  if (!x) return {data, a: "livre", min: 30, titulo: "Estudo livre", passos: [], fora: true};
  const dias = semanaNossa(), [a, min, t] = dias[x.d], ed = itens[`aula:plano-s${dois(x.s + 1)}d${x.d + 1}`], dv = dias.map((y, i) => y[0] === "videos" ? i : -1).filter(i => i >= 0);
  const base = {...x, data, a, min: a === "folga" ? 0 : min, titulo: a === "propria" ? t || "Outra coisa" : ATIVIDADES[a], passos: passosDe(x.s, a, dv.length === 1 ? "todos" : dv.indexOf(x.d) % 2, min)};
  return ed ? {...base, titulo: ed.titulo, min: ed.min, passos: ed.passos || [], editado: true} : base;
}
/* minutos estudados: soma os dias marcados */
const minutosDia = (data, p) => registro(data, p).ok ? infoDia(data).min || 30 : 0;
function minutosTotais(p) {
  return Object.entries(itens).reduce((t, [k, v]) => {
    if (!v.ok || !k.endsWith(":" + p)) return t;
    const a = /^aula:s(\d\d)d(\d):/.exec(k), b = /^aula:dia-(\d{4}-\d\d-\d\d):/.exec(k);
    return a && CURSO[a[1] - 1] ? t + (infoDia(dataAula(a[1] - 1, a[2] - 1)).min || 30) : b ? t + 30 : t;
  }, 0);
}
const fichaHora = min => min >= 60 ? min === 60 ? "minha 1 hora" : `meu ${tempo(min)}` : `meus ${min || 30} minutos`;
