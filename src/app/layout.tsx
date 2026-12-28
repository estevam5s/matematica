import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { NOME, SITE } from "@/lib/site";
import "./mat.css";
export const metadata: Metadata = { metadataBase: new URL(SITE), title: { default: `${NOME}: matemática passo a passo, do 1º ano ao cálculo`, template: `%s | ${NOME}` }, description: "Aulas curtas de matemática em português, com figuras que você mexe, exercícios sem fim com resolução e painel de progresso. Gratuito.", applicationName: NOME, authors: [{ name: "Vagner Cordeiro" }, { name: "Estevam Souza" }], openGraph: { siteName: NOME, locale: "pt_BR", type: "website" }, twitter: { card: "summary_large_image" } };
export const viewport: Viewport = { themeColor: "#29594B", width: "device-width", initialScale: 1 };
export default function Raiz({ children }: { children: ReactNode }) { return <html lang="pt-BR" suppressHydrationWarning><body>{children}<script async src="https://sistemas.estevamsouza.com.br/m.js" data-s={new URL(SITE).host} /></body></html>; }
