# Guetro Leads Dashboard

Interface administrativa para visualizar e gerenciar leads qualificados pelo bot WhatsApp da Guetro Seguros.

## Arquitetura

```
[ Browser ] → [ Next.js (App Router) ] → [ guetro-api (Hono.js) ] → [ PostgreSQL ]
```

- **Frontend**: Next.js (App Router), Tailwind CSS v4, Lucide Icons
- **Backend (BFF)**: guetro-api — API REST em Hono.js, autenticada via `x-api-key`
- **Banco**: PostgreSQL 15, schema `guetro` — leads, mensagens, corretores, bot_config, app_settings

Não há dependência de N8N, Redis ou Vercel. Roda em Docker via Traefik.

## Funcionalidades

- **Lista de leads**: busca por nome/telefone, filtro por status (Novo / Qualificado / Frio)
- **Chat**: histórico completo de conversa estilo WhatsApp, export PDF
- **Exclusão de lead**: botão de lixeira + confirmação por PIN
- **Config — Prompt do Bot**: textarea com o system prompt + campos `wait_short`, `wait_long`, `min_palavras`
- **Config — Configurações**: editor de key-value de `guetro.app_settings` (dinâmico — todas as chaves do banco aparecem automaticamente)
- **Config — Corretores**: CRUD completo (nome, email, whatsapp, vendedor_id, foto_url, ativo/inativo)

## Variáveis de ambiente

```env
GUETRO_API_URL=https://guetro-api.conversia.dev
GUETRO_API_KEY=<secret>
AUTH_USER=admin
AUTH_PASS=<senha>
DELETE_PASSWORD=<pin>
```

## Rodando localmente

```bash
npm install
cp .env.example .env.local
# edite .env.local com as variáveis acima
npm run dev
```

## Deploy

O dashboard roda na **Vercel**. A guetro-api roda em Docker na Hostinger (srv1192694). O domínio `conversia.dev` é gerenciado pela Cloudflare.

```
Dashboard: https://guetro-dash.conversia.dev  (Vercel)
API:       https://guetro-api.conversia.dev   (Hostinger — Docker + Traefik)
```

## Estrutura

```
app/
  page.tsx                  ← lista de leads + chat
  login/page.tsx            ← autenticação
  config/page.tsx           ← prompt, settings, corretores
  api/
    auth/login/route.ts
    leads/route.ts
    leads/[id]/route.ts
    leads/[id]/messages/route.ts
    corretores/route.ts
    corretores/[id]/route.ts
    corretores/[id]/status/route.ts
    config/prompt/route.ts
    config/settings/route.ts
    config/settings/[key]/route.ts
components/
  Sidebar.tsx               ← lista + filtros
  ChatWindow.tsx            ← detalhe + mensagens
  ui/pin-modal.tsx
lib/
  guetro-api.ts             ← fetch helper (x-api-key)
  types.ts
  utils.ts
```
