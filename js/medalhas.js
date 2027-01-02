"use strict";
/* ---------- medalhas ----------
   aula:conta:eu {cem, caca, come: quantas vezes; seq, melhor, u: dias seguidos; vale: minijogos guardados; rec: recorde}
   aula:medalhas:eu {<medalha>: data em que ganhou} */
const contaDe = p => ({cem: 0, caca: 0, come: 0, seq: 0, melhor: 0, u: "", vale: 0, rec: 0, ...itens[`aula:conta:${p}`]});
const medalhasDe = p => itens[`aula:medalhas:${p}`] || {};
const METAIS = ["bronze", "prata", "ouro"], sabidas = () => palavrasDe(eu).filter(w => w.n >= 4);
/* id, bichinho, nome, quanto já fez, metas de bronze, prata e ouro, o que conta */
const FAMILIAS = [
  ["certeira", "abelha", "Abelha certeira", () => contaDe(eu).cem, [1, 10, 40], ["exercício sem nenhum erro", "exercícios sem nenhum erro"]],
  ["voz", "sapo", "Sapo falante", () => falasDe().filter(f => f.m >= 80).length, [10, 60, 200], ["fala certa", "falas certas"]],
  ["dias", "pato", "Pato de todo dia", () => contaDe(eu).melhor, [3, 7, 30], ["dia seguido", "dias seguidos praticando"]],
  ["guarda", "esquilo", "Esquilo guardador", () => sabidas().length, [10, 50, 150], ["palavra aprendida", "palavras aprendidas"]],
  ["calma", "capivara", "Capivara constante", () => itens[`aula:treinos:${eu}`]?.n || 0, [10, 50, 200], ["exercício feito", "exercícios feitos"]],
  ["caca", "gato", "Gato caçador", () => contaDe(eu).caca, [3, 15, 40], ["caça-palavras completo", "caça-palavras completos"]],
  ["come", "coelho", "Coelho comilão", () => contaDe(eu).come, [3, 15, 40], ["partida de come-letras", "partidas de come-letras"]],
  ["teima", "tartaruga", "Tartaruga teimosa", () => sabidas().filter(w => w.e >= 3).length, [3, 15, 40], ["palavra difícil vencida", "palavras difíceis vencidas"]]
];
const metalDoNivel = n => METAIS[n < 11 ? 0 : n < 22 ? 1 : 2];
const MEDALHAS = [...FAMILIAS.flatMap(([id, b, t, f, metas, [um, varios]]) => metas.map((m, i) => ({id: `${id}-${i + 1}`, b, metal: METAIS[i], t, d: `${m} ${m === 1 ? um : varios}`, tem: () => f() >= m}))),
  ...NOMES_NIVEL.map((nomeN, i) => ({id: `nivel-${i + 1}`, b: BICHOS[i % 8], metal: metalDoNivel(i + 1), t: `Nível ${i + 1}`, d: nomeN, nivel: i + 1, tem: () => dadosNivel(eu).n > i + 1}))];
const medalha = (m, tem = true) => `<span class="medalha ${m.metal}${tem ? "" : " falta"}" aria-hidden="true"><svg viewBox="0 0 60 72"><path d="M14 0h12l8 26H22z" fill="var(--fita1)"/><path d="M46 0H34l-8 26h12z" fill="var(--fita2)"/><circle cx="30" cy="44" r="27" fill="var(--m3)"/><circle cx="30" cy="43" r="26" fill="var(--m1)"/><circle cx="30" cy="43" r="20.500" fill="var(--m2)"/></svg>${bicho(m.b, 36)}${m.nivel ? `<b class="num">${m.nivel}</b>` : ""}</span>`;
/* guarda as que acabaram de ser conquistadas e devolve a lista */
function conferirMedalhas() {
  const minhas = medalhasDe(eu), novas = MEDALHAS.filter(m => !minhas[m.id] && m.tem());
  if (novas.length) por(`aula:medalhas:${eu}`, {...minhas, ...Object.fromEntries(novas.map(m => [m.id, hoje()]))}); return novas;
}
const NOME_METAL = {bronze: "bronze", prata: "prata", ouro: "ouro"};
const cartaoMedalha = (m, extra = "", tem = true) => `<li class="${tem ? "" : "falta"}">${medalha(m, tem)}<b>${esc(m.t)}</b><span>${m.nivel ? "" : `${maiusc(NOME_METAL[m.metal])}: `}${esc(m.d)}</span>${extra}</li>`;
const novasHtml = l => l.length ? `<div class="medalhas-novas"><h3>${l.length === 1 ? "Medalha nova!" : `${l.length} medalhas novas!`}</h3><ul class="medalhas">${l.slice(0, 6).map(m => cartaoMedalha(m)).join("")}</ul>${l.length > 6 ? `<p class="suave">E mais ${l.length - 6} na sua coleção.</p>` : ""}<button class="bt-texto" data-acao="ver-medalhas">Ver a minha coleção</button></div>` : "";
function desenharMedalhas() {
  const minhas = medalhasDe(eu), n = MEDALHAS.filter(m => minhas[m.id]).length, prox = dadosNivel(eu).n;
  $("medalhas-conta").textContent = `${n} de ${MEDALHAS.length}`;
  /* de cada bichinho aparece a melhor que já tem e o que falta para a próxima */
  $("medalhas").innerHTML = FAMILIAS.map(([id, b, t, f, metas, [um, varios]]) => {
    const k = [3, 2, 1].find(i => minhas[`${id}-${i}`]) || 0, v = f(), m = {b, t, metal: METAIS[Math.max(0, k - 1)]};
    return `<li class="${k ? "" : "falta"}">${medalha(m, !!k)}<b>${t}</b><span class="num">${k ? maiusc(NOME_METAL[METAIS[k - 1]]) : "Ainda não"}</span>${k < 3 ? `<div class="barra"><i style="width:${Math.min(100, v / metas[k] * 100)}%"></i></div><span class="num peq">${Math.min(v, metas[k])} de ${metas[k]} ${varios}</span>` : `<span class="num peq">${v} ${v === 1 ? um : varios}</span>`}</li>`;
  }).join("");
  $("medalhas-nivel").innerHTML = MEDALHAS.filter(m => m.nivel && m.nivel <= Math.max(8, prox + 3)).map(m => cartaoMedalha(m, "", !!minhas[m.id])).join("");
  const dela = temDupla() ? MEDALHAS.filter(m => medalhasDe(outra())[m.id]) : []; $("medalhas-par").hidden = !dela.length;
  $("medalhas-par").innerHTML = dela.length ? `<h3>${esc(nome(outra()))} tem ${dela.length}</h3><div class="medalhas-fila">${dela.map(m => `<span title="${esc(m.t)}">${medalha(m)}</span>`).join("")}</div>` : "";
}
/* o que muda na conta quando um exercício termina */
function contaDoTreino(j) {
  const c = contaDe(eu), ontem = somarDias(hoje(), -1), n = {...c, cem: +c.cem, seq: c.u === hoje() ? c.seq : c.u === ontem ? c.seq + 1 : 1, u: hoje()}; n.melhor = Math.max(n.melhor, n.seq);
  j.perfeito = j.tipo !== "flash" && j.total >= 4 && j.certos >= j.total && !j.erradas.length;
  if (j.perfeito) { n.cem++; n.vale = Math.min(9, n.vale + 1); }
  if (j.tipo === "caca" && j.certos) n.caca++; if (j.tipo === "come" && j.certos) n.come++;
  return n;
}
