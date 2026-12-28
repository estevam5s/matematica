import { Turmas, type T } from "@/components/painel/turmas";  import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda";
export const metadata = { title: "Turmas" };
export default async function P() { const e = await dentro(); return <Turmas eu={e} t={await rpc<T>("turmas_de", { eu: e.id })} hoje={new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })} />; }
