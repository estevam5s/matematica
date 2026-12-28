import { Desempenho } from "@/components/painel/admin"; import { rpc } from "@/lib/db"; import { chefe } from "@/lib/guarda"; import type { Admin } from "@/lib/tipos";
export const metadata = { title: "Desempenho" };
export default async function P() { await chefe(); return <Desempenho a={await rpc<Admin>("admin")} />; }
