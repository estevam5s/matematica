import { notFound } from "next/navigation"; import { Turma, type Tu } from "@/components/painel/turmas";  import { rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda";
export const metadata = { title: "Turma" };
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; if (!/^[0-9a-f-]{36}$/.test(id)) notFound(); const e = await dentro(), t = await rpc<Tu | null>("turma", { eu: e.id, p_id: id }); if (!t) notFound(); return <Turma t={t} hoje={new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })} />; }
