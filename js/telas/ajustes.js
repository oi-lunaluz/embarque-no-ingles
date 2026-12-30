"use strict";
/* ---------- ajustes ---------- */
function desenharJeito() {
  const dias = semanaNossa(); desenharMedalhas(); $("aj-titulo").innerHTML = `${rosto(eu)} ${esc(nome(eu))}`;
  $("aj-semana").innerHTML = dias.map(([a, m, t], d) => `<div class="aj-dia"><b>${maiusc(SEMANA[(d + 1) % 7])}</b><select class="campo" id="aj-a-${d}" data-aj="${d}" aria-label="O que estudar na ${SEMANA[(d + 1) % 7]}">${Object.entries(ATIVIDADES).map(([v, n]) => `<option value="${v}" ${v === a ? "selected" : ""}>${n}</option>`).join("")}</select>${a === "folga" ? "" : `<select class="campo" id="aj-m-${d}" data-aj="${d}" aria-label="Tempo">${[30, 60, 90, 120].map(v => `<option value="${v}" ${v === m ? "selected" : ""}>${tempo(v)}</option>`).join("")}</select>`}${a === "propria" ? `<input class="campo toda" id="aj-t-${d}" data-aj="${d}" maxlength="60" value="${esc(t)}" placeholder="Ex.: Aula com a professora" aria-label="Nome da atividade" autocomplete="off">` : ""}</div>`).join("");
  $("aj-lacre").checked = !itens["aula:lacre"]?.off; $("aj-casal").checked = !!itens["aula:estilo"]?.casal; $("aj-lgbt").checked = querTema("lgbt");
  $("aj-dupla").hidden = !temDupla(); desenharConta();
  const j = meuJeito(eu); if (!$("aj-perfil").contains(document.activeElement)) { $("aj-serie").value = j.serie; $("aj-meta").value = j.meta; }
}
$("aj-semana").addEventListener("change", e => {
  const d = +e.target.dataset.aj, dias = semanaNossa().map(x => [...x]), a = $("aj-a-" + d).value;
  dias[d] = [a, a === "folga" ? 0 : +($("aj-m-" + d)?.value || 30), ...(a === "propria" ? [$("aj-t-" + d)?.value.trim() || ""] : [])]; por("aula:semana", {dias}); avisar("Semana atualizada ✓");
});
$("aj-lacre").onchange = e => { por("aula:lacre", {off: !e.target.checked}); avisar(e.target.checked ? "Cartas lacradas ✓" : "As cartas agora ficam abertas."); };
