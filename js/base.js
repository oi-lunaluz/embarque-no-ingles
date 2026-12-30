"use strict";
/* ---------- utilidades ---------- */
const $ = id => document.getElementById(id);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const dois = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const deIso = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const hoje = () => iso(new Date());
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const maiusc = t => t[0].toUpperCase() + t.slice(1);
const dataBr = s => s.split("-").reverse().join("/");
const novoId = () => self.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const resumir = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const ler = c => { try { return JSON.parse(localStorage.getItem(c)) || {}; } catch { return {}; } };
const gravar = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} };

/* ---------- quem estuda ----------
   No código, "eu" é quem está usando e "par" é a dupla, se houver. */
let perfil = null;
const eu = "eu", outra = () => "par", temDupla = () => !!perfil?.par, gente = () => temDupla() ? ["eu", "par"] : ["eu"];
const nome = p => perfil?.[p]?.nome || "";
const etiqueta = (p, extra = "") => `<span class="etiqueta ${p}">${extra}${esc(nome(p))}</span>`;
/* se as duas pessoas escolherem a mesma cor, a dupla aparece na outra */
const corDe = p => { const minha = perfil?.eu.cor || "lilas"; return p === "eu" ? minha : minha === "verde" ? "lilas" : "verde"; };
const rostoUrl = p => perfil?.[p]?.avatar || `/img/rosto-${corDe(p)}.png`;
const rosto = p => `<img class="rosto" src="${esc(rostoUrl(p))}" alt="">`;

/* ---------- dados: um mapa "chave → item" ----------
   aula:…:eu e aula:…:par são de cada pessoa; aula:… sem final é do grupo (plano, vídeos e ideias).
   Toda mudança passa por porVarios, que guarda no aparelho e põe na fila de envio (js/nuvem.js). */
const CHAVE_DADOS = "ingles:dados", CHAVE_FILA = "ingles:fila", CHAVE_PERFIL = "ingles:perfil";
let itens = ler(CHAVE_DADOS), fila = ler(CHAVE_FILA), seq = Date.now();
const por = (chave, dados) => porVarios([[chave, dados]]);       // dados = null exclui
function porVarios(lista) {
  lista = lista.filter(([k]) => !k.endsWith(":par"));             // ninguém muda o que é da dupla
  for (const [chave, dados] of lista) {
    if (dados === null) delete itens[chave]; else itens[chave] = dados;
    fila[chave] = {d: dados, n: ++seq};
  }
  if (lista.length) { gravar(CHAVE_DADOS, itens); gravar(CHAVE_FILA, fila); agendarEnvio(); }
  desenhar();
}
const todos = tipo => Object.entries(itens).filter(([k]) => k.startsWith(tipo + ":")).map(([k, v]) => ({...v, id: k.slice(tipo.length + 1)}));
function excluir(tipo, id, texto) { const k = `${tipo}:${id}`, antes = itens[k]; por(k, null); avisar(texto, "Desfazer", () => por(k, antes)); }

/* ---------- janelas e avisos ---------- */
const opcoes = (titulo, n, lista, atual) => `<fieldset><legend>${titulo}</legend><div class="opcoes">${lista.map(([v, t, c]) => `<label class="${c || ""}"><input type="radio" name="${n}" value="${v}" ${v === atual ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div></fieldset>`;
const marcada = n => document.querySelector(`input[name="${n}"]:checked`)?.value;
let aoSalvar;
function abrirForm(titulo, corpo, salvar, botao = "Salvar") {
  aoSalvar = salvar; $("formulario").oninput = null;
  $("formulario").innerHTML = `<h2 id="janela-titulo">${titulo}</h2>${corpo}<p class="erro" id="f-erro" role="alert"></p><div class="rodape"><button type="button" class="bt bt-leve" data-acao="fechar">Cancelar</button><button class="bt bt-cheio">${botao}</button></div>`;
  $("janela").showModal();
}
$("formulario").addEventListener("submit", e => {
  e.preventDefault(); const erro = aoSalvar();
  if (erro) { $("f-erro").textContent = erro[1]; $(erro[0]).focus(); $(erro[0]).setAttribute("aria-invalid", "true"); } else $("janela").close();
});
let relogio;
function avisar(texto, botao, acao) {
  clearTimeout(relogio); $("aviso").hidden = false; $("aviso-texto").textContent = texto;
  $("aviso-acao").hidden = !botao; $("aviso-acao").textContent = botao || ""; $("aviso-acao").onclick = () => { $("aviso").hidden = true; acao(); };
  relogio = setTimeout(() => $("aviso").hidden = true, botao ? 7000 : 3500);
}

/* ---------- confete ---------- */
/* menor, para quando acerta: sai do meio da tela */
const confetinho = () => confete(36, true);
function confete(quantos = 150, meio = false) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  $("confete")?.remove();
  const tela = document.createElement("canvas"), c = tela.getContext("2d"), w = innerWidth, h = innerHeight, k = Math.min(2, devicePixelRatio || 1);
  tela.id = "confete"; tela.setAttribute("aria-hidden", "true"); tela.width = w * k; tela.height = h * k; c.scale(k, k); document.body.append(tela);
  const cores = ["#5A9A47", "#A98BDD", "#CDE6C1", "#DDCEF6", "#F2C14E", "#FFFFFF"];
  const papeis = Array.from({length: quantos}, (_, i) => { const lado = i % 2, a = (lado ? -120 : -60) * Math.PI / 180 + (Math.random() - .5) * .9, v = h * (meio ? .35 + Math.random() * .4 : .75 + Math.random() * .75); return {x: meio ? w / 2 : lado ? w : 0, y: h * (meio ? .6 : .72), vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v, r: Math.random() * 6.3, vr: (Math.random() - .5) * 14, t: 6 + Math.random() * 7, cor: cores[i % cores.length]}; });
  let antes = performance.now(), ini = antes;
  const quadro = agora => {
    const dt = Math.min(.04, (agora - antes) / 1000), vida = (agora - ini) / 1000; antes = agora;
    c.clearRect(0, 0, w, h); c.globalAlpha = Math.max(0, Math.min(1, (3.2 - vida) / .8));
    for (const p of papeis) {
      p.vy += h * 1.25 * dt; p.vx *= 1 - 1.1 * dt; p.vy *= 1 - .5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.abs(Math.cos(p.r * 1.7)) * .8 + .2); c.fillStyle = p.cor; c.fillRect(-p.t / 2, -p.t / 3, p.t, p.t / 1.5); c.restore();
    }
    if (vida < 3.2) requestAnimationFrame(quadro); else tela.remove();
  };
  requestAnimationFrame(quadro);
}
