import { Revisao } from "@/components/painel/telas"; import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda";
export const metadata = { title: "Revisão" };
export default async function P() { const e = await dentro(); return <Revisao erros={await rpc<{ aula: string; semente: number; dada: string; criado_em: string }[]>("erros", { eu: e.id })} />; }
