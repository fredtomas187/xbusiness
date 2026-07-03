# X Business Mobile — Instalação

## Pré-requisitos
- Node.js 20+
- Expo CLI: `npm install -g expo-cli`
- App **Expo Go** no telemóvel (iOS ou Android)

## Passos

```bash
cd mobile

# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com os valores reais:
#   EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000
#   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
#   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# 3. Arrancar
npx expo start
```

Depois, escaneia o QR code com o Expo Go.

## Estrutura de rotas (Expo Router 4)

```
src/app/
├── _layout.tsx                  ← Root layout (QueryClient + AuthGuard)
├── auth/
│   ├── _layout.tsx              ← Stack de autenticação
│   ├── login.tsx                → /auth/login
│   ├── register.tsx             → /auth/register
│   ├── aceitar-convite.tsx      → /auth/aceitar-convite
│   └── esqueci-senha.tsx        → /auth/esqueci-senha
└── tabs/
    ├── _layout.tsx              ← Tab bar (5 tabs visíveis)
    ├── index.tsx                → /tabs (Dashboard)
    ├── financeiro.tsx           → /tabs/financeiro
    ├── ia.tsx                   → /tabs/ia
    ├── perfil.tsx               → /tabs/perfil
    ├── rh.tsx                   → /tabs/rh
    ├── wallet.tsx               → /tabs/wallet
    ├── marketplace.tsx          → /tabs/marketplace
    ├── contabilidade.tsx        → /tabs/contabilidade
    ├── vendas/
    │   ├── _layout.tsx          ← Stack de vendas
    │   ├── index.tsx            → /tabs/vendas
    │   └── nova.tsx             → /tabs/vendas/nova
    └── utilizadores/
        ├── _layout.tsx          ← Stack de utilizadores
        ├── index.tsx            → /tabs/utilizadores
        ├── convidar.tsx         → /tabs/utilizadores/convidar
        └── [id].tsx             → /tabs/utilizadores/:id
```

## Notas importantes

- O backend tem de estar a correr antes de abrir a app
- Em desenvolvimento, usar o IP da máquina (não `localhost`) no `EXPO_PUBLIC_API_URL`
- Para encontrar o IP: `ipconfig` (Windows) ou `ifconfig` (Mac/Linux)
