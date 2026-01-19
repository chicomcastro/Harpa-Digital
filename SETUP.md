# Guia de Setup - Harpa Digital

Este guia vai te ajudar a configurar o ambiente de desenvolvimento local.

## Pré-requisitos

- Node.js 18+ instalado
- Docker e Docker Compose instalados
- npm ou yarn

## Passo a Passo

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

O arquivo `.env.local` já foi criado com as configurações padrão. Se precisar alterar, edite o arquivo:

```bash
# .env.local
DATABASE_URL=postgresql://harpa_user:harpa_password@localhost:5432/harpa_digital
```

### 3. Subir o Banco de Dados com Docker

```bash
# Iniciar o PostgreSQL
npm run db:up

# Ou manualmente:
docker-compose up -d
```

Isso vai:
- Criar um container PostgreSQL na porta 5432
- Criar o banco de dados `harpa_digital`
- Criar o usuário `harpa_user` com senha `harpa_password`

### 4. Criar as Tabelas no Banco

As tabelas são criadas automaticamente quando o container é iniciado pela primeira vez através do script `docker/init-schema.sql`.

Se precisar recriar as tabelas manualmente:

```bash
docker exec -i harpa-digital-db psql -U harpa_user -d harpa_digital < docker/init-schema.sql
```

**Nota:** O `drizzle-kit push` pode ter problemas de autenticação. As tabelas já estão configuradas para serem criadas automaticamente.

### 5. (Opcional) Popular o Banco com Dados

Se você tiver o arquivo JSON com os hinos, você pode criar um script de seeding. Por enquanto, o banco estará vazio.

### 6. Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`

## Comandos Úteis

```bash
# Subir o banco de dados
npm run db:up

# Parar o banco de dados
npm run db:down

# Ver logs do banco
npm run db:logs

# Sincronizar schema do banco
npm run db:push

# Setup completo (instala + sobe banco + cria tabelas)
npm run setup
```

## Verificar se o Banco está Rodando

```bash
# Ver containers ativos
docker ps

# Ver logs do PostgreSQL
docker-compose logs postgres

# Conectar ao banco (opcional)
docker exec -it harpa-digital-db psql -U harpa_user -d harpa_digital
```

## Solução de Problemas

### Erro: "DATABASE_URL must be set"
- Verifique se o arquivo `.env.local` existe na raiz do projeto
- Verifique se a variável `DATABASE_URL` está definida corretamente

### Erro: "Connection refused"
- Verifique se o Docker está rodando: `docker ps`
- Verifique se o container está ativo: `docker-compose ps`
- Tente reiniciar: `npm run db:down && npm run db:up`

### Erro: "Database does not exist"
- Execute `npm run db:push` para criar as tabelas

## Credenciais do Banco (Desenvolvimento)

- **Host:** localhost
- **Porta:** 5432
- **Database:** harpa_digital
- **Usuário:** harpa_user
- **Senha:** harpa_password
- **Connection String:** `postgresql://harpa_user:harpa_password@localhost:5432/harpa_digital`

## Produção

Para produção, você deve:
1. Usar um banco de dados gerenciado (ex: AWS RDS, Supabase, Neon)
2. Configurar a variável `DATABASE_URL` no seu provedor de hospedagem
3. Não usar as credenciais de desenvolvimento

