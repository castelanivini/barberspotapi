import { z } from 'zod'

// O controlador vai usar este schema para validar o JSON recebido no cadastro.
export const registerSchema = z.object({
  name: z.string({ error: 'Informe seu nome.' }).trim()
    .min(1, 'Informe seu nome.').max(120, 'O nome deve ter até 120 caracteres.'),
  email: z.string({ error: 'Informe seu e-mail.' }).trim().toLowerCase()
    .max(254, 'O e-mail deve ter até 254 caracteres.').pipe(z.email('Informe um e-mail válido.')),
  age: z.int({ error: 'Informe a idade em anos completos.' })
    .min(1, 'A idade deve ser de pelo menos 1 ano.').max(120, 'A idade deve ser de até 120 anos.'),
  photo: z.string({ error: 'Adicione uma foto de perfil.' }).max(2_800_000, 'A foto excede o limite de tamanho.').regex(
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/,
    'Envie uma foto em JPG, PNG ou WebP.',
  ),
  password: z.string({ error: 'Informe a senha.' })
    .min(8, 'A senha deve ter pelo menos 8 caracteres.').max(128, 'A senha deve ter até 128 caracteres.'),
})

// O TypeScript deriva o tipo dos dados validados a partir do schema.
export type RegisterInput = z.infer<typeof registerSchema>
