# Harpa Digital

Hinário digital da Harpa Cristã - Hinário oficial das Assembleias de Deus no Brasil.

## Demonstração Online

A aplicação está disponível publicamente em:
[https://chicomcastro.github.io/Harpa-Digital/](https://chicomcastro.github.io/Harpa-Digital/)

## Tecnologias

- **Next.js 15** com App Router e Static Site Generation (SSG)
- **TypeScript**
- **Tailwind CSS**
- **Drizzle ORM** com PostgreSQL
- **Framer Motion** (animações)

## Estrutura do Projeto

```
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── hino/[number]/     # Páginas de detalhe dos hinos (SSG)
│   ├── hinos/            # Lista de hinos
│   ├── layout.tsx         # Layout raiz
│   └── page.tsx           # Página inicial
├── components/            # Componentes React
├── lib/                   # Utilitários e acesso ao banco
├── scripts/               # Scripts utilitários (seeding, etc)
├── shared/                # Schema e tipos compartilhados
└── docker/                # Configurações Docker
```

## Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/harpa_digital
```

### Instalação

```bash
npm install
```

### Configuração do Banco de Dados

```bash
# Criar as tabelas no banco
npm run db:push
```

### Desenvolvimento

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

### Build de Produção

```bash
# Gerar build estático
npm run build

# Iniciar servidor de produção
npm start
```

## Static Site Generation (SSG)

O projeto usa Next.js com SSG para pré-renderizar todas as páginas de hinos no build time:

- **Página inicial**: Renderizada estaticamente
- **Lista de hinos**: Client-side com busca dinâmica
- **Detalhes do hino**: Pré-renderizados estaticamente para todos os 640 hinos usando `generateStaticParams`

### Como funciona o SSG

1. Durante o build, `generateStaticParams` é executado para obter todos os números de hinos
2. Cada página de hino é pré-renderizada com os dados do banco
3. As páginas são servidas como HTML estático, melhorando performance e SEO

## Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Gera build de produção
- `npm start` - Inicia servidor de produção
- `npm run lint` - Executa linter
- `npm run check` - Verifica tipos TypeScript
- `npm run db:push` - Sincroniza schema do banco
- `npm run db:seed` - Popula o banco com os hinos do JSON

## Migração do Vite para Next.js

Este projeto foi migrado de Vite + Express para Next.js com SSG. As principais mudanças:

- ✅ Estrutura App Router do Next.js
- ✅ SSG para páginas de hinos individuais
- ✅ API Routes para busca dinâmica
- ✅ Componentes migrados para Next.js
- ✅ Remoção de dependências do Vite e wouter

## Licença

MIT

