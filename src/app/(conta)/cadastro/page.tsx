import { redirect } from "next/navigation"; import { Porta } from "@/components/porta"; import { eu } from "@/lib/sessao"; import { meta } from "@/lib/site";
export const metadata = meta("Criar conta", "Crie uma conta gratuita para guardar o progresso em matemática.", "/cadastro"); export const dynamic = "force-dynamic";
export default async function P() { if (await eu().catch(() => null)) redirect("/painel"); return <Porta modo="cadastro" />; }
