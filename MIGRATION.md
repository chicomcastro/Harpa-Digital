# Migração para Next.js com SSG

Este documento descreve as mudanças realizadas na migração do projeto de Vite + Express para Next.js com Static Site Generation (SSG).

## Mudanças Principais

### 1. Estrutura de Diretórios

**Antes (Vite):**
```
client/src/
  ├── components/
  ├── pages/
  ├── hooks/
  └── lib/
server/
  ├── index.ts
  └── routes.ts
```

**Depois (Next.js):**
```
app/
  ├── api/              # API Routes
  ├── hino/[number]/    # Páginas dinâmicas com SSG
  ├── hinos/            # Lista de hinos
  ├── layout.tsx
  └── page.tsx
components/             # Componentes compartilhados
lib/                    # Utilitários e acesso ao banco
hooks/                  # Hooks React
```

### 2. Roteamento

- **Antes:** Wouter (`<Route>`, `useLocation`, `useParams`)
- **Depois:** Next.js App Router (`next/link`, `useRouter`, `useParams`)

### 3. Geração Estática (SSG)

#### Páginas de Hinos Individuais
- Usa `generateStaticParams()` para pré-renderizar todas as 640 páginas no build
- Cada página é gerada estaticamente com os dados do banco
- Melhora significativamente performance e SEO

#### API Routes
- `/api/hymns` - Lista de hinos com busca e paginação
- `/api/hymns/[number]` - Detalhes de um hino específico

### 4. Componentes

Todos os componentes foram migrados para usar:
- `next/link` em vez de `wouter` Link
- `usePathname()` em vez de `useLocation()`
- Diretiva `"use client"` para componentes interativos

### 5. Configuração

#### package.json
- Removido: `vite`, `@vitejs/plugin-react`, `wouter`
- Adicionado: `next`, `react`, `react-dom`
- Scripts atualizados para Next.js

#### next.config.js
- Configurado para SSG
- Suporte a trailing slashes

#### tsconfig.json
- Configurado para Next.js
- Paths aliases atualizados

### 6. Acesso ao Banco de Dados

- Criado `lib/db.ts` com singleton pattern para conexões
- Criado `lib/storage.ts` com interface para acesso aos dados
- Compatível com SSG (Server Components)

## Como Funciona o SSG

1. **Build Time:**
   - `generateStaticParams()` busca todos os números de hinos do banco
   - Next.js pré-renderiza cada página `/hino/[number]` com os dados
   - Todas as 640 páginas são geradas como HTML estático

2. **Runtime:**
   - Páginas estáticas são servidas instantaneamente
   - API routes fornecem dados dinâmicos quando necessário
   - Busca e filtros funcionam via API routes

## Próximos Passos

1. **Testar o build:**
   ```bash
   npm run build
   ```

2. **Verificar se todas as páginas foram geradas:**
   - O build deve gerar ~640 páginas estáticas

3. **Remover código legado (opcional):**
   - Pasta `client/` (se não for mais necessária)
   - Pasta `server/` (se não for mais necessária)
   - Arquivos de configuração do Vite

## Notas Importantes

- O banco de dados deve estar acessível durante o build para SSG funcionar
- Se o banco não estiver disponível no build, `generateStaticParams` retorna array vazio
- API routes ainda funcionam para busca dinâmica e desenvolvimento

