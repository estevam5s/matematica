import type { ReactNode } from "react"; import { Casca } from "@/components/painel/casca"; import { ler, rpc } from "@/lib/db"; import { dentro } from "@/lib/guarda"; import { dominio } from "@/lib/progresso"; import { AULAS } from "@/lib/aulas"; import type { Painel } from "@/lib/tipos";
import "./bento.css"; import "./painel.css";
export const dynamic = "force-dynamic"; export const metadata = { title: { default: "Painel", template: "%s | Painel MathLearn" }, robots: { index: false } };
const TEMA = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;
export default async function L({ children }: { children: ReactNode }) {
  const e = await dentro(), [p, m] = await Promise.all([rpc<Painel>("painel", { eu: e.id }), e.admin ? ler("mensagens", { lida: false }, "id") : []]);
  const d = p.aulas.filter((a) => dominio(a) >= 70).length, t = p.tarefas.filter((x) => x.prazo >= p.hoje && x.feitas < x.quantas).length;
  return <><script dangerouslySetInnerHTML={{ __html: TEMA }} /><Casca eu={e} erros={p.erros} tarefas={t} mensagens={m.length} dominadas={d} total={AULAS.length}>{children}</Casca></>;
}
