# database/prisma-postgresql

Schema base e cliente Prisma para **PostgreSQL**.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `schema.prisma` | Models: User + Session com roles |
| `prismaClient.ts` | Singleton do PrismaClient (safe para hot reload) |
| `.env.example` | Variável de conexão |

## Dependências

```bash
npm install @prisma/client
npm install -D prisma
```

## Setup inicial

```bash
# 1. Copiar variável de ambiente
cp .env.example .env
# Editar DATABASE_URL com suas credenciais

# 2. Gerar o cliente
npx prisma generate

# 3. Criar as tabelas
npx prisma migrate dev --name init

# 4. (Opcional) Abrir o Prisma Studio
npx prisma studio
```

## Como usar o cliente

```ts
import { prisma } from './database/prisma-postgresql/prismaClient'

// Criar usuário
const user = await prisma.user.create({
  data: { name: 'João', email: 'joao@email.com', password: hashedPwd },
})

// Buscar com filtro
const users = await prisma.user.findMany({
  where: { role: 'ADMIN' },
  select: { id: true, name: true, email: true },
})

// Atualizar
await prisma.user.update({
  where: { id: userId },
  data: { name: 'João Silva' },
})

// Deletar
await prisma.user.delete({ where: { id: userId } })
```
