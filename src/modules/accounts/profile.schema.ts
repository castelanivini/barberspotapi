import { z } from 'zod'
import { registerSchema } from './register.schema.ts'

// PATCH aceita apenas os campos enviados. A lista explícita impede mudanças de role ou senha.
export const updateProfileSchema = registerSchema
  .pick({ name: true, email: true, age: true, photo: true })
  .partial()
  .strict()
  .refine(data => Object.keys(data).length > 0, 'Informe pelo menos um campo.')

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1).max(128),
  newPassword: registerSchema.shape.password,
}).refine(data => data.currentPassword !== data.newPassword, {
  path: ['newPassword'],
  message: 'Escolha uma senha diferente da atual.',
})

// O parâmetro vem como texto e precisa caber no tipo INTEGER do PostgreSQL.
export const accountIdSchema = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(z.int32().positive())

const shiftTime = z.string().regex(/^([01][0-9]|2[0-3]):(00|30)$/)
export const scheduleSchema = z.strictObject({
  weekdays: z.array(z.int().min(1).max(7)).min(1).max(7)
    .refine(days => new Set(days).size === days.length),
  opensAt: shiftTime,
  closesAt: shiftTime,
}).refine(hours => hours.opensAt < hours.closesAt)

export type ScheduleInput = z.infer<typeof scheduleSchema>
