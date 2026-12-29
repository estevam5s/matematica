<p align="center"><img src="docs/marca/logo.svg" width="88" alt="MathLearn"></p>
<h1 align="center">MathLearn</h1>
<p align="center">Matemática passo a passo, em português, do 1º ano ao cálculo.<br><a href="https://matematica.ltdestacio.com.br">matematica.ltdestacio.com.br</a></p>

## Sumário

[O que tem](#o-que-tem) · [Como as questões funcionam](#como-as-questões-funcionam) · [Rodar](#rodar) · [Banco](#banco) · [Testes](#testes) · [Perguntas](#perguntas) · [Autores](#autores)

## O que tem

| | |
|---|---|
| Aulas | 33, em quatro níveis, com fórmula, quatro passos, erro comum e uso |
| Exercícios | 88 tipos, com números sorteados, dica e resolução |
| Figuras | 20, interativas, em SVG |
| Ferramentas | calculadora, gráfico, 2º grau, frações, porcentagem, juros e medidas |
| Painel | visão geral, aulas, prática, revisão, simulado, progresso, conquistas, histórico, anotações, turmas e conta |
| Administração | resumo, pessoas, desempenho por aula, mensagens, avisos e registro |

O site funciona sem conta. A conta serve para guardar o progresso.

## Como as questões funcionam

Cada questão é definida por uma aula e uma semente (`src/lib/questoes.ts`). A mesma semente monta sempre o mesmo enunciado. Por isso o servidor não confia no navegador: ele refaz a questão pela semente e corrige. A revisão usa a mesma ideia para devolver a questão exata que foi errada.

## Rodar

```bash
npm install
cp .env.example .env.local   # sem isso, o site abre e as contas não funcionam
npm run dev
```

Next.js 15, React 19 e CSS puro. Sem Tailwind e sem biblioteca de gráfico.

## Banco

`banco/matematica.sql` cria as tabelas `mt_*`, as funções e o papel `matematica_app`. Pode ser rodado de novo sem perder dados. Para tornar alguém administrador:

```sql
update mt_usuarios set admin = true where email = '...';
```

## Testes

```bash
npm test                                     # contas, sorteio, leitura de números e calculadora
node --experimental-strip-types testes/fluxo.mjs http://localhost:3000   # ponta a ponta, com navegador
```

O segundo cria e apaga contas: use um banco local.

## Perguntas

**Onde mudo um texto legal?** Em `src/lib/legal.ts`. Mudou o que é guardado, suba também `TERMOS` em `src/lib/tipos.ts`, porque o aceite é gravado com a versão.

**Como crio uma aula?** Acrescente em `src/lib/aulas.ts` e crie pelo menos uma forma de questão em `src/lib/questoes.ts`. O teste recusa aula sem exercício.

**A senha pode ser recuperada por e-mail?** Não. Cada conta recebe um código de recuperação no cadastro.

## Autores

Vagner Cordeiro e Estevam Souza, no Laboratório de Transformação Digital (LTD) da Estácio Florianópolis. Ver [AUTORES.md](AUTORES.md).
