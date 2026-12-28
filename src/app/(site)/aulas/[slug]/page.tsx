import { ArrowLeft, ArrowRight, Lightbulb, TriangleAlert } from "lucide-react";
import type { Metadata } from "next"; import Link from "next/link"; import { notFound } from "next/navigation";
import { Figura } from "@/components/figura"; import { Mat } from "@/components/mat"; import { Cabeca } from "@/components/pecas"; import { Treino } from "@/components/treino";
import { AULA, AULAS, NIVEIS } from "@/lib/aulas"; import { meta } from "@/lib/site";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => AULAS.map((a) => ({ slug: a.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const a = AULA[(await params).slug]; return a ? meta(a.titulo, a.resumo, "/aulas/" + a.id) : {}; }
export default async function Pagina({ params }: P) {
  const a = AULA[(await params).slug]; if (!a) notFound();
  const i = AULAS.indexOf(a), ant = AULAS[i - 1], pro = AULAS[i + 1], n = NIVEIS[a.nivel];
  return <><Cabeca titulo={a.titulo} texto={a.resumo} mig={["/aulas#" + n.id, `${n.nome}, ${a.area.toLowerCase()}`]} lg />
    <section className="pt" style={{ paddingTop: 70 }}><div className="cx duas"><article className="al">
      <p className="fm"><Mat>{a.formula}</Mat></p>
      {!!a.antes?.length && <p className="an">Antes desta: {a.antes.map((x, k) => <span key={x}>{k > 0 && ", "}<Link href={"/aulas/" + x}>{AULA[x].titulo}</Link></span>)}.</p>}
      <ol className="ps">{a.passos.map(([t, x, e]) => <li key={t} data-rv><h2>{t}</h2><p><Mat>{x}</Mat></p><p className="eg"><Mat>{e}</Mat></p></li>)}</ol>
      {a.fig && <div data-rv id="figura"><h2 className="mm">Mexa e veja</h2><Figura qual={a.fig} /></div>}
      <div className="av"><div><TriangleAlert /><h3>O erro mais comum</h3><p><Mat>{a.erro}</Mat></p></div><div><Lightbulb /><h3>Onde se usa</h3><p><Mat>{a.uso}</Mat></p></div></div>
      <h2 className="mm" id="praticar">Agora é com você</h2><Treino aula={a.id} />
      <nav className="vz2" aria-label="Aulas vizinhas">{ant ? <Link href={"/aulas/" + ant.id}><ArrowLeft /><span><small>Anterior</small>{ant.titulo}</span></Link> : <span />}{pro && <Link href={"/aulas/" + pro.id}><span><small>Próxima</small>{pro.titulo}</span><ArrowRight /></Link>}</nav>
    </article><aside className="lat"><h2>{n.nome}</h2><ul>{AULAS.filter((x) => x.nivel === a.nivel).map((x) => <li key={x.id}><Link href={"/aulas/" + x.id} aria-current={x.id === a.id ? "page" : undefined}>{x.titulo}</Link></li>)}</ul></aside></div></section></>;
}
