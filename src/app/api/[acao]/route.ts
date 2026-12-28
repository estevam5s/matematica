import { randomInt } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { AULA, AULAS } from "@/lib/aulas";
import { ErroBanco, ler, muda, por, rpc, tira } from "@/lib/db";
import { confere, questao } from "@/lib/questoes";
import { abre, confereSenha, eu as quem, fecha, guardaSenha, hashAtual, ip, limite } from "@/lib/sessao";
import { TERMOS, type Eu } from "@/lib/tipos";
export const dynamic = "force-dynamic";
type D = Record<string, unknown>;
class Aviso extends Error { constructor(m: string, public st = 400) { super(m); } }
const R = (x: unknown, status = 200) => NextResponse.json(x ?? {}, { status, headers: { "cache-control": "no-store" } });
const UU = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const id = (v: unknown) => { if (typeof v !== "string" || !UU.test(v)) throw new Aviso("Item não encontrado.", 404); return v; };
const txt = (v: unknown, nome: string, max: number, min = 1) => { const s = typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : ""; if (s.length < min) throw new Aviso(min > 1 ? `${nome}: escreva pelo menos ${min} caracteres.` : `Preencha: ${nome.toLowerCase()}.`); if (s.length > max) throw new Aviso(`${nome}: o limite é ${max} caracteres.`); return s; };
const num = (v: unknown, a: number, b: number, nome: string) => { const n = Number(v); if (!Number.isInteger(n) || n < a || n > b) throw new Aviso(`${nome}: use um número de ${a} a ${b}.`); return n; };
const aula = (v: unknown) => { if (typeof v !== "string" || !Object.hasOwn(AULA, v)) throw new Aviso("Aula não encontrada.", 404); return v; };
const pode = async (chave: string, max: number, seg: number, m = "Muitas tentativas. Espere um pouco e tente de novo.") => { if (!(await limite(chave, max, seg))) throw new Aviso(m, 429); };
const email = (v: unknown) => { const s = String(v ?? "").trim().toLowerCase(); if (!/^[^\s@]{1,64}@[^\s@]+\.[a-z]{2,}$/.test(s) || s.length > 160) throw new Aviso("Confira o e-mail."); return s; };
const senhaNova = (v: unknown) => { const s = String(v ?? ""); if (s.length < 10) throw new Aviso("A senha precisa de pelo menos 10 caracteres."); if (s.length > 200) throw new Aviso("Senha longa demais."); if (/^(.)\1+$/.test(s) || /^(1234567890|senha12345|password)/i.test(s)) throw new Aviso("Essa senha é fácil de adivinhar. Escolha outra."); return s; };
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const sorteia = (n: number) => Array.from({ length: n }, () => LETRAS[randomInt(LETRAS.length)]).join("");
const novoCodigo = () => [sorteia(5), sorteia(5), sorteia(5), sorteia(5)].join("-");
const limpaCodigo = (v: unknown) => String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{5})(?=.)/g, "$1-");
const anota = (e: Eu, acao: string, alvo?: string) => por("registro", { quem: e.nome, acao, alvo: alvo ?? null });
const corrige = (a: string, semente: number, dada: string) => { try { return confere(questao(a, semente), dada); } catch { throw new Aviso("Questão inválida."); } };

const abertas: Record<string, (d: D) => Promise<unknown>> = {
  async cadastro(d) {
    if (d.empresa_site) return { ok: true };
    await pode("cad:" + (await ip()), 6, 3600);
    const nome = txt(d.nome, "Nome", 60, 2), e = email(d.email), s = senhaNova(d.senha), papel = d.papel === "professor" ? "professor" : "aluno", nivel = num(d.nivel ?? 1, 0, 3, "Nível");
    if (d.aceite !== true) throw new Aviso("É preciso aceitar os termos e a política de privacidade.");
    if (d.idade !== true) throw new Aviso("Confirme a idade ou a autorização do responsável.");
    const codigo = novoCodigo();
    try { const [u] = await por("usuarios", { nome, email: e, senha: await guardaSenha(s), codigo: await guardaSenha(codigo), papel, nivel, aceite_versao: TERMOS }); await abre(u.id); return { ok: true, codigo }; }
    catch (x) { if (x instanceof ErroBanco && x.codigo === "23505") throw new Aviso("Não foi possível criar a conta com esses dados. Se você já tem uma, entre.", 409); throw x; }
  },
  async entrar(d) {
    const e = String(d.email ?? "").trim().toLowerCase().slice(0, 160), i = await ip(); await pode("ent:" + i, 20, 900); await pode("ent:" + e, 8, 900);
    const [u] = await ler("usuarios", { email: e }, "id,senha,bloqueado");
    if (!(await confereSenha(String(d.senha ?? "").slice(0, 200), u?.senha ?? "")) || !u) throw new Aviso("E-mail ou senha não conferem.", 401);
    if (u.bloqueado) throw new Aviso("Esta conta está suspensa. Escreva pela página de contato.", 403);
    await abre(u.id); return { ok: true };
  },
  async recuperar(d) {
    const e = String(d.email ?? "").trim().toLowerCase().slice(0, 160); await pode("rec:" + (await ip()), 8, 3600); await pode("rec:" + e, 5, 3600);
    const s = senhaNova(d.senha), [u] = await ler("usuarios", { email: e }, "id,codigo,bloqueado");
    if (!(await confereSenha(limpaCodigo(d.codigo), u?.codigo ?? "")) || !u || u.bloqueado) throw new Aviso("E-mail ou código não conferem.", 401);
    const codigo = novoCodigo(); await muda("usuarios", { id: u.id }, { senha: await guardaSenha(s), codigo: await guardaSenha(codigo) }); await tira("sessoes", { usuario_id: u.id }); await abre(u.id); return { ok: true, codigo };
  },
  async sair() { await fecha(); return { ok: true }; },
  async contato(d) {
    if (d.empresa_site) return { ok: true };
    await pode("msg:" + (await ip()), 4, 3600);
    await por("mensagens", { nome: txt(d.nome, "Nome", 60, 2), email: email(d.email), assunto: txt(d.assunto, "Assunto", 80, 3), texto: txt(d.texto, "Mensagem", 3000, 10) }); return { ok: true };
  },
};
const fechadas: Record<string, (d: D, e: Eu) => Promise<unknown>> = {
  painel: (_, e) => rpc("painel", { eu: e.id }),
  async responder(d, e) {
    await pode("resp:" + e.id, 400, 3600, "Você respondeu bastante nesta hora. Faça uma pausa.");
    const a = aula(d.aula), s = num(d.semente, 1, 2_000_000_000, "Questão"), dada = txt(d.dada, "Resposta", 40), certa = corrige(a, s, dada);
    await por("respostas", { usuario_id: e.id, aula: a, semente: s, dada, certa, segundos: Math.max(0, Math.min(3600, Math.round(Number(d.segundos) || 0))), modo: d.modo === "revisao" ? "revisao" : "pratica" }); return { certa };
  },
  erros: (_, e) => rpc("erros", { eu: e.id }),
  historico: (d, e) => rpc("historico", { eu: e.id, p_antes: Number.isSafeInteger(d.antes) ? d.antes : null, p_aula: d.aula ? aula(d.aula) : null, p_erradas: d.erradas === true }),
  async ler_aula(d, e) { const a = aula(d.aula); if (d.on) await por("lidas", { usuario_id: e.id, aula: a }, true); else await tira("lidas", { usuario_id: e.id, aula: a }); return { ok: true }; },
  notas: (_, e) => ler("notas", { usuario_id: e.id }, "aula,texto,mudado_em"),
  async nota(d, e) {
    const a = aula(d.aula), t = typeof d.texto === "string" ? d.texto.trim() : ""; if (t.length > 4000) throw new Aviso("Anotação: o limite é 4.000 caracteres.");
    if (!t) await tira("notas", { usuario_id: e.id, aula: a });
    else { const m = { texto: t, mudado_em: new Date().toISOString() }; if (!(await muda("notas", { usuario_id: e.id, aula: a }, m)).length) await por("notas", { usuario_id: e.id, aula: a, ...m }, true); } return { ok: true };
  },
  async simulado(d, e) {
    await pode("sim:" + e.id, 20, 3600); const nivel = num(d.nivel, 0, 3, "Nível"), total = [10, 20, 30].includes(Number(d.total)) ? Number(d.total) : 10, l = AULAS.filter((a) => a.nivel === nivel);
    const fila: string[] = []; while (fila.length < total) { const m = [...l]; for (let k = m.length - 1; k > 0; k--) { const j = randomInt(k + 1);[m[k], m[j]] = [m[j], m[k]]; } fila.push(...m.map((a) => a.id)); }
    const questoes = fila.slice(0, total).map((a) => ({ aula: a, semente: randomInt(1, 2_000_000_000) }));
    const [s] = await por("simulados", { usuario_id: e.id, nivel, total, questoes }); return { id: s.id, questoes };
  },
  async entregar(d, e) {
    const [s] = await ler("simulados", { id: id(d.id), usuario_id: e.id }); if (!s) throw new Aviso("Simulado não encontrado.", 404); if (s.fechado_em) throw new Aviso("Este simulado já foi entregue.", 409);
    const dadas = Array.isArray(d.dadas) ? d.dadas : [], q = s.questoes as { aula: string; semente: number }[], agora = new Date();
    const seg = Math.min(3600 * 5, Math.round((agora.getTime() - new Date(s.criado_em).getTime()) / 1000));
    const linhas = q.map((x, i) => { const dada = typeof dadas[i] === "string" ? dadas[i].trim().slice(0, 40) : ""; return { ...x, dada, certa: dada ? corrige(x.aula, x.semente, dada) : false }; }), certas = linhas.filter((x) => x.certa).length;
    const r = await muda("simulados", { id: s.id, fechado_em: null }, { certas, segundos: seg, fechado_em: agora.toISOString() }); if (!r.length) throw new Aviso("Este simulado já foi entregue.", 409);
    const feitas = linhas.filter((x) => x.dada); if (feitas.length) await por("respostas", feitas.map((x) => ({ usuario_id: e.id, aula: x.aula, semente: x.semente, dada: x.dada, certa: x.certa, segundos: Math.min(3600, Math.round(seg / feitas.length)), modo: "simulado" })));
    return { certas, total: s.total, segundos: seg, linhas };
  },
  turmas: (_, e) => rpc("turmas_de", { eu: e.id }),
  async turma(d, e) { const t = await rpc("turma", { eu: e.id, p_id: id(d.id) }); if (!t) throw new Aviso("Turma não encontrada.", 404); return t; },
  async criar_turma(d, e) { if (e.papel !== "professor") throw new Aviso("Troque o perfil para professor em Conta para criar turmas.", 403); await pode("tur:" + e.id, 10, 86400); const [t] = await por("turmas", { dono_id: e.id, nome: txt(d.nome, "Nome da turma", 60, 2), codigo: sorteia(7) }); return { id: t.id }; },
  async apagar_turma(d, e) { if (!(await tira("turmas", { id: id(d.id), dono_id: e.id })).length) throw new Aviso("Turma não encontrada.", 404); return { ok: true }; },
  async entrar_turma(d, e) { await pode("etu:" + e.id, 15, 3600); const [t] = await ler("turmas", { codigo: String(d.codigo ?? "").toUpperCase().trim().slice(0, 12) }, "id,dono_id,nome"); if (!t) throw new Aviso("Código não encontrado. Confira com o professor.", 404); if (t.dono_id === e.id) throw new Aviso("Esta turma é sua."); await por("turma_alunos", { turma_id: t.id, usuario_id: e.id }, true); return { nome: t.nome }; },
  async sair_turma(d, e) { await tira("turma_alunos", { turma_id: id(d.id), usuario_id: e.id }); return { ok: true }; },
  async tirar_aluno(d, e) { const [t] = await ler("turmas", { id: id(d.id), dono_id: e.id }, "id"); if (!t) throw new Aviso("Turma não encontrada.", 404); await tira("turma_alunos", { turma_id: t.id, usuario_id: id(d.aluno) }); return { ok: true }; },
  async tarefa(d, e) { const [t] = await ler("turmas", { id: id(d.turma), dono_id: e.id }, "id"); if (!t) throw new Aviso("Turma não encontrada.", 404); const p = String(d.prazo ?? ""); if (!/^\d{4}-\d{2}-\d{2}$/.test(p) || Number.isNaN(Date.parse(p)) || p < new Date(Date.now() - 108e5).toISOString().slice(0, 10)) throw new Aviso("Escolha um prazo de hoje em diante."); await por("tarefas", { turma_id: t.id, aula: aula(d.aula), quantas: num(d.quantas, 1, 50, "Quantidade"), prazo: p }); return { ok: true }; },
  async apagar_tarefa(d, e) { const [x] = await ler("tarefas", { id: id(d.id) }, "id,turma_id"); const [t] = x ? await ler("turmas", { id: x.turma_id, dono_id: e.id }, "id") : []; if (!t) throw new Aviso("Tarefa não encontrada.", 404); await tira("tarefas", { id: x.id }); return { ok: true }; },
  async conta(d, e) { await muda("usuarios", { id: e.id }, { nome: txt(d.nome, "Nome", 60, 2), nivel: num(d.nivel, 0, 3, "Nível"), meta: num(d.meta, 5, 100, "Meta por dia"), papel: d.papel === "professor" ? "professor" : "aluno" }); return { ok: true }; },
  async senha(d, e) { await pode("sen:" + e.id, 6, 3600); const [u] = await ler("usuarios", { id: e.id }, "senha"); if (!(await confereSenha(String(d.atual ?? "").slice(0, 200), u.senha))) throw new Aviso("A senha atual não confere.", 403); await muda("usuarios", { id: e.id }, { senha: await guardaSenha(senhaNova(d.nova)) }); const h = await hashAtual(); for (const s of await ler("sessoes", { usuario_id: e.id }, "hash")) if (s.hash !== h) await tira("sessoes", { hash: s.hash }); return { ok: true }; },
  async codigo(d, e) { await pode("cod:" + e.id, 6, 3600); const [u] = await ler("usuarios", { id: e.id }, "senha"); if (!(await confereSenha(String(d.senha ?? "").slice(0, 200), u.senha))) throw new Aviso("A senha não confere.", 403); const codigo = novoCodigo(); await muda("usuarios", { id: e.id }, { codigo: await guardaSenha(codigo) }); return { codigo }; },
  async sessoes(_, e) { const h = await hashAtual(); return (await ler("sessoes", { usuario_id: e.id })).map((s) => ({ id: s.hash.slice(0, 16), aparelho: s.aparelho, criado_em: s.criado_em, esta: s.hash === h })); },
  async encerrar(d, e) { for (const s of await ler("sessoes", { usuario_id: e.id }, "hash")) if (s.hash.slice(0, 16) === d.id) await tira("sessoes", { hash: s.hash }); return { ok: true }; },
  meus_dados: (_, e) => rpc("exporta", { eu: e.id }),
  async apagar_conta(d, e) { await pode("apg:" + e.id, 5, 3600); const [u] = await ler("usuarios", { id: e.id }, "senha"); if (!(await confereSenha(String(d.senha ?? "").slice(0, 200), u.senha))) throw new Aviso("A senha não confere.", 403); await tira("usuarios", { id: e.id }); await fecha(); return { ok: true }; },
};
const admin: Record<string, (d: D, e: Eu) => Promise<unknown>> = {
  adm: () => rpc("admin"),
  adm_pessoas: (d) => rpc("pessoas", { p_busca: d.busca ? String(d.busca).replace(/[%_\\]/g, "").slice(0, 60) : null }),
  async adm_suspender(d, e) { const u = id(d.id); if (u === e.id) throw new Aviso("Você não pode suspender a si."); const [x] = await muda("usuarios", { id: u }, { bloqueado: d.on === true }); if (!x) throw new Aviso("Pessoa não encontrada.", 404); if (d.on === true) await tira("sessoes", { usuario_id: u }); await anota(e, d.on === true ? "suspendeu a conta" : "liberou a conta", x.nome); return { ok: true }; },
  adm_mensagens: () => ler("mensagens", {}).then((l) => l.sort((a, b) => (a.criado_em < b.criado_em ? 1 : -1))),
  async adm_lida(d) { await muda("mensagens", { id: id(d.id) }, { lida: d.on === true }); return { ok: true }; },
  async adm_apagar_mensagem(d, e) { const [m] = await tira("mensagens", { id: id(d.id) }); if (m) await anota(e, "apagou uma mensagem", m.assunto); return { ok: true }; },
  adm_avisos: () => ler("avisos", {}).then((l) => l.sort((a, b) => (a.criado_em < b.criado_em ? 1 : -1))),
  async adm_aviso(d, e) { const m = { titulo: txt(d.titulo, "Título", 80, 3), texto: txt(d.texto, "Texto", 600, 3) }; await por("avisos", m); await anota(e, "publicou o aviso", m.titulo); return { ok: true }; },
  async adm_aviso_ativo(d, e) { const [a] = await muda("avisos", { id: id(d.id) }, { ativo: d.on === true }); if (a) await anota(e, d.on === true ? "ligou o aviso" : "desligou o aviso", a.titulo); return { ok: true }; },
  async adm_apagar_aviso(d, e) { const [a] = await tira("avisos", { id: id(d.id) }); if (a) await anota(e, "apagou o aviso", a.titulo); return { ok: true }; },
};
const tem = (o: object, k: string) => Object.hasOwn(o, k);
export async function POST(req: NextRequest, { params }: { params: Promise<{ acao: string }> }) {
  try {
    const { acao } = await params, origem = req.headers.get("origin");
    if (!origem || new URL(origem).host !== req.headers.get("host")) throw new Aviso("Origem não permitida.", 403);
    if (Number(req.headers.get("content-length") ?? 0) > 60_000) throw new Aviso("Conteúdo grande demais.", 413);
    const d = (await req.json().catch(() => ({}))) as D; if (!d || typeof d !== "object" || Array.isArray(d)) throw new Aviso("Pedido inválido.");
    if (tem(abertas, acao)) return R(await abertas[acao](d));
    if (!tem(fechadas, acao) && !tem(admin, acao)) throw new Aviso("Não encontrado.", 404);
    const e = await quem(); if (!e) throw new Aviso("Entre na sua conta.", 401);
    if (tem(admin, acao)) { if (!e.admin) throw new Aviso("Área da administração.", 403); return R(await admin[acao](d, e)); }
    return R(await fechadas[acao](d, e));
  } catch (x) {
    if (x instanceof Aviso) return R({ erro: x.message }, x.st);
    console.error("api", x instanceof Error ? x.message : x);
    return R({ erro: "Não foi possível falar com o banco agora. Tente de novo em instantes." }, 503);
  }
}
