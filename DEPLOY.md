# Deploy para GitHub Pages

Este projeto está configurado para fazer deploy automático no GitHub Pages usando GitHub Actions.

## Como Funciona

1. **Trigger**: O workflow é executado automaticamente quando há push na branch `main` ou manualmente via `workflow_dispatch`

2. **Build Process**:
   - Instala dependências
   - Sobe PostgreSQL em container
   - Cria schema do banco
   - Faz seeding dos 640 hinos
   - Gera arquivo JSON estático com todos os hinos
   - Substitui página de lista para usar dados estáticos
   - Faz build estático do Next.js
   - Gera arquivos em `./out`

3. **Deploy**: 
   - Faz upload dos arquivos estáticos
   - Publica na branch `gh-pages` (gerenciada pelo GitHub)
   - Site fica disponível em `https://[seu-usuario].github.io/Harpa-Digital`

## Configuração Necessária

### 1. Habilitar GitHub Pages

No repositório GitHub:
1. Vá em **Settings** → **Pages**
2. Em **Source**, selecione **GitHub Actions**

### 2. Base Path

O workflow detecta automaticamente o nome do repositório usando `${{ steps.repo.outputs.name }}` e configura o `basePath` corretamente. Não é necessário ajustar manualmente.

### 3. Variáveis de Ambiente (se necessário)

Se precisar de variáveis de ambiente no build, adicione em:
- **Settings** → **Secrets and variables** → **Actions**

## Estrutura de Arquivos Gerados

Após o build, os arquivos estáticos são gerados em:
- `out/` - Contém todos os arquivos HTML, CSS, JS e assets
- `out/hymns-data.json` - JSON com todos os hinos (usado pela busca client-side)

## Páginas Geradas Estaticamente

- ✅ `/` - Página inicial
- ✅ `/hino/[1-640]/` - Todas as 640 páginas de hinos individuais (SSG)
- ✅ `/hinos/` - Lista de hinos (busca client-side com dados estáticos)

## Troubleshooting

### Build falha
- Verifique se o PostgreSQL está inicializando corretamente
- Verifique os logs do workflow em **Actions**

### Páginas não carregam
- Verifique se o `basePath` está correto
- Verifique se o GitHub Pages está habilitado

### Dados não aparecem
- Verifique se o seeding foi executado com sucesso
- Verifique se o arquivo `hymns-data.json` foi gerado

## Deploy Manual

Para fazer deploy manual:

```bash
# 1. Gerar dados estáticos localmente
npm run generate:static-data

# 2. Substituir página de lista
cp app/hinos/page-static.tsx app/hinos/page.tsx

# 3. Usar config estática
cp next.config.static.js next.config.js

# 4. Build
NEXT_PUBLIC_BASE_PATH=/Harpa-Digital npm run build

# 5. Os arquivos estarão em ./out
```

