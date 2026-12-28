import { Anotacoes } from "@/components/painel/telas"; import { ler } from "@/lib/db"; import { dentro } from "@/lib/guarda";
export const metadata = { title: "Anotações" };
export default async function P() { const e = await dentro(), l = await ler("notas", { usuario_id: e.id }, "aula,texto,mudado_em"); return <Anotacoes notas={l.sort((a, b) => (a.mudado_em < b.mudado_em ? 1 : -1))} />; }
