import type { NextConfig } from "next";
const M = "https://sistemas.estevamsouza.com.br", dev = process.env.NODE_ENV === "development";
const csp = ["default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} ${M}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https://sistemas.estevamsouza.com.br", "font-src 'self'", `connect-src 'self' ${M}${dev ? " ws:" : ""}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
export default {
  poweredByHeader: false,
  async headers() { return [{ source: "/:p*", headers: [{ key: "Content-Security-Policy", value: csp }, { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }, { key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "DENY" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }] }, { source: "/(fonts|img)/:p*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }]; },
  async redirects() { return [["/lessons", "/aulas"], ["/lessons/:p*", "/aulas"], ["/exercises", "/exercicios"], ["/exercises/:p*", "/exercicios"], ["/achievements", "/painel/conquistas"], ["/about", "/sobre"], ["/demo", "/exercicios"], ["/login", "/entrar"], ["/register", "/cadastro"], ["/dashboard", "/painel"]].map(([source, destination]) => ({ source, destination, permanent: true })); },
} satisfies NextConfig;
