import { Ferramentas } from "@/components/painel/telas"; import { dentro } from "@/lib/guarda";
export const metadata = { title: "Ferramentas" };
export default async function P() { await dentro(); return <Ferramentas />; }
