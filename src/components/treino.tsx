"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AULA, AULAS, NIVEIS } from "@/lib/aulas";
import { Exercicio } from "./exercicio";
const useSessao = () => { const [on, set] = useState(false); useEffect(() => { fetch("/api/sessao").then((r) => r.json()).then((j) => set(!!j.on)).catch(() => {}); }, []); return on; };
const Placar = ({ n, c, on }: { n: number; c: number; on: boolean }) => <p className="pc" role="status">{n ? <><b>{c} de {n}</b> certas nesta visita. </> : null}{on ? "Suas respostas vão para o painel." : <><Link href="/cadastro">Crie uma conta</Link> para guardar o progresso.</>}</p>;
export function Treino({ aula }: { aula: string }) { const on = useSessao(), [p, set] = useState([0, 0]), l = useMemo(() => [aula], [aula]); return <><Exercicio aulas={l} conta={on} aoResponder={(_, c) => set(([n, k]) => [n + 1, k + +c])} /><Placar n={p[0]} c={p[1]} on={on} /></>; }
export function TreinoLivre() {
  const on = useSessao(), [nivel, setNivel] = useState(1), [aula, setAula] = useState(""), [p, set] = useState([0, 0]);
  useEffect(() => { const a = new URLSearchParams(location.search).get("aula"); if (a && AULA[a]) { setNivel(AULA[a].nivel); setAula(a); } }, []);
  const l = useMemo(() => (aula ? [aula] : AULAS.filter((a) => a.nivel === nivel).map((a) => a.id)), [nivel, aula]);
  return <div className="duas"><div><Exercicio aulas={l} conta={on} aoResponder={(_, c) => set(([n, k]) => [n + 1, k + +c])} /><Placar n={p[0]} c={p[1]} on={on} />{aula && <p className="pc"><Link href={"/aulas/" + aula}>Rever a aula {AULA[aula].titulo}</Link></p>}</div>
    <aside className="lat"><h2>Nível</h2><div className="fi" role="group" aria-label="Nível">{NIVEIS.map((n, i) => <button key={n.id} aria-pressed={nivel === i} onClick={() => { setNivel(i); setAula(""); }}>{n.nome}</button>)}</div><h2 style={{ marginTop: 30 }}>Assunto</h2><div className="esc" role="group" aria-label="Assunto">{[{ id: "", titulo: "Tudo misturado" }, ...AULAS.filter((a) => a.nivel === nivel)].map((a) => <button key={a.id} aria-pressed={aula === a.id} onClick={() => setAula(a.id)}>{a.titulo}</button>)}</div></aside></div>;
}
