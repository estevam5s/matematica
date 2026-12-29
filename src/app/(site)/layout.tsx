import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/pecas";
import { Efeitos, Topo } from "@/components/site";
import { LEGAL } from "@/lib/legal";
import { NOME } from "@/lib/site";
import "../site.css";
import Abertura from "@/components/abertura"; import ChatSistema from "@/components/chat-sistema";
const Lista = ({ t, l }: { t: string; l: [string, string][] }) => <div><h3>{t}</h3><ul>{l.map(([h, n]) => <li key={h}><Link href={h}>{n}</Link></li>)}</ul></div>;
export default function Casca({ children }: { children: ReactNode }) {
  return <div className="st"><Abertura /><ChatSistema /><noscript><style>{"[data-rv]{opacity:1!important;transform:none!important}"}</style></noscript><a href="#conteudo" className="sr">Ir para o conteúdo</a><Efeitos /><Topo /><main id="conteudo">{children}</main>
    <footer className="rp"><div className="cx"><div className="ct"><div><Link href="/" className="marca"><Logo />{NOME}</Link><p style={{ marginTop: 14, maxWidth: "34ch" }}>Matemática passo a passo, em português. Projeto do Laboratório de Transformação Digital da Estácio Florianópolis.</p><small>Por Vagner Cordeiro e Estevam Souza.</small></div>
      <Lista t="Estudar" l={[["/aulas", "Aulas"], ["/exercicios", "Exercícios"], ["/ferramentas", "Ferramentas"], ["/formulas", "Fórmulas e termos"], ["/painel", "Meu painel"]]} /><Lista t="Saber mais" l={[["/aplicacoes", "Aplicações"], ["/historia", "História"], ["/sobre", "Sobre o projeto"], ["/perguntas", "Perguntas"], ["/contato", "Contato"]]} /><Lista t="Documentos" l={LEGAL.map((x) => ["/legal/" + x.id, x.titulo])} /></div></div><div className="fila" aria-hidden /></footer></div>;
}
