export const SITE = (process.env.NEXT_PUBLIC_SITE ?? "https://matematica-xi-ten.vercel.app").replace(/\/$/, "");
export const NOME = "MathLearn";
export const MENU: [string, string][] = [["/aulas", "Aulas"], ["/exercicios", "Exercícios"], ["/ferramentas", "Ferramentas"], ["/aplicacoes", "Aplicações"], ["/historia", "História"]];
export const meta = (titulo: string, description: string, caminho: string) => ({ title: titulo, description, alternates: { canonical: caminho }, openGraph: { title: `${titulo} | ${NOME}`, description, url: caminho, siteName: NOME, locale: "pt_BR", type: "website" as const } });
