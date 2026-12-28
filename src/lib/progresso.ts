import { AULAS, NIVEIS } from "./aulas";
import type { Dia, Painel } from "./tipos";
const soma = (d: string, n: number) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
/** Os últimos n dias, com zero onde não houve estudo. */
export function janela<T extends { d: string }>(dias: T[], hoje: string, n: number, zero: Omit<T, "d">): T[] { const m = new Map(dias.map((x) => [x.d, x])); return Array.from({ length: n }, (_, i) => { const d = soma(hoje, i - n + 1); return m.get(d) ?? ({ d, ...zero } as T); }); }
/** Dias seguidos com pelo menos uma resposta. Hoje sem estudo ainda não quebra a sequência. */
export function sequencia(dias: Dia[], hoje: string) { const s = new Set(dias.filter((x) => x.n > 0).map((x) => x.d)); let n = 0, d = s.has(hoje) ? hoje : soma(hoje, -1); while (s.has(d)) { n++; d = soma(d, -1); } let maior = 0, k = 0, ant = ""; for (const x of [...s].sort()) { k = ant && soma(ant, 1) === x ? k + 1 : 1; maior = Math.max(maior, k); ant = x; } return { atual: n, maior }; }
/** Domínio de uma aula: acertos nas dez últimas, com peso menor enquanto houver poucas respostas. */
export const dominio = (a?: { n: number; u10: number }) => (a ? Math.round((a.u10 / 10) * 100) : 0);
export function proxima(p: Painel, nivel: number) { const m = new Map(p.aulas.map((a) => [a.aula, a])); const l = AULAS.filter((a) => a.nivel === nivel); const pronta = (id: string) => dominio(m.get(id)) >= 70; return l.find((a) => !pronta(a.id) && (a.antes ?? []).every((x) => pronta(x) || AULAS.find((y) => y.id === x)!.nivel < nivel)) ?? l.find((a) => !pronta(a.id)) ?? AULAS.find((a) => a.nivel > nivel && !pronta(a.id)) ?? null; }
export type Conquista = { id: string; nome: string; texto: string; tem: number; falta: number };
export function conquistas(p: Painel): Conquista[] {
  const certas = p.pontos / 10, seq = sequencia(p.dias, p.hoje).maior, dom = new Set(p.aulas.filter((a) => dominio(a) >= 70).map((a) => a.aula)), dias = p.dias.filter((d) => d.n > 0).length, melhor = Math.max(0, ...p.simulados.map((s) => Math.round((s.certas / s.total) * 100)));
  const c = (id: string, nome: string, texto: string, tem: number, falta: number) => ({ id, nome, texto, tem: Math.min(tem, falta), falta });
  return [
    c("primeira", "Primeiro passo", "Acerte a primeira questão.", certas, 1), c("cinquenta", "Meia centena", "Acerte 50 questões diferentes.", certas, 50), c("duzentas", "Mão firme", "Acerte 200 questões diferentes.", certas, 200), c("mil", "Milhar", "Acerte 1.000 questões diferentes.", certas, 1000),
    c("tres", "Três dias", "Estude três dias seguidos.", seq, 3), c("semana", "Semana cheia", "Estude sete dias seguidos.", seq, 7), c("mes", "Mês inteiro", "Estude 30 dias seguidos.", seq, 30), c("dias50", "Constância", "Estude em 50 dias, seguidos ou não.", dias, 50),
    c("leitor", "Leitura em dia", "Leia dez aulas até o fim.", p.lidas.length, 10), c("simulado", "Contra o relógio", "Termine um simulado.", p.simulados.length, 1), c("nota80", "Oito ou mais", "Faça 80% num simulado.", melhor, 80), c("nota100", "Gabarito", "Faça 100% num simulado.", melhor, 100),
    ...NIVEIS.map((n, i) => { const l = AULAS.filter((a) => a.nivel === i); return c("nivel-" + n.id, n.nome + " completo", `Domine as ${l.length} aulas do nível.`, l.filter((a) => dom.has(a.id)).length, l.length); }),
  ];
}
