import { z } from 'zod'

export const bookingSchema = z.object({
  professionalId: z.coerce.number().int().positive().max(2147483647),
  date: z.iso.date(),
  time: z.iso.time({ precision: -1 }).regex(/:(00|30)$/),
})

export const slotsSchema = bookingSchema.omit({ time: true })
export type BookingInput = z.infer<typeof bookingSchema>
export type SlotsQuery = z.infer<typeof slotsSchema>
