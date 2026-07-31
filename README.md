# Licenciamento Ambiental — Frontend

Sistema de licenciamento ambiental desenvolvido em React + TypeScript + Vite.

---

## Stack

| Tecnologia | Uso |
|---|---|
| React 19 + TypeScript | Framework principal |
| Vite 8 | Build tool |
| Tailwind CSS v4 | Estilização (via `@tailwindcss/vite`, sem `tailwind.config.js`) |
| React Router DOM v7 | Roteamento com lazy loading |
| Zustand | Estado global (auth) |
| Lucide React | Ícones |
| React Toastify | Notificações |
| Framer Motion | Animações |

---

## Estrutura de pastas

```
src/
├── assets/          # SVGs, imagens
├── components/      # Componentes reutilizáveis (Header, Sidebar, ProtectedRoute)
├── constants/       # Constantes globais (ROUTES)
├── context/         # Context API (ConfirmModal, Loading)
├── hooks/           # Hooks customizados reutilizáveis
├── interfaces/      # Interfaces e DTOs TypeScript por domínio
├── layouts/         # Layouts de página (MainLayout)
├── pages/           # Páginas por rota (pasta/index.tsx)
├── services/        # Chamadas HTTP (api.ts + service por entidade)
├── stores/          # Zustand stores (auth.store.ts)
├── utils/           # Funções utilitárias (format.ts, validators.ts)
├── App.tsx          # Ponto central de providers globais
├── main.tsx         # Entry point
└── router.tsx       # Definição de rotas
```

---

## Roteamento

As rotas são definidas em `src/router.tsx` usando `createBrowserRouter` com **lazy loading** por rota.
Os paths são centralizados em `src/constants/routes.ts` — nunca usar strings hardcoded.

```ts
// ✅ correto
navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.LIST)

// ❌ evitar
navigate('/administracao/atividades')
```

Rotas protegidas são envolvidas pelo `ProtectedRoute` — verificação de autenticação via `useAuthStore`.
> A verificação está comentada enquanto o backend de autenticação não está pronto. Ver `src/components/ProtectedRoute/index.tsx`.

---

## Autenticação

O sistema não possui tela de login própria. O token é recebido de um sistema externo e armazenado via `useAuthStore` (Zustand + `localStorage`).

```ts
const { login, logout, isAuthenticated } = useAuthStore()
login(token, usuario)
```

---

## Ambientes

| Comando | Ambiente | Arquivo |
|---|---|---|
| `npm run dev` | Local | `.env.local` |
| `npm run build:dev` | Desenvolvimento | `.env.development` |
| `npm run build:hom` | Homologação | `.env.homolog` |
| `npm run build` | Produção | `.env.production` |

---

## Path aliases

Imports usam aliases por pasta — nunca usar caminhos relativos (`../../`):

```ts
import { ROUTES } from '@constants/routes'
import { api } from '@services/api'
import { useAuthStore } from '@stores/auth.store'
import { formatDate } from '@utils/format'
```

| Alias | Pasta |
|---|---|
| `@assets` | `src/assets` |
| `@components` | `src/components` |
| `@constants` | `src/constants` |
| `@context` | `src/context` |
| `@hooks` | `src/hooks` |
| `@interfaces` | `src/interfaces` |
| `@layouts` | `src/layouts` |
| `@pages` | `src/pages` |
| `@services` | `src/services` |
| `@stores` | `src/stores` |
| `@utils` | `src/utils` |

---

## Deploy de Produção (FTP)

Publicação com um único comando, que builda (`build:prod`) e envia o `dist/` para o servidor via FTP.

**Setup único (por máquina/desenvolvedor):**
```bash
copy .env.ftp.example .env.ftp
```
Preencha `.env.ftp` com as credenciais reais (`FTP_HOST`, `FTP_USER`, `FTP_PASSWORD`, `FTP_REMOTE_DIR`, etc). Esse arquivo é ignorado pelo git — nunca deve ser versionado.

**Uso do dia a dia:**
```bash
npm run deploy:prod
```

Por padrão o deploy **não remove** arquivos antigos no servidor. Para sincronização espelhada (remover no servidor o que não existe mais no build local), defina `FTP_DELETE_REMOTE=true` no `.env.ftp`.

---

## Instalação

```bash
npm install   # instala dependências
npm run dev   # inicia servidor local
```

> O `.npmrc` está configurado com `save-exact=true` — novos pacotes são instalados com versão exata (sem `^`).
