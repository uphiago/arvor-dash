# Guetro Leads Dashboard

Uma interface administrativa para visualizar e gerenciar conversas de leads do WhatsApp processadas pelo n8n e armazenadas no Redis.

![Dashboard Preview](https://github.com/uphiago/guetro-dashboard/raw/main/public/preview.png)

## 🏗 Arquitetura

O projeto foi desenhado para rodar em ambientes Serverless (Vercel) sem acesso direto à VPC/Firewall onde o Redis reside.

```mermaid
graph LR
    User[Dashboard Visitante] -->|HTTPS| Vercel[Next.js App (Vercel)]
    Vercel -->|Fetch API| N8N[n8n Webhook]
    N8N -->|Internal| Redis[Redis (AWS/Private)]
```

- **Frontend**: Next.js 14+ (App Router), Tailwind CSS v4, Lucide Icons.
- **Backend (Proxy)**: O Next.js não conecta no Redis. Ele chama um Webhook do n8n que atua como API Gateway.
- **Dados**: Redis (Listas de mensagens e Chaves `guetro:*`).

## 🚀 Como Rodar

### 1. Configuração do n8n
Este dashboard depende de um workflow do n8n para ler o Redis.
1. Importe o arquivo `../n8n-dashboard-api.json` no seu n8n.
2. Ative o workflow (**Activate**).
3. Copie a URL do Webhook de Produção (ex: `https://n8n.gatilhando.com.br/webhook/dashboard-api`).

### 2. Rodando Localmente
```bash
# Instalar dependências
npm install

# Configurar variáveis
cp .env.local.example .env.local
# Edite .env.local e adicione:
# N8N_API_URL=https://n8n.gatilhando.com.br/webhook/dashboard-api

# Rodar servidor
npm run dev
```

### 3. Deploy na Vercel
1. Importe este repositório na Vercel.
2. Adicione a variável de ambiente:
   - `N8N_API_URL`: A URL do seu webhook n8n.
   - `AUTH_USER`: Seu usuário de login (ex: Guetroseguros).
   - `AUTH_PASS`: Sua senha segura (ex: Guetro2026!).
3. Deploy!

## 🛠 Funcionalidades
- [x] **Lista de Conversas**: Busca automática de chaves `guetro:*` via n8n.
- [x] **Histórico de Chat**: Visualização estilo WhatsApp.
- [x] **Exportar PDF**: Baixar histórico completo para report.
- [x] **Apagar**: Remove a conversa do Redis e o índice.

## 📁 Estrutura
- `/app`: Páginas e APIs do Next.js.
- `/components`: Sidebar, ChatWindow, etc.
- `/lib`: Utilitários.
