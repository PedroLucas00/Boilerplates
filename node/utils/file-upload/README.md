# utils/file-upload

Upload de arquivos com **Multer** — storage local e integração com **AWS S3**.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `uploadConfig.ts` | Factories de upload (local e memória) + instâncias pré-configuradas |
| `s3Service.ts` | Upload, delete e URL pré-assinada no S3 (AWS SDK v3) |
| `.env.example` | Variáveis AWS |

## Dependências

```bash
# Upload básico (local)
npm install multer
npm install -D @types/multer

# S3 (opcional)
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

## Upload local

```ts
import { imageUpload, documentUpload } from './utils/file-upload/uploadConfig'

// Rota com upload de imagem única
router.post('/avatar',
  imageUpload.single('avatar'),
  async (req, res) => {
    const file = req.file // { filename, path, size, mimetype, ... }
    res.json({ path: `/uploads/images/${file!.filename}` })
  }
)

// Múltiplos arquivos (até 5)
router.post('/gallery',
  imageUpload.array('photos', 5),
  async (req, res) => {
    const files = req.files as Express.Multer.File[]
    const paths = files.map(f => `/uploads/images/${f.filename}`)
    res.json({ paths })
  }
)
```

## Upload para S3

```ts
import { s3Upload } from './utils/file-upload/uploadConfig'
import { uploadToS3, getPresignedUrl, deleteFromS3 } from './utils/file-upload/s3Service'

router.post('/upload',
  s3Upload.single('file'),
  async (req, res) => {
    const file = req.file!

    const key = await uploadToS3(
      file.buffer,
      file.originalname,
      file.mimetype,
      'avatars'
    )

    // Salvar a key no banco de dados
    // await UserRepository.update(userId, { avatarKey: key })

    // Gerar URL temporária de acesso
    const url = await getPresignedUrl(key, 3600)

    res.json({ key, url })
  }
)

// Deletar arquivo
router.delete('/upload/:key', async (req, res) => {
  await deleteFromS3(req.params.key)
  res.status(204).send()
})
```

## Upload customizado

```ts
import { createLocalUpload } from './utils/file-upload/uploadConfig'

const csvUpload = createLocalUpload({
  destination:  'uploads/imports',
  maxSizeMB:    50,
  allowedTypes: ['text/csv'],
})

router.post('/import', csvUpload.single('file'), processImport)
```
