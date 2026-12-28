/* Exercícios gerados a partir de uma semente: a mesma semente dá sempre a mesma questão.
   Assim o servidor corrige refazendo a conta, e uma questão errada pode voltar igual na revisão. */
import { AULAS } from "./aulas";
export type Questao = { texto: string; resposta: number; opcoes?: string[]; certa?: number; unidade?: string; passos: string[]; dica: string };
type R = { i: (a: number, b: number) => number; de: <T>(l: readonly T[]) => T; mistura: <T>(l: T[]) => T[] };
const sorteio = (s: number): R => {
  let a = (s * 2654435761) >>> 0;
  const n = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  n(); n();
  const i = (x: number, y: number) => x + Math.floor(n() * (y - x + 1));
  return { i, de: (l) => l[i(0, l.length - 1)], mistura: (l) => { const c = [...l]; for (let k = c.length - 1; k > 0; k--) { const j = i(0, k);[c[k], c[j]] = [c[j], c[k]]; } return c; } };
};
export const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a));
const red = (v: number, c = 6) => Math.round((v + Number.EPSILON) * 10 ** c) / 10 ** c;
/** Número em português, com sinal de menos de verdade. */
/** Até n casas, sem zeros sobrando. */
export const fl = (v: number, casas = 6) => f(Math.round((v + Number.EPSILON) * 10 ** casas) / 10 ** casas);
export const f = (v: number, casas?: number) => (v + 0).toLocaleString("pt-BR", { minimumFractionDigits: casas ?? 0, maximumFractionDigits: casas ?? 6 }).replace("-", "−");
const fr = (a: number, b: number) => { const s = a * b < 0 ? "−" : "", g = mdc(a, b) || 1, x = Math.abs(a) / g, y = Math.abs(b) / g; return y === 1 ? s + f(x) : `${s}[${x}|${y}]`; };
const par = (v: number) => (v < 0 ? `(${f(v)})` : f(v));
/** Termo com sinal para o meio da conta: " + 3x", " − x". */
const t = (c: number, x = "") => (c === 0 ? "" : ` ${c < 0 ? "−" : "+"} ${Math.abs(c) === 1 && x ? "" : f(Math.abs(c))}${x}`);
const ini = (c: number, x = "") => `${c < 0 ? "−" : ""}${Math.abs(c) === 1 && x ? "" : f(Math.abs(c))}${x}`;
const rs = (v: number) => "R$ " + f(v, Number.isInteger(v) ? 0 : 2);
const Q = (texto: string, resposta: number, dica: string, passos: string[], unidade?: string): Questao => ({ texto, resposta: red(resposta), dica, passos, unidade });
const E = (r: R, texto: string, certa: string, erradas: string[], dica: string, passos: string[]): Questao => { const o = r.mistura([certa, ...[...new Set(erradas)].filter((x) => x !== certa).slice(0, 3)]); return { texto, resposta: o.indexOf(certa), opcoes: o, certa: o.indexOf(certa), dica, passos }; };

type G = (r: R) => Questao;
const G: Record<string, G[]> = {
  "valor-posicional": [
    (r) => { const d = r.mistura([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], k = r.i(0, 3), v = d[k] * 10 ** (3 - k); return Q(`Em ${f(n)}, quanto vale o algarismo ${d[k]}?`, v, "Veja em que casa ele está: milhar, centena, dezena ou unidade.", [`${f(n)} = ${d.map((x, i) => f(x * 10 ** (3 - i))).join(" + ")}`, `O ${d[k]} vale ${f(v)}`]); },
    (r) => { const a = r.i(2, 9), b = r.i(1, 9), c = r.i(1, 9), n = a * 1000 + b * 10 + c; return Q(`Qual número é ${a} milhares, ${b} dezenas e ${c} unidades?`, n, "Faltou uma casa. O zero guarda o lugar dela.", [`${f(a * 1000)} + ${b * 10} + ${c}`, `= ${f(n)}, com zero nas centenas`]); }],
  "adicao-e-subtracao": [
    (r) => { const a = r.i(126, 789), b = r.i(118, 689); return Q(`${a} + ${b} = ?`, a + b, "Some unidades com unidades. Se passar de 9, sobe um.", [`Unidades: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}`, `${a} + ${b} = ${f(a + b)}`]); },
    (r) => { const b = r.i(118, 489), a = b + r.i(35, 480); return Q(`${a} − ${b} = ?`, a - b, "Se o de cima for menor, empreste uma dezena.", [`${a} − ${b} = ${a - b}`, `Prova: ${a - b} + ${b} = ${a}`]); },
    (r) => { const p = r.i(11, 46), n = r.de([50, 100]); return Q(`Um lanche custa ${rs(p)} e foi pago com uma nota de ${rs(n)}. Quanto é o troco?`, n - p, "Troco é o que falta do preço até a nota.", [`${n} − ${p} = ${n - p}`], "R$"); }],
  multiplicacao: [
    (r) => { const a = r.i(3, 9), b = r.i(1, 4) * 10 + r.i(2, 9), d = Math.floor(b / 10) * 10; return Q(`${a} × ${b} = ?`, a * b, "Separe dezenas e unidades e some os dois resultados.", [`${a} × ${d} = ${a * d}`, `${a} × ${b % 10} = ${a * (b % 10)}`, `${a * d} + ${a * (b % 10)} = ${a * b}`]); },
    (r) => { const a = r.i(6, 14), b = r.i(5, 12); return Q(`Um auditório tem ${a} fileiras com ${b} cadeiras cada. Quantas cadeiras há?`, a * b, "Linhas vezes colunas.", [`${a} × ${b} = ${a * b}`], "cadeiras"); }],
  divisao: [
    (r) => { const b = r.i(3, 9), q = r.i(7, 24), s = r.i(1, b - 1), n = b * q + s; return Q(`Qual é o resto de ${n} ÷ ${b}?`, s, "Ache o maior múltiplo do divisor que cabe e veja o que sobra.", [`${b} × ${q} = ${b * q}`, `${n} − ${b * q} = ${s}`]); },
    (r) => { const b = r.i(3, 9), q = r.i(12, 48); return Q(`${b * q} ÷ ${b} = ?`, q, "Comece pela casa das centenas ou dezenas.", [`${b} × ${q} = ${b * q}`, `Então ${b * q} ÷ ${b} = ${q}`]); },
    (r) => { const c = r.de([40, 44, 46]), q = r.i(2, 5), n = c * q + r.i(3, c - 3); return Q(`${n} pessoas vão viajar em ônibus de ${c} lugares. Quantos ônibus são necessários?`, q + 1, "Quem sobra também precisa de lugar.", [`${n} ÷ ${c} dá ${q} e sobram ${n - c * q}`, `Precisa de mais um: ${q + 1}`], "ônibus"); }],
  medidas: [
    (r) => { const [de, para, k] = r.de([["m", "cm", 100], ["kg", "g", 1000], ["L", "mL", 1000], ["km", "m", 1000]] as const), v = r.i(12, 95) / 10; return Q(`Quantos ${para} há em ${f(v)} ${de}?`, v * k, "Para a unidade menor, multiplique.", [`1 ${de} = ${f(k)} ${para}`, `${f(v)} × ${f(k)} = ${f(red(v * k))}`], para); },
    (r) => { const [de, para, k] = r.de([["cm", "m", 100], ["g", "kg", 1000], ["mL", "L", 1000]] as const), v = r.i(12, 95) * (k / 10); return Q(`Quantos ${para} há em ${f(v)} ${de}?`, v / k, "Para a unidade maior, divida.", [`${f(v)} ÷ ${f(k)} = ${f(red(v / k))}`], para); },
    (r) => { const h = r.i(1, 5), q = r.de([0.25, 0.5, 0.75]); return Q(`${f(h + q)} horas são quantos minutos?`, (h + q) * 60, "Uma hora tem 60 minutos, não 100.", [`${f(h + q)} × 60 = ${f((h + q) * 60)}`], "min"); }],
  "perimetro-e-area": [
    (r) => { const b = r.i(4, 15), h = r.i(3, 12); return Q(`Qual é a área de um retângulo de ${b} m por ${h} m?`, b * h, "Área é o que cabe dentro: base vezes altura.", [`${b} × ${h} = ${b * h}`], "m²"); },
    (r) => { const b = r.i(4, 15), h = r.i(3, 12); return Q(`Quantos metros de cerca contornam um terreno de ${b} m por ${h} m?`, 2 * (b + h), "Cerca é contorno. Some os quatro lados.", [`2 × (${b} + ${h}) = ${2 * (b + h)}`], "m"); },
    (r) => { const h = r.i(3, 9), b = r.i(4, 14); return Q(`Um retângulo tem área de ${b * h} m² e altura de ${h} m. Qual é a base?`, b, "Desfaça a multiplicação.", [`${b * h} ÷ ${h} = ${b}`], "m"); }],
  fracoes: [
    (r) => { const b = r.i(2, 6); let d = r.i(2, 9); if (d === b) d++; const a = r.i(1, b - 1), c = r.i(1, d - 1), m = (b * d) / mdc(b, d), x = (a * m) / b, y = (c * m) / d; return Q(`[${a}|${b}] + [${c}|${d}] = ?`, (x + y) / m, "Leve as duas ao mesmo denominador. Pode responder como fração, por exemplo 5/6.", [`Denominador comum: ${m}`, `[${x}|${m}] + [${y}|${m}] = [${x + y}|${m}]`, `= ${fr(x + y, m)}`]); },
    (r) => { const b = r.i(3, 8), a = r.i(2, b - 1), n = b * r.i(3, 12); return Q(`Quanto é [${a}|${b}] de ${n}?`, (n / b) * a, "Divida pelo de baixo e multiplique pelo de cima.", [`${n} ÷ ${b} = ${n / b}`, `${n / b} × ${a} = ${(n / b) * a}`]); },
    (r) => { const k = r.i(2, 7), b = r.i(3, 9); let a = r.i(1, b - 1); while (mdc(a, b) > 1) a--; return E(r, `Qual é a forma mais simples de [${a * k}|${b * k}]?`, `[${a}|${b}]`, [`[${a + 1}|${b}]`, `[${a}|${b + 1}]`, `[${a + 1}|${b + 2}]`, `[${b}|${a}]`], "Divida em cima e embaixo pelo maior divisor comum.", [`O maior divisor comum é ${k}`, `[${a * k}|${b * k}] = [${a}|${b}]`]); }],
  decimais: [
    (r) => { const a = r.i(11, 98) / 10, b = r.i(105, 985) / 100; return Q(`${f(a)} + ${f(b)} = ?`, a + b, "Vírgula embaixo de vírgula. Complete com zero.", [`${f(a, 2)} + ${f(b, 2)} = ${f(red(a + b))}`]); },
    (r) => { const a = r.i(12, 48) / 10, b = r.i(2, 9) / 10; return Q(`${f(a)} × ${f(b)} = ?`, a * b, "Multiplique sem a vírgula e conte duas casas no fim.", [`${a * 10} × ${b * 10} = ${Math.round(a * b * 100)}`, `Com duas casas: ${f(red(a * b))}`]); },
    (r) => { const b = r.i(2, 9) / 10, q = r.i(3, 15), a = red(b * q); return Q(`${f(a)} ÷ ${f(b)} = ?`, q, "Multiplique os dois por 10 antes de dividir.", [`${f(red(a * 10))} ÷ ${f(red(b * 10))} = ${q}`]); }],
  porcentagem: [
    (r) => { const p = r.de([5, 15, 20, 25, 30, 35, 40, 60, 75]), x = r.i(3, 24) * 20; return Q(`Quanto é ${p}% de ${x}?`, (p * x) / 100, "Ache 10% primeiro, ou multiplique pelo decimal.", [`${p}% = ${f(p / 100)}`, `${f(p / 100)} × ${x} = ${f((p * x) / 100)}`]); },
    (r) => { const p = r.de([10, 15, 20, 25, 30, 40]), x = r.i(4, 30) * 20; return Q(`Um produto de ${rs(x)} está com ${p}% de desconto. Quanto custa agora?`, x * (1 - p / 100), "Se tirou o desconto, quanto por cento sobrou?", [`Sobram ${100 - p}%, ou ${f(1 - p / 100)}`, `${x} × ${f(1 - p / 100)} = ${f(red(x * (1 - p / 100)))}`], "R$"); },
    (r) => { const a = r.i(2, 10) * 20, p = r.de([5, 10, 15, 20, 25, 30, 50]), b = a * (1 + p / 100); return Q(`O aluguel passou de ${rs(a * 10)} para ${rs(red(b * 10))}. Qual foi o aumento, em porcentagem?`, p, "Divida o aumento pelo valor antigo.", [`Aumento: ${f(red(b * 10 - a * 10))}`, `${f(red(b * 10 - a * 10))} ÷ ${f(a * 10)} = ${f(p / 100)} = ${p}%`], "%"); }],
  "razao-e-proporcao": [
    (r) => { const a = r.i(2, 6), u = r.i(3, 12); let b = r.i(3, 12); if (b === a) b++; return Q(`${a} kg de arroz custam ${rs(a * u)}. Quanto custam ${b} kg?`, b * u, "Ache primeiro o preço de um quilo.", [`${a * u} ÷ ${a} = ${u} por kg`, `${u} × ${b} = ${b * u}`], "R$"); },
    (r) => { const a = r.i(2, 6), b = r.de([2, 3, 4].map((x) => x * a)), d = (b / a) * r.i(2, 6); return Q(`${a} pessoas pintam um muro em ${d} horas. No mesmo ritmo, em quantas horas ${b} pessoas pintam?`, (a * d) / b, "Mais gente, menos tempo. É inversa.", [`${a} × ${d} = ${a * d} horas de trabalho`, `${a * d} ÷ ${b} = ${(a * d) / b}`], "h"); },
    (r) => { const e = r.de([50, 100, 200, 250]), c = r.i(3, 14); return Q(`Num mapa de escala 1 : ${f(e * 100)}, dois pontos estão a ${c} cm. Quantos metros são na realidade?`, c * e, "Cada centímetro do mapa vale a escala em centímetros.", [`${c} × ${f(e * 100)} = ${f(c * e * 100)} cm`, `= ${f(c * e)} m`], "m"); }],
  "numeros-negativos": [
    (r) => { const a = r.i(-15, 15) || 3, b = r.i(-15, -2); return Q(`${f(a)} + ${par(b)} = ?`, a + b, "Somar negativo anda para a esquerda na reta.", [`${f(a)} − ${-b} = ${f(a + b)}`]); },
    (r) => { const a = r.i(-12, 12) || 4, b = r.i(-12, -2); return Q(`${f(a)} − ${par(b)} = ?`, a - b, "Tirar um negativo é somar.", [`${f(a)} + ${-b} = ${f(a - b)}`]); },
    (r) => { const a = r.i(-9, -2), b = r.de([-1, 1]) * r.i(2, 9); return Q(`${par(a)} × ${par(b)} = ?`, a * b, "Sinais iguais, positivo. Diferentes, negativo.", [`${-a} × ${Math.abs(b)} = ${Math.abs(a * b)}`, `Sinais ${b < 0 ? "iguais" : "diferentes"}: ${f(a * b)}`]); }],
  "potencias-e-raizes": [
    (r) => { const [b, e] = r.de([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [4, 3], [5, 3], [10, 4], [6, 3]]); return Q(`${b}^${e} = ?`, b ** e, "A base se multiplica por ela mesma, e não pelo expoente.", [`${Array(e).fill(b).join(" × ")} = ${f(b ** e)}`]); },
    (r) => { const n = r.i(4, 16); return Q(`√{${n * n}} = ?`, n, "Que número positivo vezes ele mesmo dá isso?", [`${n} × ${n} = ${n * n}`]); },
    (r) => { const b = r.de([2, 3, 5, 7]), m = r.i(3, 9), n = r.i(2, 6), d = r.de([0, 1]); const [x, y] = [Math.max(m, n) + 1, Math.min(m, n)]; return Q(d ? `Em ${b}^${x} ÷ ${b}^${y} = ${b}^{n}, quanto vale n?` : `Em ${b}^${x} × ${b}^${y} = ${b}^{n}, quanto vale n?`, d ? x - y : x + y, "Mesma base: multiplicar soma os expoentes, dividir subtrai.", [d ? `${x} − ${y} = ${x - y}` : `${x} + ${y} = ${x + y}`]); }],
  "equacao-do-1-grau": [
    (r) => { const x = r.i(-9, 12) || 5, a = r.i(2, 9), b = r.de([-1, 1]) * r.i(2, 20); return Q(`Resolva ${a}x${t(b)} = ${f(a * x + b)}`, x, "Tire o que soma, depois desfaça a multiplicação.", [`${a}x = ${f(a * x)}`, `x = ${f(a * x)} ÷ ${a} = ${f(x)}`, `Confira: ${a} × ${par(x)}${t(b)} = ${f(a * x + b)}`]); },
    (r) => { const x = r.i(2, 12), c = r.i(2, 5), a = c + r.i(1, 5), b = r.i(2, 15), d = (a - c) * x + b; return Q(`Resolva ${a}x + ${b} = ${c}x + ${d}`, x, "Junte os x de um lado e os números do outro.", [`${a}x − ${c}x = ${d} − ${b}`, `${ini(a - c, "x")} = ${d - b}`, `x = ${x}`]); },
    (r) => { const b = r.i(4, 9), a = r.i(2, 5), k = r.i(4, 18); return Q(`Uma corrida custa ${rs(b)} fixos mais ${rs(a)} por km. Com ${rs(a * k + b)}, quantos km dá para andar?`, k, "Tire a parte fixa antes de dividir.", [`${a}x + ${b} = ${a * k + b}`, `${a}x = ${a * k}`, `x = ${k}`], "km"); }],
  sistemas: [
    (r) => { const x = r.i(3, 15), y = r.i(1, x - 1), q = r.de(["x", "y"]); return Q(`Se x + y = ${x + y} e x − y = ${x - y}, quanto vale ${q}?`, q === "x" ? x : y, "Some as duas equações para sumir com o y.", [`2x = ${2 * x}`, `x = ${x}`, `y = ${x + y} − ${x} = ${y}`]); },
    (r) => { const c = r.i(4, 14), g = r.i(3, 12); return Q(`Num sítio há galinhas e coelhos: ${c + g} cabeças e ${4 * c + 2 * g} pés. Quantos coelhos há?`, c, "Se todos fossem galinhas, quantos pés faltariam?", [`Todos com 2 pés: ${2 * (c + g)}`, `Faltam ${2 * c} pés, 2 por coelho`, `${2 * c} ÷ 2 = ${c}`], "coelhos"); }],
  "angulos-e-triangulos": [
    (r) => { const a = r.i(25, 85), b = r.i(25, 85); return Q(`Dois ângulos de um triângulo medem ${a}° e ${b}°. Quanto mede o terceiro?`, 180 - a - b, "Os três somam 180 graus.", [`180 − ${a} − ${b} = ${180 - a - b}`], "°"); },
    (r) => { const a = r.i(20, 160); return Q(`Dois ângulos formam uma reta. Um mede ${a}°. E o outro?`, 180 - a, "Sobre uma reta, meia volta.", [`180 − ${a} = ${180 - a}`], "°"); },
    (r) => { const v = r.i(20, 80); return Q(`Um triângulo isósceles tem o ângulo do topo com ${2 * v > 160 ? 40 : 2 * v}°. Quanto mede cada ângulo da base?`, (180 - (2 * v > 160 ? 40 : 2 * v)) / 2, "Os dois da base são iguais.", [`180 − ${2 * v > 160 ? 40 : 2 * v} = ${180 - (2 * v > 160 ? 40 : 2 * v)}`, `Dividido por 2: ${(180 - (2 * v > 160 ? 40 : 2 * v)) / 2}`], "°"); }],
  pitagoras: [
    (r) => { const [a, b, c] = r.de([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = r.i(1, 3); return Q(`Os catetos medem ${a * k} e ${b * k}. Quanto mede a hipotenusa?`, c * k, "Some os quadrados e tire a raiz.", [`${a * k}^2 + ${b * k}^2 = ${f((a * k) ** 2 + (b * k) ** 2)}`, `√{${f((c * k) ** 2)}} = ${c * k}`]); },
    (r) => { const [a, b, c] = r.de([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = r.i(1, 2); return Q(`Um cabo de ${c * k} m vai do alto de um poste até um ponto do chão a ${a * k} m da base. Que altura tem o poste?`, b * k, "O cabo é a hipotenusa. Subtraia os quadrados.", [`${c * k}^2 − ${a * k}^2 = ${(b * k) ** 2}`, `√{${(b * k) ** 2}} = ${b * k}`], "m"); }],
  circulo: [
    (r) => { const a = r.i(2, 15); return Q(`Qual é o comprimento de uma circunferência de raio ${a} cm? Use π = 3,14.`, 2 * 3.14 * a, "Duas vezes π vezes o raio.", [`2 × 3,14 × ${a} = ${f(red(6.28 * a))}`], "cm"); },
    (r) => { const a = r.i(2, 12); return Q(`Qual é a área de um círculo de diâmetro ${2 * a} m? Use π = 3,14.`, 3.14 * a * a, "Cuidado: a fórmula usa o raio.", [`Raio: ${2 * a} ÷ 2 = ${a}`, `3,14 × ${a}^2 = ${f(red(3.14 * a * a))}`], "m²"); }],
  "media-e-mediana": [
    (r) => { const m = r.i(5, 20), d = r.i(1, 4), e = r.i(1, 4), l = [m - d, m + d, m - e, m + e, m]; return Q(`Qual é a média de ${r.mistura(l).join(", ")}?`, m, "Some tudo e divida pela quantidade.", [`Soma: ${5 * m}`, `${5 * m} ÷ 5 = ${m}`]); },
    (r) => { const l = Array.from({ length: r.de([5, 6, 7]) }, () => r.i(1, 30)), o = [...l].sort((a, b) => a - b), n = l.length, v = n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; return Q(`Qual é a mediana de ${l.join(", ")}?`, v, "Ponha em ordem antes de olhar o meio.", [`Em ordem: ${o.join(", ")}`, n % 2 ? `O do meio é ${v}` : `Média dos dois do meio: ${f(v)}`]); },
    (r) => { const a = r.i(4, 8), b = r.i(5, 9), alvo = 7, p = alvo * 3 - a - b; return Q(`Ana tirou ${a} e ${b}. Que nota precisa na terceira prova para ficar com média ${alvo}?`, p, "Comece pela soma que a média exige.", [`Soma necessária: 3 × ${alvo} = ${alvo * 3}`, `${alvo * 3} − ${a} − ${b} = ${p}`]); }],
  probabilidade: [
    (r) => { const a = r.i(2, 7), b = r.i(2, 7), c = r.i(1, 6), n = a + b + c; return Q(`Uma caixa tem ${a} bolas verdes, ${b} amarelas e ${c} brancas. Qual é a chance de tirar uma verde?`, a / n, "Favoráveis sobre possíveis. Pode responder como fração.", [`Total: ${n}`, mdc(a, n) > 1 ? `[${a}|${n}] = ${fr(a, n)}` : `Chance: [${a}|${n}]`]); },
    (r) => { const s = r.i(2, 12), k = s <= 7 ? s - 1 : 13 - s; return Q(`Lançando dois dados, qual é a chance de a soma dar ${s}?`, k / 36, "São 6 × 6 = 36 resultados. Conte os que somam isso.", [`${k === 1 ? "Há 1 caso" : `Há ${k} casos`} em 36`, mdc(k, 36) > 1 ? `[${k}|36] = ${fr(k, 36)}` : `Chance: [${k}|36]`]); },
    (r) => { const n = r.i(2, 5); return Q(`Qual é a chance de sair cara ${n} vezes seguidas?`, 1 / 2 ** n, "Um lançamento não muda o outro: multiplique.", [`${Array(n).fill("[1|2]").join(" × ")} = [1|${2 ** n}]`]); }],
  "equacao-do-2-grau": [
    (r) => { const a = r.i(-6, 7), b0 = r.i(-6, 9), b = b0 === a ? b0 + 2 : b0, S = a + b, P = a * b; return Q(`Qual é a maior raiz de x^2${t(-S, "x")}${t(P)} = 0?`, Math.max(a, b), "Procure dois números pela soma e pelo produto, ou use o discriminante.", [`Δ = ${par(-S)}^2 − 4 × ${par(P)} = ${S * S - 4 * P}`, `x = [${f(S)} ± ${Math.abs(a - b)}|2]`, `Raízes: ${f(Math.min(a, b))} e ${f(Math.max(a, b))}`]); },
    (r) => { const a = r.i(1, 3), b = r.i(-7, 7) || 3, c = r.i(-5, 6) || 2, d = b * b - 4 * a * c; return E(r, `Quantas raízes reais tem ${ini(a, "x^2")}${t(b, "x")}${t(c)} = 0?`, d > 0 ? "Duas" : d === 0 ? "Uma" : "Nenhuma", ["Duas", "Uma", "Nenhuma"], "O sinal do discriminante responde.", [`Δ = ${par(b)}^2 − 4 × ${a} × ${par(c)} = ${f(d)}`, d > 0 ? "Positivo: duas raízes" : d === 0 ? "Zero: uma raiz" : "Negativo: nenhuma raiz real"]); }],
  "funcao-afim": [
    (r) => { const a = r.i(-6, 8) || 2, b = r.i(-12, 12) || 1, x = r.i(-5, 9); return Q(`Se f(x) = ${ini(a, "x")}${t(b)}, quanto é f(${f(x)})?`, a * x + b, "Troque x pelo número.", [`${f(a)} × ${par(x)}${t(b)} = ${f(a * x + b)}`]); },
    (r) => { const a = r.i(-5, 6) || 2, x = r.i(-3, 3), d = r.i(2, 5), y = r.i(-6, 8); return Q(`Uma reta passa por (${f(x)}; ${f(y)}) e (${f(x + d)}; ${f(y + a * d)}). Qual é a inclinação?`, a, "Variação de y sobre variação de x.", [`[${f(a * d)}|${d}] = ${f(a)}`]); },
    (r) => { const g = r.i(4, 20), a = r.i(2, 6), c = a + r.i(1, 4), b = (c - a) * g + r.i(0, 20), d = b - (c - a) * g; return Q(`O plano A custa ${rs(b)} mais ${rs(a)} por GB. O plano B custa ${d ? `${rs(d)} mais ` : ""}${rs(c)} por GB. Com quantos GB os dois custam igual?`, g, "Iguale as duas funções.", [`${b} + ${a}x = ${d ? d + " + " : ""}${c}x`, `${b - d} = ${ini(c - a, "x")}`, `x = ${g}`], "GB"); }],
  "funcao-quadratica": [
    (r) => { const p = r.i(1, 7), m = r.i(2, 30), a = r.de([1, 1, 2]); return Q(`Qual é o valor máximo de f(x) = ${ini(-a, "x^2")}${t(2 * a * p, "x")}${t(m - a * p * p)}?`, m, "O máximo é o y do vértice.", [`x_v = [${f(-2 * a * p)}|${f(-2 * a)}] = ${p}`, `f(${p}) = ${m}`]); },
    (r) => { const a = r.de([1, 2, -1, -2]), v = r.i(-5, 7), c = r.i(-8, 9); return Q(`Qual é o x do vértice de f(x) = ${ini(a, "x^2")}${t(-2 * a * v, "x")}${t(c)}?`, v, "Menos b sobre dois a.", [`[${f(2 * a * v)}|${f(2 * a)}] = ${f(v)}`]); }],
  "exponencial-e-logaritmo": [
    (r) => { const [b, e] = r.de([[2, 3], [2, 5], [2, 6], [3, 2], [3, 4], [5, 2], [5, 3], [10, 3], [10, 5], [4, 3]]); return Q(`log_{${b}}(${f(b ** e)}) = ?`, e, `${b} elevado a quanto dá isso?`, [`${b}^${e} = ${f(b ** e)}`]); },
    (r) => { const b = r.de([2, 3, 5]), e = r.i(3, b === 2 ? 9 : 5), k = r.i(1, 2); return Q(`Se ${b}^{x − ${k}} = ${f(b ** (e - k))}, quanto vale x?`, e, "Escreva os dois lados com a mesma base.", [`${f(b ** (e - k))} = ${b}^${e - k}`, `x − ${k} = ${e - k}, então x = ${e}`]); },
    (r) => { const n = r.i(20, 90) * 10, h = r.i(3, 7); return Q(`Uma cultura começa com ${n} bactérias e dobra a cada hora. Quantas haverá em ${h} horas?`, n * 2 ** h, "Multiplique por 2 uma vez para cada hora.", [`${n} × 2^${h} = ${n} × ${2 ** h}`, `= ${f(n * 2 ** h)}`], "bactérias"); }],
  juros: [
    (r) => { const c = r.i(4, 40) * 100, i = r.i(1, 5), m = r.i(3, 12); return Q(`Quanto rendem ${rs(c)} a juros simples de ${i}% ao mês, em ${m} meses?`, (c * i * m) / 100, "Os juros são iguais todo mês.", [`Por mês: ${f(c)} × ${f(i / 100)} = ${f((c * i) / 100)}`, `Em ${m} meses: ${f((c * i * m) / 100)}`], "R$"); },
    (r) => { const c = r.i(1, 9) * 1000, i = r.de([10, 20, 5]), v = [c]; for (let k = 0; k < 2; k++) v.push(v[k] * (1 + i / 100)); return Q(`${rs(c)} aplicados a juros compostos de ${i}% ao ano viram quanto em 2 anos?`, v[2], "O segundo ano rende sobre o total do primeiro.", [`1 ano: ${f(red(v[1], 2))}`, `2 anos: ${f(red(v[2], 2))}`], "R$"); }],
  progressoes: [
    (r) => { const a = r.i(-5, 12), d = r.i(2, 9), n = r.i(8, 30); return Q(`Na sequência ${[0, 1, 2, 3].map((k) => f(a + k * d)).join(", ")}..., qual é o ${n}º termo?`, a + (n - 1) * d, "Até o termo n são n − 1 passos.", [`r = ${d}`, `${f(a)} + ${n - 1} × ${d} = ${f(a + (n - 1) * d)}`]); },
    (r) => { const n = r.i(10, 60); return Q(`Quanto é 1 + 2 + 3 + ... + ${n}?`, (n * (n + 1)) / 2, "Junte o primeiro com o último.", [`Cada par soma ${n + 1}`, `[${n} × ${n + 1}|2] = ${f((n * (n + 1)) / 2)}`]); },
    (r) => { const a = r.i(1, 6), q = r.de([2, 3]), n = r.i(5, q === 2 ? 9 : 6); return Q(`Na sequência ${[0, 1, 2, 3].map((k) => a * q ** k).join(", ")}..., qual é o ${n}º termo?`, a * q ** (n - 1), "Cada termo é o anterior vezes a mesma razão.", [`q = ${q}`, `${a} × ${q}^${n - 1} = ${f(a * q ** (n - 1))}`]); }],
  trigonometria: [
    (r) => { const [a, b, c] = r.de([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [7, 24, 25]]), q = r.de(["sen", "cos"]); return Q(`Num triângulo retângulo o cateto oposto a θ mede ${a}, o outro mede ${b} e a hipotenusa mede ${c}. Quanto é ${q} θ?`, q === "sen" ? a / c : b / c, q === "sen" ? "Seno: oposto sobre hipotenusa." : "Cosseno: o cateto ao lado sobre a hipotenusa.", [q === "sen" ? `[${a}|${c}] = ${f(a / c)}` : `[${b}|${c}] = ${f(b / c)}`]); },
    (r) => { const d = r.i(4, 40); return Q(`A ${d} m de uma torre, vê-se o topo sob um ângulo de 45°. Qual é a altura da torre, medida a partir da altura dos olhos?`, d, "Quanto vale a tangente de 45 graus?", [`tan 45° = 1`, `[h|${d}] = 1, então h = ${d}`], "m"); },
    (r) => { const h = r.i(3, 20) * 2; return Q(`Uma rampa de ${h} m forma 30° com o chão. Que altura ela alcança?`, h / 2, "Seno de 30 graus é meio.", [`${h} × [1|2] = ${h / 2}`], "m"); }],
  "analise-combinatoria": [
    (r) => { const a = r.i(3, 7), b = r.i(2, 6), c = r.i(2, 4); return Q(`Um cardápio tem ${a} pratos, ${b} bebidas e ${c} sobremesas. Quantas refeições diferentes com um de cada?`, a * b * c, "Multiplique as escolhas.", [`${a} × ${b} × ${c} = ${a * b * c}`]); },
    (r) => { const n = r.i(5, 9); return Q(`Quantas comissões de 3 pessoas saem de um grupo de ${n}?`, (n * (n - 1) * (n - 2)) / 6, "A ordem não importa. Divida pelas trocas.", [`Em ordem: ${n} × ${n - 1} × ${n - 2} = ${n * (n - 1) * (n - 2)}`, `Dividido por 3! = 6: ${(n * (n - 1) * (n - 2)) / 6}`]); },
    (r) => { const n = r.i(4, 7), v = [1, 2, 3, 4, 5, 6, 7].slice(0, n).reduce((a, b) => a * b); return Q(`De quantas maneiras ${n} pessoas podem formar uma fila?`, v, "Fatorial.", [`${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = ${f(v)}`]); }],
  "geometria-analitica": [
    (r) => { const [a, b, c] = r.de([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]), x = r.i(-5, 5), y = r.i(-5, 5); return Q(`Qual é a distância entre (${f(x)}; ${f(y)}) e (${f(x + a)}; ${f(y + b)})?`, c, "As diferenças são os catetos.", [`Diferenças: ${a} e ${b}`, `√{${a * a} + ${b * b}} = ${c}`]); },
    (r) => { const x = r.i(-6, 6), y = r.i(-6, 6), a = r.i(1, 7), b = r.i(1, 7); return Q(`Qual é o x do ponto médio entre (${f(x)}; ${f(y)}) e (${f(x + 2 * a)}; ${f(y + 2 * b)})?`, x + a, "Faça a média dos dois x.", [`[${f(x)} + ${par(x + 2 * a)}|2] = ${f(x + a)}`]); }],
  volumes: [
    (r) => { const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 9); return Q(`Qual é o volume de uma caixa de ${a} m por ${b} m por ${c} m?`, a * b * c, "Área da base vezes altura.", [`${a} × ${b} × ${c} = ${a * b * c}`], "m³"); },
    (r) => { const a = r.i(2, 6), h = r.i(3, 12); return Q(`Um cilindro tem raio ${a} cm e altura ${h} cm. Qual é o volume? Use π = 3,14.`, 3.14 * a * a * h, "A base é um círculo.", [`Base: 3,14 × ${a * a} = ${f(red(3.14 * a * a))}`, `Vezes ${h}: ${f(red(3.14 * a * a * h))}`], "cm³"); },
    (r) => { const v = r.i(5, 60) / 10; return Q(`Quantos litros cabem num reservatório de ${f(v)} m³?`, v * 1000, "Um metro cúbico são mil litros.", [`${f(v)} × 1.000 = ${f(red(v * 1000))}`], "L"); }],
  limites: [
    (r) => { const a = r.i(1, 9); return Q(`lim_{x → ${a}} [x^2 − ${a * a}|x − ${a}] = ?`, 2 * a, "Dá zero sobre zero. Fatore a diferença de quadrados.", [`x^2 − ${a * a} = (x − ${a})(x + ${a})`, `Sobra x + ${a}, que vai para ${2 * a}`]); },
    (r) => { const b = r.i(1, 5), k = r.i(2, 7), c = r.i(1, 9), d = r.i(1, 9); return Q(`lim_{x → ∞} [${ini(b * k, "x^2")} + ${c}x|${ini(b, "x^2")} + ${d}] = ?`, k, "Só os termos de maior grau contam.", [`[${b * k}|${b}] = ${k}`]); },
    (r) => { const a = r.i(-4, 5), b = r.i(2, 6), c = r.i(1, 9); return Q(`lim_{x → ${f(a)}} (x^2 + ${b}x + ${c}) = ?`, a * a + b * a + c, "É contínua: basta substituir.", [`${par(a)}^2 + ${b} × ${par(a)} + ${c} = ${f(a * a + b * a + c)}`]); }],
  derivadas: [
    (r) => { const a = r.i(2, 6), b = r.i(-9, 9) || 4, c = r.i(1, 9), x = r.i(-3, 5); return Q(`Se f(x) = ${a}x^2${t(b, "x")} + ${c}, quanto é f'(${f(x)})?`, 2 * a * x + b, "Derive primeiro, depois troque o x.", [`f'(x) = ${2 * a}x${t(b)}`, `f'(${f(x)}) = ${f(2 * a * x + b)}`]); },
    (r) => { const a = r.i(1, 4), n = r.i(3, 5), x = r.i(1, 3); return Q(`Se f(x) = ${ini(a, `x^${n}`)}, quanto é f'(${x})?`, a * n * x ** (n - 1), "O expoente desce multiplicando.", [`f'(x) = ${a * n}x^${n - 1}`, `f'(${x}) = ${f(a * n * x ** (n - 1))}`]); },
    (r) => { const p = r.i(1, 9), c = r.i(1, 9); return Q(`Em que x a função f(x) = x^2 − ${2 * p}x + ${c} tem seu mínimo?`, p, "Onde a derivada vale zero.", [`2x − ${2 * p} = 0`, `x = ${p}`]); }],
  integrais: [
    (r) => { const b = r.i(1, 5), a = r.de([3, 6, 9]); return Q(`∫ de 0 a ${b} de ${a}x^2 dx = ?`, (a / 3) * b ** 3, "Aumente o expoente em um e divida por ele.", [`Primitiva: ${ini(a / 3, "x^3")}`, `Em ${b}: ${f((a / 3) * b ** 3)}. Em 0: 0`]); },
    (r) => { const a = r.i(0, 3), b = a + r.i(1, 4), k = r.i(1, 4) * 2, c = r.i(1, 6), F = (x: number) => (k / 2) * x * x + c * x; return Q(`∫ de ${a} a ${b} de (${k}x + ${c}) dx = ?`, F(b) - F(a), "Fim menos começo.", [`Primitiva: ${ini(k / 2, "x^2")} + ${ini(c, "x")}`, `${F(b)} − ${F(a)} = ${F(b) - F(a)}`]); }],
  matrizes: [
    (r) => { const [a, b, c, d] = [r.i(-5, 7), r.i(-5, 7), r.i(-5, 7), r.i(-5, 7)]; return Q(`Qual é o determinante da matriz com linhas (${f(a)}; ${f(b)}) e (${f(c)}; ${f(d)})?`, a * d - b * c, "Multiplique em cruz e subtraia.", [`${par(a)} × ${par(d)} − ${par(b)} × ${par(c)}`, `= ${f(a * d)} − ${par(b * c)} = ${f(a * d - b * c)}`]); },
    (r) => { const [a, b, x, y] = [r.i(1, 7), r.i(-4, 7), r.i(1, 7), r.i(-4, 7)]; return Q(`Quanto dá a linha (${a}; ${f(b)}) vezes a coluna (${x}; ${f(y)})?`, a * x + b * y, "Multiplique par a par e some.", [`${a} × ${x} + ${par(b)} × ${par(y)} = ${f(a * x + b * y)}`]); }],
};
export const FORMAS = Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.length]));
export function questao(aula: string, semente: number): Questao {
  const g = G[aula]; if (!g || !Number.isInteger(semente) || semente < 1 || semente > 2_000_000_000) throw new Error("questão inválida");
  const r = sorteio(semente); return g[r.i(0, g.length - 1)](r);
}
export const novaSemente = () => 1 + Math.floor(Math.random() * 1_999_999_999);
/** Lê "3,5", "1.250", "5/6", "−4", "R$ 12". Devolve null quando não é número. */
export function leNumero(s: string): number | null {
  let v = s.trim().replace(/[−–—]/g, "-").replace(/^r\$\s*/i, "").replace(/[\s°%]/g, "").replace(/(?:cm|km|m|kg|g|l|ml|h|min)[²³]?$/i, "");
  const p = v.split("/"); if (p.length === 2) { const a = leNumero(p[0]), b = leNumero(p[1]); return a === null || !b ? null : a / b; }
  if (p.length > 2) return null;
  v = v.includes(",") ? v.replace(/\./g, "").replace(",", ".") : /^-?\d{1,3}(\.\d{3})+$/.test(v) ? v.replace(/\./g, "") : v;
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(v) ? Number(v) : null;
}
export function confere(q: Questao, dada: string): boolean {
  if (q.opcoes) return dada === String(q.certa);
  const v = leNumero(dada); if (v === null) return false;
  return Math.abs(v - q.resposta) <= (Number.isInteger(q.resposta) ? 1e-6 : Math.min(0.0051, Math.abs(q.resposta) * 0.02));
}
/** Resposta para mostrar: fração quando a conta deu dízima. */
export function mostra(q: Questao): string {
  if (q.opcoes) return q.opcoes[q.certa!];
  if (Number.isInteger(q.resposta * 100)) return f(q.resposta);
  for (let d = 2; d <= 60; d++) if (Math.abs(q.resposta * d - Math.round(q.resposta * d)) < 1e-4) return fr(Math.round(q.resposta * d), d);
  return f(q.resposta, 2);
}
export const TEMAS = AULAS.filter((a) => G[a.id]);
