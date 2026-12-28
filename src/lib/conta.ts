/* Lê uma expressão digitada e devolve uma função de x. Nada de eval: só os sinais e nomes abaixo. */
type Fn = (x: number) => number;
const NOMES: Record<string, (v: number) => number> = { sen: Math.sin, sin: Math.sin, cos: Math.cos, tan: Math.tan, tg: Math.tan, raiz: Math.sqrt, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp };
export class ErroConta extends Error {}
export function le(s: string, graus = false): Fn {
  const t = s.toLowerCase().replace(/(\d),(\d)/g, "$1.$2").replace(/[×·]/g, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-").replace(/√/g, "raiz").replace(/π/g, "pi").replace(/²/g, "^2").replace(/³/g, "^3").replace(/%/g, "/100").replace(/\s+/g, "");
  if (!t) throw new ErroConta("Escreva uma conta."); if (t.length > 200) throw new ErroConta("Conta longa demais.");
  let i = 0; const tem = (c: string) => (t[i] === c ? (i++, true) : false);
  const soma = (): Fn => { let a = prod(); for (;;) { if (tem("+")) { const l = a, r = prod(); a = (x) => l(x) + r(x); } else if (tem("-")) { const l = a, r = prod(); a = (x) => l(x) - r(x); } else return a; } };
  const prod = (): Fn => { let a = sinal(); for (;;) { if (tem("*")) { const l = a, r = sinal(); a = (x) => l(x) * r(x); } else if (tem("/")) { const l = a, r = sinal(); a = (x) => l(x) / r(x); } else if (i < t.length && /[a-z(]/.test(t[i])) { const l = a, r = pot(); a = (x) => l(x) * r(x); } else return a; } };
  const sinal = (): Fn => { if (tem("-")) { const r = sinal(); return (x) => -r(x); } if (tem("+")) return sinal(); return pot(); };
  const pot = (): Fn => { const b = base(); if (tem("^")) { const e = sinal(); return (x) => Math.pow(b(x), e(x)); } return b; };
  const base = (): Fn => {
    if (tem("(")) { const r = soma(); if (!tem(")")) throw new ErroConta("Falta fechar um parêntese."); return r; }
    const n = /^(\d+\.?\d*|\.\d+)/.exec(t.slice(i)); if (n) { i += n[0].length; const v = Number(n[0]); return () => v; }
    const p = /^[a-z]+/.exec(t.slice(i))?.[0];
    if (p) {
      for (const k of Object.keys(NOMES).sort((a, b) => b.length - a.length)) if (p.startsWith(k)) { i += k.length; const f = NOMES[k]; if (t[i] !== "(") { const a = base(); return aplica(k, f, a); } const a = base(); return aplica(k, f, a); }
      if (p.startsWith("pi")) { i += 2; return () => Math.PI; } if (p[0] === "e") { i++; return () => Math.E; } if (p[0] === "x") { i++; return (x) => x; }
      throw new ErroConta(`Não conheço "${p}". Use x, sen, cos, tan, raiz, log, ln, pi.`);
    }
    throw new ErroConta(i >= t.length ? "A conta está incompleta." : `Não entendi "${t[i]}".`);
  };
  const aplica = (k: string, f: (v: number) => number, a: Fn): Fn => (graus && ["sen", "sin", "cos", "tan", "tg"].includes(k) ? (x) => f((a(x) * Math.PI) / 180) : (x) => f(a(x)));
  const r = soma(); if (i < t.length) throw new ErroConta(`Não entendi "${t[i]}".`); return r;
}
export const calcula = (s: string, graus = true) => { const v = le(s, graus)(NaN); if (/x/i.test(s.replace(/exp/gi, ""))) throw new ErroConta("Para usar x, vá ao gráfico."); if (!Number.isFinite(v)) throw new ErroConta(Number.isNaN(v) ? "Essa conta não tem resultado real." : "Divisão por zero ou número grande demais."); return Math.round((v + Number.EPSILON) * 1e10) / 1e10; };
