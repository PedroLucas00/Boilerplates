import mongoose, { Schema, Document, Model } from 'mongoose'
import bcrypt from 'bcryptjs'

// ─── Interface do documento ───────────────────────────────────────────────────

export interface IUser extends Document {
  name:      string
  email:     string
  password:  string
  role:      'user' | 'admin'
  createdAt: Date
  updatedAt: Date

  comparePassword(candidate: string): Promise<boolean>
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const UserSchema = new Schema<IUser>(
  {
    name: {
      type:     String,
      required: [true, 'Nome é obrigatório'],
      trim:     true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type:     String,
      required: [true, 'Email é obrigatório'],
      unique:   true,
      lowercase: true,
      trim:     true,
    },
    password: {
      type:     String,
      required: [true, 'Senha é obrigatória'],
      minlength: 8,
      select:   false, // nunca retorna o campo password por padrão
    },
    role: {
      type:    String,
      enum:    ['user', 'admin'],
      default: 'user',
    },
  },
  {
    timestamps: true,   // createdAt e updatedAt automáticos
    versionKey: false,
  }
)

// ─── Hash automático antes de salvar ─────────────────────────────────────────

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// ─── Método de instância: comparar senha ─────────────────────────────────────

UserSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password)
}

// ─── Remover __v e _id→id na serialização ────────────────────────────────────

UserSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id
    delete ret._id
    delete ret.password
  },
})

// ─── Model ───────────────────────────────────────────────────────────────────

export const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema)
