"use client";
import { ArrowRight, Check, Lightbulb, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AULA } from "@/lib/aulas";
import { confere, mostra, novaSemente, questao, type Questao } from "@/lib/questoes";
import { Mat } from "./mat";
import { chama } from "@/lib/chama";
export type Item = { aula: string; semente: number };
/** Pratica sem fim (aulas) ou uma fila fixa (fila). Com conta, o servidor refaz a conta e guarda. */
export function Exercicio({ aulas, fila, conta = false, modo = "pratica", aoResponder, aoFim }: { aulas?: string[]; fila?: Item[]; conta?: boolean; modo?: "pratica" | "revisao"; aoResponder?: (i: Item, certa: boolean) => void; aoFim?: () => void }) {
  const [it, setIt] = useState<Item | null>(null), [n, setN] = useState(0), [v, setV] = useState(""), [dica, setDica] = useState(false), [res, setRes] = useState<null | { certa: boolean; dada: string; viu?: boolean }>(null), [pl, setPl] = useState<boolean[]>([]), [erro, setErro] = useState("");
  const t0 = useRef(0), campo = useRef<HTMLInputElement>(null), prox = useRef<HTMLButtonElement>(null), chave = (aulas ?? []).join(), vivo = useRef(false);
  const sorteia = useCallback((k: number): Item | null => (fila ? fila[k] ?? null : { aula: chave.split(",")[Math.floor(Math.random() * chave.split(",").length)], semente: novaSemente() }), [fila, chave]);
  useEffect(() => { setN(0); setIt(sorteia(0)); setV(""); setRes(null); setDica(false); t0.current = Date.now(); }, [sorteia]);
  useEffect(() => { if (vivo.current) (res ? prox : campo).current?.focus({ preventScroll: true }); }, [res, it]);
  if (!it) return <div className="ex" aria-busy>{fila ? "Nada para fazer aqui." : ""}</div>;
  const q: Questao = questao(it.aula, it.semente);
  const responde = async (dada: string, viu = false) => {
    if (res || (!dada.trim() && !viu)) return; vivo.current = true;
    const certa = !viu && confere(q, dada); setRes({ certa, dada, viu }); setPl((p) => [...p.slice(-11), certa]); aoResponder?.(it, certa); setErro("");
    if (conta) try { await chama("responder", { ...it, dada: viu ? "não sei" : dada, segundos: Math.round((Date.now() - t0.current) / 1000), modo }); } catch (e) { setErro((e as Error).message + " Esta resposta não foi guardada."); }
  };
  const segue = () => { const x = sorteia(n + 1); if (!x) { aoFim?.(); return; } setN(n + 1); setIt(x); setV(""); setRes(null); setDica(false); t0.current = Date.now(); };
  return <section className="ex" aria-label="Exercício">
    <div className="ex-tp"><span>{AULA[it.aula].titulo}{fila && `, ${n + 1} de ${fila.length}`}</span><span className="ex-pl" role="img" aria-label={`${pl.filter(Boolean).length} certas nas últimas ${pl.length}`}>{pl.map((c, i) => <i key={i} className={c ? "s" : "n"} />)}</span></div>
    <p className="ex-q"><Mat>{q.texto}</Mat></p>
    {q.opcoes ? <div className="ex-op">{q.opcoes.map((o, i) => <button key={i} type="button" disabled={!!res} className={res ? (i === q.certa ? "sim" : String(i) === res.dada ? "nao" : "") : ""} onClick={() => responde(String(i))}><Mat>{o}</Mat></button>)}</div>
      : !res && <form onSubmit={(e) => { e.preventDefault(); responde(v); }}><label className="ex-in">{q.unidade === "R$" && <span style={{ marginRight: 10 }}>R$</span>}<span className="so">Sua resposta</span><input ref={campo} value={v} onChange={(e) => setV(e.target.value)} maxLength={40} inputMode="text" autoComplete="off" placeholder="Sua resposta" />{q.unidade && q.unidade !== "R$" && <span>{q.unidade}</span>}</label><button className="ex-b" disabled={!v.trim()}>Conferir</button></form>}
    {dica && !res && <p className="ex-dc" role="status">{q.dica}</p>}
    {!res && <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}><button type="button" className="ex-b vz" style={{ minHeight: 48, padding: "0 22px" }} onClick={() => setDica(true)} disabled={dica}><Lightbulb size={18} />Dica</button><button type="button" className="ex-b vz" style={{ minHeight: 48, padding: "0 22px" }} onClick={() => responde("", true)}>Ver a resolução</button></div>}
    {res && <><div className={"ex-r" + (res.certa ? "" : " nao")} role="status"><b>{res.certa ? <><Check size={22} />Certo</> : <>{!res.viu && <X size={22} />}<span>A resposta é <Mat>{`${q.unidade === "R$" ? "R$ " : ""}${mostra(q)}${q.unidade && q.unidade !== "R$" ? (/[°%]/.test(q.unidade) ? "" : " ") + q.unidade : ""}`}</Mat></span></>}</b><ol>{q.passos.map((p, i) => <li key={i}><Mat>{p}</Mat></li>)}</ol></div>{erro && <p className="ex-dc" role="alert">{erro}</p>}<div><button ref={prox} type="button" className="ex-b" onClick={segue}>{fila && n + 1 >= fila.length ? "Terminar" : "Próxima"}<ArrowRight size={20} /></button></div></>}
  </section>;
}
