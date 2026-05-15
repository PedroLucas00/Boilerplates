import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import path from 'path'

// ─── Cliente S3 singleton ─────────────────────────────────────────────────────

const s3 = new S3Client({
  region:      process.env.AWS_REGION!,
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

const BUCKET = process.env.AWS_S3_BUCKET!

// ─── Upload de buffer para o S3 ───────────────────────────────────────────────

export async function uploadToS3(
  buffer:       Buffer,
  originalName: string,
  mimeType:     string,
  folder = 'uploads'
): Promise<string> {
  const ext      = path.extname(originalName)
  const key      = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`

  await s3.send(new PutObjectCommand({
    Bucket:      BUCKET,
    Key:         key,
    Body:        buffer,
    ContentType: mimeType,
  }))

  return key // Retorna a chave S3, não a URL pública
}

// ─── Deletar arquivo do S3 ────────────────────────────────────────────────────

export async function deleteFromS3(key: string): Promise<void> {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }))
}

// ─── Gerar URL pré-assinada (acesso temporário a arquivos privados) ───────────

export async function getPresignedUrl(
  key:        string,
  expiresIn = 3600 // 1 hora
): Promise<string> {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: key })
  return getSignedUrl(s3, command, { expiresIn })
}

// ─── URL pública (apenas para buckets com acesso público) ─────────────────────

export function getPublicUrl(key: string): string {
  return `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
}
