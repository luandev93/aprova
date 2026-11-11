# APROVA Web

Frontend Next.js (App Router) do APROVA: área do aluno + seção `/admin` no
mesmo app, ambos consumindo a API Go (`../api`). PWA instalável.

## Stack

Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, Firebase
Auth (client SDK) para login.

## Estrutura

```
src/app/            rotas (App Router)
src/app/admin/       seção administrativa (gate de sessão; autorização real
                     é responsabilidade da API Go)
src/app/login/       login com e-mail/senha via Firebase
src/app/manifest.ts  manifest PWA (rota /manifest.webmanifest)
src/app/admin/courses/         CRUD de cursos → disciplinas → questões
src/app/admin/plans/           CRUD de planos
src/components/      AuthProvider (contexto do usuário Firebase)
src/components/question-form.tsx  formulário de questão + alternativas (create/edit)
src/lib/firebase.ts  inicialização do Firebase client SDK
src/lib/api.ts       fetch autenticado contra a API Go
src/lib/admin-api.ts  cliente tipado para /api/admin/* (cursos, disciplinas,
                     questões, planos)
```

Sem um projeto Firebase configurado (`.env.local` com placeholders), o
login não funciona — mas o app não quebra: `AuthProvider` trata falha de
inicialização do Firebase como "deslogado" e as páginas renderizam
normalmente (testado com Playwright headless nesta sessão).

## Rodando localmente

```sh
cp .env.example .env.local   # editar com config real do Firebase
npm install
npm run dev
```

Requer a API Go rodando (`../api`) para as rotas autenticadas funcionarem.

Para homologação com identidade sintética, configure `NEXT_PUBLIC_ADMIN_EMAIL`
no build e o mesmo valor em `APROVA_ADMIN_EMAIL` na API. Use um projeto Firebase
de teste separado. O valor vazio preserva o administrador padrão atual. Essa
configuração pública controla navegação e proteção visual da conta; a API
verifica o token Firebase e autoriza cada requisição independentemente.

## Build / Docker

```sh
npm run build   # output "standalone" (next.config.ts), pronto para Cloud Run
docker build -t aprova-web .
```

## Pendências conhecidas

- Ícones reais do PWA (192x192 / 512x512) — hoje o manifest usa um SVG
  placeholder, ver `src/app/manifest.ts`.
- Fluxo de login social (Google) não implementado ainda, só e-mail/senha.
