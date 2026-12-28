import { Prova } from "@/components/painel/telas"; import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda"; import type { Painel } from "@/lib/tipos";
export const metadata = { title: "Simulado" };
export default async function P() { const e = await dentro(), p = await rpc<Painel>("painel", { eu: e.id }); return <Prova nivel={e.nivel} feitos={p.simulados} />; }
