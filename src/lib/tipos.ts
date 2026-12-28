export const TERMOS = "2026-12-28";
export type Eu = { id: string; nome: string; email: string; nivel: number; meta: number; papel: "aluno" | "professor"; admin: boolean; criado_em: string };
export type Dia = { d: string; n: number; c: number; s: number };
export type Resposta = { id: number; aula: string; semente: number; dada: string; certa: boolean; segundos: number; modo: string; criado_em: string };
export type Tarefa = { id: string; turma: string; aula: string; quantas: number; prazo: string; feitas: number };
export type Simulado = { id: string; nivel: number; total: number; certas: number; segundos: number; criado_em: string };
export type Painel = { hoje: string; dias: Dia[]; aulas: { aula: string; n: number; c: number; em: string; u10: number }[]; pontos: number; lidas: { aula: string; em: string }[]; ultimas: Resposta[]; simulados: Simulado[]; erros: number; tarefas: Tarefa[]; avisos: { id: string; titulo: string; texto: string; criado_em: string }[] };
export type Admin = { hoje: string; pessoas: number; professores: number; turmas: number; ativos: number; respostas: number; certas: number; mensagens: number; dias: { d: string; n: number; c: number; p: number }[]; novos: { d: string; n: number }[]; niveis: { nivel: number; n: number }[]; aulas: { aula: string; n: number; c: number; s: number; p: number }[]; registro: { id: number; quem: string; acao: string; alvo: string | null; criado_em: string }[] };
