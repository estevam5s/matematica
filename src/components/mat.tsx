import { Fragment, type ReactNode } from "react";
/** Escreve matemática a partir de texto simples: [a|b] fração em pé, ^{} expoente, _{} índice, √{} raiz. */
export function Mat({ children }: { children: string }) { return <span className="mat">{monta(children)}</span>; }
const fecha = (s: string, i: number, a: string, b: string) => { let n = 0; for (let k = i; k < s.length; k++) { if (s[k] === a) n++; else if (s[k] === b && --n === 0) return k; } return -1; };
function monta(s: string): ReactNode[] {
  const saida: ReactNode[] = []; let texto = "", k = 0; const solta = () => { if (texto) { saida.push(<Fragment key={k++}>{texto}</Fragment>); texto = ""; } };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "[") { const f = fecha(s, i, "[", "]"), d = s.slice(i + 1, f); let n = 0, m = -1; for (let j = 0; j < d.length; j++) { if (d[j] === "[" || d[j] === "{") n++; else if (d[j] === "]" || d[j] === "}") n--; else if (d[j] === "|" && !n) { m = j; break; } }
      if (f > 0 && m > 0) { solta(); saida.push(<span className="fr" key={k++}><span>{monta(d.slice(0, m))}</span><span className="so"> sobre </span><span>{monta(d.slice(m + 1))}</span></span>); i = f; continue; } }
    if ((c === "^" || c === "_") && i + 1 < s.length) { const T = c === "^" ? "sup" : "sub"; let d: string, fim: number; if (s[i + 1] === "{") { fim = fecha(s, i + 1, "{", "}"); d = s.slice(i + 2, fim); } else { const m = /^[−-]?[\p{L}\d]/u.exec(s.slice(i + 1)); if (!m) { texto += c; continue; } d = m[0]; const dig = /^\d+/.exec(s.slice(i + 1)); if (dig) d = dig[0]; fim = i + d.length; } solta(); saida.push(<T key={k++}>{monta(d)}</T>); i = fim; continue; }
    if (c === "√" && s[i + 1] === "{") { const f = fecha(s, i + 1, "{", "}"); solta(); saida.push(<span className="rz" key={k++}><span aria-hidden>√</span><span>{monta(s.slice(i + 2, f))}</span></span>); i = f; continue; }
    texto += c;
  }
  solta(); return saida;
}
