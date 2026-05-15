# 🧱 Boilerplates

Repositório de templates prontos e reutilizáveis para acelerar o desenvolvimento.

Cada template é independente — copie, adapte e use. Sem instalação de pacote, sem lock-in.

---

## Estrutura

```
boilerplates/
└── node/
    ├── auth/
    │   ├── jwt-auth/          # Autenticação com JWT + refresh token
    │   ├── oauth2/            # OAuth2 com Google/GitHub
    │   └── session-auth/      # Autenticação por sessão (express-session)
    ├── database/
    │   ├── prisma-postgresql/  # Prisma + PostgreSQL
    │   ├── typeorm-postgresql/ # TypeORM + PostgreSQL
    │   ├── mongoose-mongodb/   # Mongoose + MongoDB
    │   └── prisma-mysql/       # Prisma + MySQL
    ├── api-core/
    │   ├── crud-routes/        # CRUD genérico com Express Router
    │   ├── error-handler/      # Middleware de erros padronizado
    │   ├── rate-limit/         # Rate limiting com express-rate-limit
    │   └── validation/         # Validação de input com Zod
    ├── utils/
    │   ├── email-service/      # Nodemailer + templates HTML
    │   ├── file-upload/        # Upload para S3 / local (Multer)
    │   ├── logger/             # Logger configurado com Winston
    │   └── pagination/         # Paginação padronizada
    └── infra/
        ├── docker/             # Dockerfile + docker-compose
        └── github-actions/     # Pipelines CI/CD
```

## Como usar

1. Navegue até o template desejado
2. Leia o `README.md` da pasta
3. Copie os arquivos para o seu projeto
4. Instale as dependências listadas
5. Configure as variáveis do `.env.example`

## Stack

- **Runtime:** Node.js 20+
- **Framework:** Express
- **Linguagem:** TypeScript
- **Bancos:** PostgreSQL (Prisma/TypeORM), MongoDB (Mongoose), MySQL (Prisma)
