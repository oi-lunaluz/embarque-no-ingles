"use strict";
/* ---------- entrar, criar conta e trocar a senha ----------
   Links: #convite-CODIGO (conta nova), #senha-CODIGO (senha nova) e #dupla-CODIGO (estudar em dupla). */
let modoEntrada = "entrar", codigoLink = "", duplaLink = "";
const RE_CODIGO = /^[A-Z2-9]{12}$/, soCodigo = t => String(t).toUpperCase().replace(/^.*-(?=[A-Z2-9]{12}$)/, "").replace(/[^A-Z2-9]/g, "");
function lerLink() {
  const m = /^#(convite|senha|dupla)-([A-Za-z2-9]{12})$/.exec(location.hash); if (!m) return;
  const c = m[2].toUpperCase(); if (m[1] === "dupla") { duplaLink = c; try { sessionStorage.setItem("ingles:dupla", c); } catch {} } else { modoEntrada = m[1] === "convite" ? "criar" : "senha"; codigoLink = c; }
  try { history.replaceState(null, "", location.pathname); } catch {}
}
const TEXTOS_ENTRADA = {
  entrar: ["Entrar no curso", "Use o e-mail e a senha da sua conta.", "Entrar"],
  criar: ["Criar a sua conta", "Cada pessoa tem a própria conta e o próprio progresso.", "Criar conta"],
  senha: ["Escolher uma senha nova", "Use o código que a responsável pelo curso mandou.", "Salvar senha"]
};
function telaEntrada(msg = "") {
  const [t, d, b] = TEXTOS_ENTRADA[modoEntrada], criar = modoEntrada === "criar", entrar = modoEntrada === "entrar";
  $("entrada").hidden = false; for (const id of ["conteudo", "menu", "abrir-ajustes"]) $(id).hidden = true; $("aviso").hidden = true; if ($("janela").open) $("janela").close();
  $("en-titulo").textContent = t; $("en-texto").textContent = d; $("en-botao").textContent = b; $("en-erro").textContent = msg; $("en-botao").disabled = false;
  $("en-codigo-area").hidden = entrar || !!codigoLink; $("en-nome-area").hidden = !criar; $("en-email-area").hidden = modoEntrada === "senha"; $("en-repete-area").hidden = entrar;
  $("en-senha").autocomplete = entrar ? "current-password" : "new-password"; $("en-dica").hidden = entrar;
  $("en-outro").textContent = entrar ? "Tenho um código de convite" : "Já tenho conta"; $("en-esqueci").hidden = !entrar; desenharEstado();
}
$("en-outro").onclick = () => { modoEntrada = modoEntrada === "entrar" ? "criar" : "entrar"; codigoLink = ""; telaEntrada(); };
$("en-esqueci").onclick = () => { modoEntrada = "senha"; telaEntrada("Peça um código de senha nova para quem te convidou."); };
const ERROS_CONTA = {convite: "Este código não vale mais. Peça um novo para quem te convidou.", senha: "Essa senha é muito fácil de adivinhar. Escolha outra.", nome: "Escreva o seu nome, com até 24 letras.", email: "Confira o e-mail.", existe: "Já existe uma conta com esse e-mail. Toque em “Já tenho conta”."};
$("entrada").addEventListener("submit", async e => {
  e.preventDefault(); const erro = (t, c) => { $("en-erro").textContent = t; if (c) $(c).focus(); }; erro("");
  if (!sb) return location.reload();
  const senha = $("en-senha").value, codigo = codigoLink || soCodigo($("en-codigo").value), nomeNovo = $("en-nome").value.trim(); let email = $("en-email").value.trim().toLowerCase();
  if (modoEntrada !== "entrar") {
    if (!RE_CODIGO.test(codigo)) return erro("O código tem 12 letras e números.", "en-codigo");
    if (modoEntrada === "criar" && !nomeNovo) return erro(ERROS_CONTA.nome, "en-nome");
    if (senha.length < 8) return erro("Use pelo menos 8 caracteres na senha.", "en-senha");
    if (senha !== $("en-repete").value) return erro("As duas senhas estão diferentes.", "en-repete");
  }
  if (modoEntrada !== "senha" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro(ERROS_CONTA.email, "en-email");
  $("en-botao").disabled = true;
  try {
    if (modoEntrada !== "entrar") {
      const {data, error} = await sb.functions.invoke("conta", {body: {acao: modoEntrada, codigo, nome: nomeNovo, email, senha}});
      if (error) { const m = await error.context?.json?.().then(x => x.erro).catch(() => ""); if (m === "convite") codigoLink = ""; telaEntrada(ERROS_CONTA[m] || "Não deu para concluir agora. Tente de novo."); return; }
      email = data.email; codigoLink = "";
    }
    const {data, error} = await sb.auth.signInWithPassword({email, password: senha}); if (error) throw error;
    sessao = data.session; limparAparelho();
    if (!await lerPerfil()) { await sb.auth.signOut({scope: "local"}); sessao = null; return telaEntrada("Esta conta não tem mais acesso ao curso. Peça um convite novo."); }
    modoEntrada = "entrar"; $("entrada").reset(); aoEntrar(); irPara("hoje"); desenhar();
  } catch (e) {
    sessao = null; telaEntrada(e.code === "invalid_credentials" ? "O e-mail ou a senha não conferem." : /fetch|network/i.test(e.message) ? "Não deu para conectar. Confira a internet." : "Não foi possível entrar. Tente de novo.");
  }
});
function aoEntrar() {
  $("entrada").hidden = true; for (const id of ["conteudo", "menu", "abrir-ajustes"]) $(id).hidden = false;
  desenhar(); puxar(); ouvirMudancas(); aceitarDupla();
}
async function sair() {
  await enviar(); if (Object.keys(fila).length) return avisar("Ainda há mudanças para enviar. Conecte à internet antes de sair.");
  sessao = null; await sb.auth.signOut({scope: "local"}); if (canal) { sb.removeChannel(canal); canal = null; }
  if (jogo) parar(); limparAparelho(); modoEntrada = "entrar"; telaEntrada();
}
function formSenha() {
  abrirForm("Trocar a senha", `<label class="rotulo">Senha nova<input class="campo" id="f-senha" type="password" autocomplete="new-password" maxlength="72"></label><label class="rotulo">Repita a senha<input class="campo" id="f-senha2" type="password" autocomplete="new-password" maxlength="72"></label>`, () => {
    const s = $("f-senha").value; if (s.length < 8) return ["f-senha", "Use pelo menos 8 caracteres."]; if (s !== $("f-senha2").value) return ["f-senha2", "As duas senhas estão diferentes."];
    sb.auth.updateUser({password: s}).then(({error}) => avisar(!error ? "Senha trocada ✓" : error.code === "same_password" ? "Essa já é a sua senha." : error.code === "weak_password" ? "Essa senha é fraca. Escolha outra." : "Não deu para trocar a senha. Saia, entre de novo e tente outra vez."));
  });
}

/* ---------- perfil, dupla e colegas (tela Ajustes) ---------- */
function desenharConta() {
  if (!$("aj-perfil").contains(document.activeElement)) { $("aj-nome").value = nome(eu); $("aj-cor").innerHTML = opcoes("Minha cor", "aj-cor-op", [["lilas", "Lilás", "c-lilas"], ["verde", "Verde", "c-verde"]], perfil.eu.cor); }
  $("aj-email").textContent = sessao?.user?.email || "";
  $("aj-parceria").innerHTML = temDupla() ? `<div class="parceria">${rosto("par")}<p><b>${esc(nome("par"))}</b><br><span class="suave peq">Vocês veem o nível, as palavras e as cartas enviadas.</span></p></div><button class="bt-texto" data-acao="sair-dupla" style="margin:6px 0 -8px -10px">Desfazer a dupla</button>`
    : `<p>Estude com alguém: placar, cartas e o mesmo plano da semana.</p><div class="checks" style="margin-top:12px"><button class="bt bt-cheio" data-acao="convidar-dupla">Convidar alguém</button><button class="bt bt-leve" data-acao="codigo-dupla">Recebi um código</button></div>`;
  $("aj-colegas").hidden = !perfil.dona;
}
$("aj-perfil").addEventListener("submit", async e => {
  e.preventDefault(); const n = $("aj-nome").value.trim(), m = parseInt($("aj-meta").value, 10); $("aj-erro").textContent = ""; if (!n) { $("aj-erro").textContent = "O nome não pode ficar vazio."; $("aj-nome").focus(); return; }
  document.activeElement?.blur(); por(`aula:meu:${eu}`, {serie: $("aj-serie").value.trim(), meta: m > 0 ? Math.min(m, 200) : 12}); await mudarPerfil({nome: n, cor: marcada("aj-cor-op")}, "Salvo ✓");
});
async function mudarPerfil(x, ok) {
  const {error} = await sb.from("pessoas").update(x).eq("id", perfil.eu.id); if (error) return avisar("Não deu para salvar. Confira a internet.");
  Object.assign(perfil.eu, x); gravar(CHAVE_PERFIL, perfil); desenhar(); avisar(ok);
}
$("aj-lgbt").onchange = e => mudarPerfil({temas: e.target.checked ? [...new Set([...perfil.eu.temas, "lgbt"])] : perfil.eu.temas.filter(t => t !== "lgbt")}, "Vídeos atualizados ✓");
$("aj-casal").onchange = e => { por("aula:estilo", {casal: e.target.checked}); avisar("Temas das cartas atualizados ✓"); };

/* mostra o link para copiar ou compartilhar */
function mostrarLink(titulo, texto, tipo, codigo) {
  const link = `${location.origin}/#${tipo}-${codigo}`;
  abrirForm(titulo, `<p>${texto}</p><p class="codigo num" aria-label="Código">${codigo.match(/.{4}/g).join(" ")}</p><label class="rotulo">Link<input class="campo" id="f-link-convite" readonly value="${esc(link)}"></label>`, () => {
    if (navigator.share) navigator.share({title: "Embarque no inglês", url: link}).catch(() => {}); else navigator.clipboard?.writeText(link).then(() => avisar("Link copiado ✓"), () => avisar("Copie o link pelo campo."));
  }, navigator.share ? "Compartilhar" : "Copiar link");
  $("f-link-convite").onfocus = e => e.target.select();
}
async function pedirCodigo(tipo, maximo = 1, pessoa = null) {
  const {data, error} = await sb.rpc("criar_convite", {p_tipo: tipo, p_maximo: maximo, p_pessoa: pessoa}); if (error) { avisar("Não deu para criar o código. Confira a internet."); return null; } return data;
}
const ERROS_DUPLA = m => /mesma/.test(m) ? "Esse código é seu. Mande para outra pessoa." : /ja tem/.test(m) ? "Uma das duas pessoas já tem dupla." : /convite/.test(m) ? "Esse código não vale mais. Peça um novo." : "Não deu para formar a dupla agora. Tente de novo.";
async function entrarDupla(codigo) {
  await enviar(); if (Object.keys(fila).length) return avisar("Ainda há mudanças para enviar. Tente de novo com internet.");
  const {data, error} = await sb.rpc("entrar_dupla", {p_codigo: codigo}); if (error) return avisar(ERROS_DUPLA(error.message));
  await puxar(); confete(); avisar(`Agora você estuda com ${data} ✓`);
}
function aceitarDupla() {
  try { duplaLink ||= sessionStorage.getItem("ingles:dupla") || ""; sessionStorage.removeItem("ingles:dupla"); } catch {} if (!duplaLink) return;
  const c = duplaLink; duplaLink = ""; if (temDupla()) return avisar("Você já tem dupla. Desfaça nos Ajustes antes de aceitar outra.");
  abrirForm("Estudar em dupla?", `<p>Vocês vão ver o nível, as palavras e as cartas de cada pessoa, e passam a usar o mesmo plano da semana.</p>`, () => { entrarDupla(c); }, "Aceitar");
}
async function verColegas() {
  if (!perfil?.dona) return; const {data, error} = await sb.rpc("colegas"); if (error) { $("aj-lista").innerHTML = `<p class="suave">Não deu para carregar a lista agora.</p>`; return; }
  $("aj-lista").innerHTML = data.map(p => `<div class="colega"><p><b>${esc(p.nome)}</b>${p.eu ? " (você)" : ""}<br><span class="suave peq">${esc(p.email)}${p.vista ? `, entrou em ${dataBr(iso(new Date(p.vista)))}` : ""}</span></p>${p.eu ? "" : `<div class="acoes" style="margin:0 0 0 -10px"><button class="bt-texto" data-acao="senha-colega" data-id="${esc(p.id)}">Senha nova</button><button class="bt-texto" data-acao="remover-colega" data-id="${esc(p.id)}|${esc(p.nome)}">Remover</button></div>`}</div>`).join("");
}
const ACOES_CONTA = {
  "abrir-ajustes": () => abrirTela("ajustes"), "sair": sair, "trocar-senha": formSenha,
  "convidar": async n => { const c = await pedirCodigo("conta", +n); if (c) mostrarLink("Convite para o curso", +n > 1 ? `Vale para até ${n} pessoas, por 30 dias.` : "Vale para uma pessoa, por 30 dias.", "convite", c); },
  "convidar-dupla": async () => { const c = await pedirCodigo("dupla"); if (c) mostrarLink("Convite para a dupla", "Mande para quem já tem conta no curso. Vale por 7 dias.", "dupla", c); },
  "codigo-dupla": () => abrirForm("Entrar numa dupla", `<label class="rotulo">Código<input class="campo num" id="f-dupla" autocomplete="off" autocapitalize="characters" maxlength="60"></label>`, () => { const c = soCodigo($("f-dupla").value); if (!RE_CODIGO.test(c)) return ["f-dupla", "O código tem 12 letras e números."]; entrarDupla(c); }, "Entrar"),
  "sair-dupla": () => abrirForm("Desfazer a dupla?", `<p>Cada pessoa continua com o próprio progresso e uma cópia do plano da semana. Vocês deixam de ver as palavras e as cartas de cada uma.</p>`, () => { (async () => { await enviar(); const {error} = await sb.rpc("sair_dupla"); if (error) return avisar("Não deu para desfazer agora."); await puxar(); avisar("Dupla desfeita."); })(); }, "Desfazer"),
  "senha-colega": async id => { const c = await pedirCodigo("senha", 1, id); if (c) mostrarLink("Senha nova", "Mande só para essa pessoa. Vale uma vez, por 3 dias.", "senha", c); },
  "remover-colega": x => { const [id, n] = x.split("|"); abrirForm("Remover do curso?", `<p>A conta de <b>${esc(n)}</b> e todo o progresso serão apagados. Não dá para desfazer.</p>`, () => { sb.rpc("remover_colega", {p_id: id}).then(({error}) => { avisar(error ? "Não deu para remover agora." : `${n} saiu do curso.`); verColegas(); }); }, "Remover"); }
};
