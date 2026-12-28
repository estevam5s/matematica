import { Aulas } from "@/components/painel/telas"; import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda"; import type { Painel } from "@/lib/tipos";
export const metadata = { title: "Aulas" };
export default async function P() { const e = await dentro(); return <Aulas p={await rpc<Painel>("painel", { eu: e.id })} nivel={e.nivel} />; }
