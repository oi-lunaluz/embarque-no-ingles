"use strict";
/* ---------- ideias ---------- */
let filtroIdeia = "todas", sorteada = null;
const ideias = () => [...IDEIAS.map(([t, min, com, como]) => ({t, min, com, como})), ...todos("aula").filter(x => x.id.startsWith("ideia-")).map(x => ({...x, como: String(x.como || "").split("\n").filter(Boolean), nossa: true}))];
function desenharIdeias() {
  const l = ideias(), f = {todas: () => true, "10": x => x.min <= 10, "30": x => x.min > 10, juntas: x => x.com === "em dupla", nossas: x => x.nossa}, x = l[sorteada];
  $("sorteio").innerHTML = x ? `<p class="suave">A ideia de hoje é</p><h2>${esc(x.t)}</h2><ol style="margin:10px 0 0;padding-left:1.3em;display:grid;gap:6px">${x.como.map(y => `<li>${esc(y)}</li>`).join("")}</ol><button class="bt bt-leve" data-acao="sortear-ideia" id="sortear-ideia" style="margin-top:14px">Sortear outra</button>` : `<h2>Sem saber o que estudar?</h2><p class="suave" style="margin:4px 0 14px">Deixa que o sorteio escolhe uma ideia para você.</p><button class="bt bt-cheio" data-acao="sortear-ideia" id="sortear-ideia">Sortear uma ideia</button>`;
  $("ideia-filtros").innerHTML = [["todas", "Todas"], ["10", "10 minutos"], ["30", "Meia hora"], ["juntas", "Em dupla"], ["nossas", temDupla() ? "Nossas" : "Minhas"]].map(([v, t]) => `<button data-if="${v}" id="if-${v}" aria-pressed="${v === filtroIdeia}">${t}</button>`).join("");
  const v = l.filter(f[filtroIdeia]);
  $("ideias").innerHTML = v.map(y => { const k = "ideia-" + (y.id || y.t); return `<details class="dia-aula ideia" data-det="${esc(k)}" ${abertos.has(k) ? "open" : ""}><summary><b style="font-weight:650">${esc(y.t)}</b><span class="suave peq">${y.min} min, ${y.com}</span></summary><div class="dia-corpo"><ol>${y.como.map(z => `<li>${esc(z)}</li>`).join("")}</ol>${y.nossa ? `<div class="acoes" style="margin:0 0 -8px -10px"><button class="bt-texto" data-acao="editar-ideia" data-id="${esc(y.id)}">Editar</button><button class="bt-texto" data-acao="excluir-ideia" data-id="${esc(y.id)}">Excluir</button></div>` : ""}</div></details>`; }).join("") || `<p class="vazio">Nenhuma ideia adicionada ainda.</p>`;
  $("lugares").innerHTML = LUGARES.map(([t, d, u]) => `<a class="lugar" href="${u}" target="_blank" rel="noopener"><span><b>${t}</b><span class="suave peq">${d}</span></span>${icone('<path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/>', 20)}</a>`).join("");
}
$("ideia-filtros").addEventListener("click", e => { const b = e.target.closest("[data-if]"); if (b) { filtroIdeia = b.dataset.if; desenhar(); } });
$("ideias").addEventListener("toggle", e => { const k = e.target.dataset?.det; if (k) e.target.open ? abertos.add(k) : abertos.delete(k); }, true);
function formIdeia(id) {
  const x = id ? itens["aula:" + id] : {};
  abrirForm(id ? "Editar ideia" : "Nova ideia", `<label class="rotulo">Nome da ideia<input class="campo" id="f-ideia" maxlength="60" value="${esc(x.t)}" autocomplete="off"></label><label class="rotulo">Como fazer, um passo por linha<textarea class="campo" id="f-como" maxlength="900" rows="4">${esc(x.como)}</textarea></label>${opcoes("Quanto tempo", "f-tempo", [[10, "10 min"], [30, "30 min"], [60, "1 hora"]], x.min || 30)}${opcoes("Com quem", "f-com", [["individual", "Individual"], ["em dupla", "Em dupla"]], x.com || "individual")}`, () => {
    const t = $("f-ideia").value.trim(); if (!t) return ["f-ideia", "Dê um nome para a ideia."]; por("aula:" + (id || "ideia-" + novoId()), {t, como: $("f-como").value.trim(), min: +marcada("f-tempo"), com: marcada("f-com")}); sorteada = null; avisar("Ideia salva ✓");
  });
}
