import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
/** Sinal de mais e x dividindo o mesmo quadrado: soma e multiplicação. */
export function Logo({ tam = 34 }: { tam?: number }) { return <svg width={tam} height={tam} viewBox="0 0 40 40" aria-hidden><rect width="40" height="40" rx="12" fill="#29594B" /><path d="M8 29V14l8 9 8-9v15" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M32 11v10M27 16h10" stroke="#FFDB1E" strokeWidth="4" strokeLinecap="round" transform="translate(-1.5 9)" /></svg>; }
export function Estrela({ t = 40, ...p }: { t?: number; style?: React.CSSProperties }) { return <svg className="estr" width={t} height={t} viewBox="0 0 40 40" aria-hidden {...p}><path d="M20 0c1.6 12.4 7.6 18.4 20 20-12.4 1.6-18.4 7.6-20 20C18.4 27.6 12.4 21.6 0 20 12.400 18.400 18.400 12.400 20 0Z" fill="currentColor" /></svg>; }
export const Seta = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="b7">{children}<i><ArrowRight size={22} /></i></Link>;
export function Cabeca({ titulo, texto, img, mig, lg }: { titulo: ReactNode; texto?: ReactNode; img?: string; mig?: [string, string]; lg?: boolean }) {
  return <section className={"ci" + (lg ? " lg" : "")}><Estrela style={{ left: "58%", top: "16%" }} /><div className="cx">{mig && <p className="mg"><Link href={mig[0]}>{mig[1]}</Link></p>}<h1>{titulo}</h1>{texto && <p className="xl">{texto}</p>}</div>{img && <div className="co" style={{ backgroundImage: `url(/img/${img}.webp)` }} aria-hidden />}</section>;
}
export function Chamada({ titulo = "Comece por uma questão. A conta fica para depois.", texto = "Grátis, sem anúncio e sem cartão.", href = "/exercicios", selo = "Praticar" }: { titulo?: string; texto?: string; href?: string; selo?: string }) {
  return <section className="cf" style={{ backgroundImage: "url(/img/faixa.webp)" }}><div className="cx"><div data-rv><h2>{titulo}</h2><p>{texto}</p></div><Link href={href} className="selo" aria-label={selo}><svg className="gi" viewBox="0 0 172 172" aria-hidden><defs><path id="volta" d="M86 86m-70 0a70 70 0 1 1 140 0a70 70 0 1 1-140 0" /></defs><text><textPath href="#volta" textLength="432">{`${selo} agora · ${selo} agora · ${selo} agora · `}</textPath></text></svg><ArrowRight size={46} strokeWidth={1.6} /></Link></div></section>;
}
