// Cria a conta de quem tem convite, ou troca a senha com um código dado pela dona do curso.
const ORIGENS = ["https://embarque-no-ingles.vercel.app"];
const FRACAS = ["12345678", "123456789", "1234567890", "87654321", "11111111", "00000000", "password", "senha123", "qwertyui", "ingles123"];
const URL_BASE = Deno.env.get("SUPABASE_URL")!, CHAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const cors: Record<string, string> = { "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
const api = (caminho: string, metodo: string, corpo?: unknown) =>
  fetch(URL_BASE + caminho, { method: metodo, headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, "Content-Type": "application/json" }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });

async function atender(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return resposta({ erro: "metodo" }, 405);
  let c: Record<string, unknown>;
  try { c = await req.json(); } catch { return resposta({ erro: "pedido" }, 400); }
  const troca = c.acao === "senha", codigo = String(c.codigo ?? "").trim().toUpperCase(), senha = String(c.senha ?? ""), nome = String(c.nome ?? "").trim(), email = String(c.email ?? "").trim().toLowerCase();
  if (senha.length < 8 || senha.length > 72 || FRACAS.includes(senha.toLowerCase())) return resposta({ erro: "senha" }, 400);
  if (!/^[A-Z2-9]{12}$/.test(codigo)) return resposta({ erro: "convite" }, 400);
  if (!troca && (!nome || nome.length > 24)) return resposta({ erro: "nome" }, 400);
  if (!troca && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120)) return resposta({ erro: "email" }, 400);
  const p_hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codigo)))].map((b) => b.toString(16).padStart(2, "0")).join("");

  // Reserva o convite antes de tudo, para não passar do número de pessoas
  const r = await api("/rest/v1/rpc/usar_convite", "POST", { p_hash, p_tipo: troca ? "senha" : "conta" });
  if (!r.ok) { console.error("convite", r.status); return resposta({ erro: "servidor" }, 500); }
  const convite = await r.json();
  if (!convite) return resposta({ erro: "convite" }, 400);
  const devolver = () => api("/rest/v1/rpc/devolver_convite", "POST", { p_hash });
  try {
    if (troca) {
      const t = await api(`/auth/v1/admin/users/${convite.pessoa}`, "PUT", { password: senha });
      if (!t.ok) throw new Error("troca " + t.status);
      return resposta({ email: (await t.json()).email });
    }
    const nova = await api("/auth/v1/admin/users", "POST", { email, password: senha, email_confirm: true });
    if (!nova.ok) {
      await devolver(); const e = await nova.json().catch(() => ({}));
      if (nova.status === 422 && /exist|registered/i.test(String(e.error_code ?? "") + String(e.msg ?? ""))) return resposta({ erro: "existe" }, 400);
      console.error("conta", nova.status); return resposta({ erro: nova.status === 422 ? "senha" : "servidor" }, nova.status === 422 ? 400 : 500);
    }
    const { id } = await nova.json();
    const a = await api("/rest/v1/rpc/abrir_conta", "POST", { p_id: id, p_nome: nome, p_reserva: convite.pessoa, p_perfil: convite.perfil ?? {} });
    if (!a.ok) { await api(`/auth/v1/admin/users/${id}`, "DELETE"); throw new Error("perfil " + a.status); }
    return resposta({ email });
  } catch (e) { console.error(String(e)); await devolver(); return resposta({ erro: "servidor" }, 500); }
}

Deno.serve(async (req: Request) => {
  const origem = req.headers.get("origin") ?? "", r = await atender(req);
  if (ORIGENS.includes(origem)) r.headers.set("Access-Control-Allow-Origin", origem);
  return r;
});
