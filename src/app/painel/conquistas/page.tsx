import { Conquistas } from "@/components/painel/telas"; import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda"; import type { Painel } from "@/lib/tipos";
export const metadata = { title: "Conquistas" };
export default async function P() { const e = await dentro(); return <Conquistas p={await rpc<Painel>("painel", { eu: e.id })} />; }
