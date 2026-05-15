# database/typeorm-postgresql

DataSource e entidade base com **TypeORM** para PostgreSQL.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `dataSource.ts` | Configuração do DataSource + `initializeDatabase()` |
| `entities/User.ts` | Entidade `User` com decorators, hash e `comparePassword` |
| `.env.example` | Variável de conexão |

## Dependências

```bash
npm install typeorm pg bcryptjs reflect-metadata
npm install -D @types/bcryptjs
```

Adicionar ao `tsconfig.json`:
```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

Importar no topo do `server.ts` (antes de qualquer outra coisa):
```ts
import 'reflect-metadata'
```

## Setup

```ts
// server.ts
import 'reflect-metadata'
import { initializeDatabase } from './database/typeorm-postgresql/dataSource'

await initializeDatabase()
app.listen(3000)
```

## Como usar com repositório

```ts
import { AppDataSource } from './database/typeorm-postgresql/dataSource'
import { User } from './database/typeorm-postgresql/entities/User'

const userRepo = AppDataSource.getRepository(User)

// Criar
const user = userRepo.create({ name: 'João', email: 'joao@mail.com', password: '12345678A' })
await userRepo.save(user)

// Buscar
const users = await userRepo.find({ where: { role: 'user' } })

// Buscar com senha (para autenticação)
const user = await userRepo
  .createQueryBuilder('user')
  .addSelect('user.password')
  .where('user.email = :email', { email })
  .getOne()

// Atualizar
await userRepo.update(id, { name: 'João Silva' })

// Deletar
await userRepo.delete(id)
```

## Migrations

```bash
# Gerar migration
npx typeorm migration:generate -d src/database/typeorm-postgresql/dataSource.ts src/database/typeorm-postgresql/migrations/InitialMigration

# Executar migrations
npx typeorm migration:run -d src/database/typeorm-postgresql/dataSource.ts

# Reverter última migration
npx typeorm migration:revert -d src/database/typeorm-postgresql/dataSource.ts
```
