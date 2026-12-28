import { Visao } from "@/components/painel/visao"; import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda"; import type { Painel } from "@/lib/tipos";
export const metadata = { title: "Visão geral" };
export default async function P() { const e = await dentro(), p = await rpc<Painel>("painel", { eu: e.id }), h = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "America/Sao_Paulo" })); return <Visao eu={e} p={p} oi={h < 5 || h >= 18 ? "Boa noite" : h < 12 ? "Bom dia" : "Boa tarde"} />; }
