import multer, { StorageEngine, FileFilterCallback } from 'multer'
import path from 'path'
import fs from 'fs'
import { Request } from 'express'
import { AppError } from '../../api-core/error-handler/errorHandler'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type AllowedMimeType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'image/gif'
  | 'application/pdf'
  | 'text/csv'

interface UploadOptions {
  destination?: string
  maxSizeMB?:   number
  allowedTypes?: AllowedMimeType[]
}

// ─── Storage local ────────────────────────────────────────────────────────────

function localStorage(destination: string): StorageEngine {
  fs.mkdirSync(destination, { recursive: true })

  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destination),
    filename:    (_req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
      const ext    = path.extname(file.originalname)
      cb(null, `${unique}${ext}`)
    },
  })
}

// ─── Filtro de tipo de arquivo ────────────────────────────────────────────────

function fileFilter(allowed: AllowedMimeType[]) {
  return (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (allowed.includes(file.mimetype as AllowedMimeType)) {
      cb(null, true)
    } else {
      cb(new AppError(`Tipo de arquivo não permitido: ${file.mimetype}`, 400, 'INVALID_FILE_TYPE'))
    }
  }
}

// ─── Factory de upload local ──────────────────────────────────────────────────

export function createLocalUpload(options: UploadOptions = {}) {
  const {
    destination  = 'uploads',
    maxSizeMB    = 5,
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
  } = options

  return multer({
    storage:  localStorage(destination),
    limits:   { fileSize: maxSizeMB * 1024 * 1024 },
    fileFilter: fileFilter(allowedTypes),
  })
}

// ─── Factory de upload em memória (para S3 ou processamento) ──────────────────

export function createMemoryUpload(options: Omit<UploadOptions, 'destination'> = {}) {
  const {
    maxSizeMB    = 5,
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
  } = options

  return multer({
    storage:    multer.memoryStorage(),
    limits:     { fileSize: maxSizeMB * 1024 * 1024 },
    fileFilter: fileFilter(allowedTypes),
  })
}

// ─── Instâncias pré-configuradas ──────────────────────────────────────────────

// Upload de imagens para disco
export const imageUpload = createLocalUpload({
  destination:  'uploads/images',
  maxSizeMB:    5,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
})

// Upload de documentos para disco
export const documentUpload = createLocalUpload({
  destination:  'uploads/documents',
  maxSizeMB:    10,
  allowedTypes: ['application/pdf', 'text/csv'],
})

// Upload em memória (para enviar ao S3)
export const s3Upload = createMemoryUpload({
  maxSizeMB:    10,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
})
