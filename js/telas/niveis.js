"use strict";
/* ---------- níveis e pontos ---------- */
const FIM = TRILHA.length;
const dadosNivel = p => ({n: 1, b: 0, ...itens[`aula:nivel:${p}`]});
const nivelDe = p => Math.min(FIM, dadosNivel(p).n);
/* 1 minuto de estudo = 1 ponto; palavra guardada 3, aprendida 10; vídeo visto ou cena feita 15; carta 40; atividade feita 10 */
function pontos(p) {
  let t = minutosTotais(p) + 10 * (itens[`aula:treinos:${p}`]?.n || 0);
  for (const [k, v] of Object.entries(itens)) if (k.endsWith(":" + p)) t += k.startsWith("aula:palavra-") ? v.n >= 4 ? 10 : 3 : /^aula:(vi|cena)-/.test(k) ? v.ok ? 15 : 0 : k.startsWith("aula:carta-") ? 40 : 0;
  return t;
}
const pontosNoNivel = p => Math.max(0, Math.min(PONTOS_NIVEL, pontos(p) - dadosNivel(p).b));
/* o que a pessoa somou desde segunda */
function pontosSemana(p) {
  const seg = segundaDe(hoje()), t = itens[`aula:treinos:${p}`]; let n = t?.s === seg ? t.q * 10 : 0;
  for (let i = 0; i < 7; i++) n += minutosDia(somarDias(seg, i), p);
  for (const [k, v] of Object.entries(itens)) if (k.endsWith(":" + p) && (v.em || "") >= seg) n += k.startsWith("aula:palavra-") ? 3 : /^aula:(vi|cena)-/.test(k) ? v.ok ? 15 : 0 : k.startsWith("aula:carta-") ? 40 : 0;
  return n;
}
function desenharPlacar() {
  const n = p => dadosNivel(p).n, x = p => pontosNoNivel(p), d = n("eu") - n("par"), dp = x("eu") - x("par"), lider = d || dp ? (d || dp) > 0 ? "eu" : "par" : null, dif = Math.abs(d || dp);
  $("placar").innerHTML = `${!temDupla() ? `<h1>Oi, ${esc(nome(eu))}!</h1><p class="suave">Cada coisa que você estuda soma pontos.</p>` : `<h1>${lider ? `${esc(nome(lider))} está na frente` : "Vocês estão empatando"}</h1><p class="suave num">${lider ? `Por ${dif} ${d ? dif === 1 ? "nível" : "níveis" : dif === 1 ? "ponto" : "pontos"}. ${lider === eu ? "Continue assim!" : "Dá para alcançar!"}` : "Quem vai subir primeiro?"}</p>`}
    <div class="placar${temDupla() ? "" : " sozinho"}">${gente().map(p => `<div class="lado-placar ${p}">${rosto(p)}<div class="cartao-lado"><p class="quem-placar">${esc(nome(p))}</p><p class="grande-nivel"><span>Nível</span><b class="num">${nivelDe(p)}</b></p><p class="nome-nivel">${n(p) > FIM ? "Chegou ao fim ✓" : NOMES_NIVEL[n(p) - 1]}</p>${n(p) > FIM ? "" : `<div class="barra"><i style="width:${x(p) / PONTOS_NIVEL * 100}%"></i></div><p class="peq num">${x(p)} de ${PONTOS_NIVEL} pontos</p>`}<p class="na-semana num"><b>+${pontosSemana(p)}</b> esta semana</p></div></div>`).join("")}</div>
    <button class="bt bt-cheio" data-acao="abrir-vocab" id="ganhar-pontos" style="width:100%;margin-top:12px">Treinar e ganhar pontos</button>
    <details class="abre-mais regras" ${regrasAbertas ? "open" : ""}><summary>Quanto vale cada coisa</summary><dl class="num">${[["1 minuto de estudo", 1], ["Palavra nova no caderno", 3], ["Palavra aprendida", 10], ["Atividade feita", 10], ["Vídeo visto", 15], ["Carta da semana", 40]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b} ${b === 1 ? "ponto" : "pontos"}</dd></div>`).join("")}</dl></details>`;
}
let regrasAbertas = false;
const etiquetaAssunto = a => ASSUNTOS[a] ? `<span class="assunto">${ASSUNTOS[a]}</span>` : "";
function linhaNivel(p) {
  const d = dadosNivel(p), x = pontosNoNivel(p);
  return `<div class="nivel-linha"><span class="selo-nivel ${p} num">${nivelDe(p)}</span><div><p>${etiqueta(p)} <b>${d.n > FIM ? "Chegou ao fim ✓" : NOMES_NIVEL[d.n - 1]}</b></p>${d.n > FIM ? "" : `<div class="barra"><i style="width:${x / PONTOS_NIVEL * 100}%;background:var(--${p})"></i></div><p class="suave peq num">Nível ${d.n}, ${x} de ${PONTOS_NIVEL} pontos</p>`}</div></div>`;
}
function cartaoMeuNivel() {
  const d = dadosNivel(eu), cheio = pontosNoNivel(eu) >= PONTOS_NIVEL, fim = d.n > FIM;
  return `<div class="cartao">${gente().map(linhaNivel).join("")}${fim ? "" : `<button class="bt ${cheio ? "bt-cheio" : "bt-leve"}" data-acao="treinar" data-id="teste" id="fazer-teste" style="width:100%;margin-top:14px">${d.n === FIM ? "Fazer o teste final" : `Teste para o nível ${d.n + 1}`}</button><p class="suave peq" style="margin-top:8px">${cheio ? "Sua barra está cheia: acerte 7 de 10 para subir." : "Já sabe tudo deste nível? Acerte 9 de 10 e suba agora. Com a barra cheia, bastam 7."}</p>`}</div>`;
}
