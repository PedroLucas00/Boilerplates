# database/prisma-mysql

Schema base e cliente Prisma para **MySQL**.

Idêntico ao `prisma-postgresql` com adaptações de tipos nativos MySQL (`@db.VarChar`).

## Arquivos

| Arquivo | Descrição |
|---|---|
| `schema.prisma` | Models: User + Session com tipos nativos MySQL |
| `prismaClient.ts` | Singleton do PrismaClient |
| `.env.example` | Variável de conexão |

## Dependências

```bash
npm install @prisma/client
npm install -D prisma
```

## Setup inicial

```bash
cp .env.example .env
# Editar DATABASE_URL com suas credenciais MySQL

npx prisma generate
npx prisma migrate dev --name init
```

## Diferenças em relação ao prisma-postgresql

| | PostgreSQL | MySQL |
|---|---|---|
| UUID | `@default(uuid())` | `@default(uuid()) @db.VarChar(36)` |
| String longa | `String` | `String @db.VarChar(255)` |
| Provider | `"postgresql"` | `"mysql"` |

> No MySQL, é recomendado especificar `@db.VarChar()` explicitamente para evitar colunas `TEXT` desnecessárias.
