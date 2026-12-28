import Link from "next/link"; import { Logo } from "@/components/pecas"; import "./site.css";
export const metadata = { title: "Página não encontrada" };
export default function N() { return <main className="st nf"><Link href="/" className="marca"><Logo />MathLearn</Link><h1>404 = 2² × 101</h1><p className="xl">O número tem fatores. A página, não: este endereço não existe.</p><p style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}><Link className="bt" href="/">Voltar ao início</Link><Link className="bt vz" href="/aulas">Ver as aulas</Link></p></main>; }
