"use client";
export default function Erro({ reset }: { reset: () => void }) { return <div className="b-grade"><section className="b-quadro b-l4"><div className="b-vazio"><p>Não foi possível falar com o banco agora. O que você já respondeu está guardado.</p><button className="b-botao" onClick={reset}>Tentar de novo</button></div></section></div>; }
