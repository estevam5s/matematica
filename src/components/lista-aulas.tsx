"use client";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AREAS, AULAS, NIVEIS } from "@/lib/aulas";
import { Mat } from "./mat";
const limpa = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const EXTRA: Record<string, string> = { "equacao-do-2-grau": "bhaskara baskara delta segundo grau", "equacao-do-1-grau": "primeiro grau x incognita", "analise-combinatoria": "permutacao arranjo combinacao fatorial", "matrizes": "determinante", "pitagoras": "hipotenusa cateto", "multiplicacao": "tabuada vezes", "porcentagem": "desconto aumento", "trigonometria": "seno cosseno tangente", "derivadas": "derivada", "integrais": "integral area sob a curva", "fracoes": "fracao mmc", "progressoes": "pa pg", "exponencial-e-logaritmo": "log", "razao-e-proporcao": "regra de tres", "circulo": "circunferencia pi" };
export function ListaAulas() {
  const [q, setQ] = useState(""), [area, setArea] = useState("");
  useEffect(() => { setQ(new URLSearchParams(location.search).get("q") ?? ""); }, []);
  const l = useMemo(() => { const p = limpa(q).split(/\s+/).filter(Boolean).map((x) => x.replace(/s$/, "")); return AULAS.filter((a) => (!area || a.area === area) && p.every((x) => limpa(`${a.titulo} ${a.resumo} ${a.area} ${EXTRA[a.id] ?? ""}`).includes(x))); }, [q, area]);
  return <>
    <div className="fl"><div className="cp-f" style={{ margin: 0 }}><label className="so" htmlFor="busca">Buscar aula</label><input id="busca" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Fração, Bhaskara, derivada..." /><span className="lp"><Search /></span></div>
      <div className="fi" role="group" aria-label="Área">{["", ...AREAS].map((a) => <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>{a || "Todas"}</button>)}</div></div>
    <p role="status" className="so">{l.length} aulas</p>
    {!l.length && <p className="rc" style={{ marginTop: 40 }}>Nenhuma aula com “{q}”. Tente outra palavra ou <Link href="/contato">peça o assunto</Link>.</p>}
    {NIVEIS.map((n, k) => { const g = l.filter((a) => a.nivel === k); return g.length ? <section key={n.id} id={n.id} className="nv"><div className="nv-t"><h2>{n.nome}</h2><p><b>{n.anos}.</b> {n.texto}</p></div><div className="gl">{g.map((a) => <Link key={a.id} href={"/aulas/" + a.id}><small>{a.area}</small><h3>{a.titulo}</h3><p>{a.resumo}</p><footer><span><Mat>{a.formula}</Mat></span><i><ArrowRight size={18} /></i></footer></Link>)}</div></section> : null; })}
  </>;
}
