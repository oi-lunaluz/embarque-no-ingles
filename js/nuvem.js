"use strict";
/* ---------- Supabase: cada mudança entra numa fila e é enviada item a item ---------- */
let sb = null, sessao = null, conexao = "ok", tEnvio, tPuxar, enviando = false, puxando = false, versao = 0, canal = null;
const donoDe = chave => /:eu$/.test(chave) ? perfil.eu.id : perfil.grupo;
const linhaDe = chave => ({dono: donoDe(chave), id: chave.replace(/^aula:/, "").replace(/:eu$/, "")});
function chaveDe(l) {
  if (l.dono === perfil.eu.id) return `aula:${l.id}:eu`;
  if (l.dono === perfil.par?.id) return `aula:${l.id}:par`;
  return l.dono === perfil.grupo ? `aula:${l.id}` : null;
}
function desenharEstado() {
  const pend = Object.keys(fila).length;
  $("estado").hidden = !sessao || (conexao === "ok" && !pend);
  $("estado-texto").textContent = conexao === "fora" ? pend ? "Sem conexão. As mudanças serão enviadas depois." : "Sem conexão. Mostrando a última cópia." : "Salvando…";
}
function agendarEnvio(ms = 700) { clearTimeout(tEnvio); tEnvio = setTimeout(enviar, ms); }
async function enviar() {
  if (!sb || !sessao || !perfil || enviando) return;
  enviando = true; let falhou = false, recusou = false;
  for (const [chave, op] of Object.entries(fila)) {
    const l = linhaDe(chave);
    try {
      const {error} = op.d === null ? await sb.from("itens").delete().eq("dono", l.dono).eq("id", l.id) : await sb.from("itens").upsert({...l, dados: op.d});
      if (error) throw error;
      versao++; if (fila[chave]?.n === op.n) delete fila[chave];  // se mudou de novo durante o envio, fica na fila
    } catch (e) {
      if (["42501", "23514", "P0001"].includes(e.code)) { if (fila[chave]?.n === op.n) delete fila[chave]; versao++; recusou = true; console.warn("O servidor recusou", chave, e.code); continue; }
      falhou = true; console.warn("Não foi possível enviar", chave, e.message);
    }
  }
  enviando = false; conexao = falhou ? "fora" : "ok"; gravar(CHAVE_FILA, fila); desenharEstado();
  if (recusou) { avisar("Uma mudança não pôde ser salva e foi desfeita."); setTimeout(puxar, 0); }
  if (Object.keys(fila).length) agendarEnvio(falhou ? 15000 : 300);
}
async function lerPerfil() {
  const {data, error} = await sb.rpc("meu_perfil"); if (error) throw error;
  if (data) { const troca = perfil && (perfil.eu.id !== data.eu.id); if (troca) limparAparelho(); perfil = data; gravar(CHAVE_PERFIL, data); }
  return data;
}
async function puxar() {
  if (!sb || !sessao || !perfil || puxando) return;
  puxando = true;
  try {
    if (!Object.keys(fila).length) await lerPerfil();
    let novo, v, s;
    do {                                                          // repete se algo mudou durante a leitura
      novo = {}; v = versao; s = seq;
      for (let de = 0; ; de += 1000) {
        const {data, error} = await sb.from("itens").select("dono,id,dados").order("dono").order("id").range(de, de + 999);
        if (error) throw error;
        data.forEach(l => { const k = chaveDe(l); if (k) novo[k] = l.dados; });
        if (data.length < 1000) break;
      }
    } while (v !== versao || s !== seq);
    for (const [k, op] of Object.entries(fila)) if (op.d === null) delete novo[k]; else novo[k] = op.d;
    itens = novo; gravar(CHAVE_DADOS, itens); conexao = "ok"; desenhar();
    if (Object.keys(fila).length) agendarEnvio(100);
  } catch (e) { console.warn("Não foi possível atualizar", e.message); conexao = "fora"; desenharEstado(); }
  puxando = false;
}
function ouvirMudancas() {
  const mudou = () => { clearTimeout(tPuxar); tPuxar = setTimeout(puxar, 250); };
  canal ??= sb.channel("curso").on("postgres_changes", {event: "*", schema: "public", table: "itens"}, mudou).on("postgres_changes", {event: "*", schema: "public", table: "pessoas"}, mudou).subscribe();
}
function limparAparelho() {
  itens = {}; fila = {}; perfil = null; for (const k in rascunhos) delete rascunhos[k];
  for (const k of [CHAVE_DADOS, CHAVE_FILA, CHAVE_PERFIL, CHAVE_RASC]) try { localStorage.removeItem(k); } catch {}
}
