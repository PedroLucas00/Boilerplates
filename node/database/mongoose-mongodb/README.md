# database/mongoose-mongodb

Conexão e model base com **Mongoose** para MongoDB.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `mongooseClient.ts` | Conexão singleton com reconexão automática |
| `userModel.ts` | Model `User` com hash de senha, roles e método `comparePassword` |
| `.env.example` | Variáveis de conexão |

## Dependências

```bash
npm install mongoose bcryptjs
npm install -D @types/bcryptjs
```

## Variáveis de ambiente

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=meu_banco

# MongoDB Atlas:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net
```

## Setup

```ts
// server.ts
import { connectMongoDB } from './database/mongoose-mongodb/mongooseClient'

await connectMongoDB()
app.listen(3000)
```

## Como usar o model

```ts
import { User } from './database/mongoose-mongodb/userModel'

// Criar
const user = await User.create({ name: 'João', email: 'joao@mail.com', password: '12345678A' })

// Buscar (sem senha)
const users = await User.find({ role: 'user' }).select('-password')

// Buscar com senha (para autenticação)
const user = await User.findOne({ email }).select('+password')
const valid = await user?.comparePassword(senhaDigitada)

// Atualizar
await User.findByIdAndUpdate(id, { name: 'João Silva' }, { new: true })

// Deletar
await User.findByIdAndDelete(id)
```

## Adicionando novos models

Siga o mesmo padrão do `userModel.ts`:
1. Interface que extends `Document`
2. Schema com validações
3. `timestamps: true, versionKey: false`
4. `toJSON` com transform para limpar `_id` e campos sensíveis
5. `mongoose.models.X ?? mongoose.model<IX>('X', XSchema)` para evitar re-registro
