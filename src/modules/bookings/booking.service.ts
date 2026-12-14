import { HttpError } from '../../errors/http-error.ts'
import { bookingRepository } from './booking.repository.ts'
import type { BookingInput, SlotsQuery } from './booking.schema.ts'

export const bookingService = {
  listProfessionals: bookingRepository.findProfessionals,
  listMine: bookingRepository.findByClient,
  listAll: bookingRepository.findAll,

  async listSlots(query: SlotsQuery) {
    const slots = await bookingRepository.findAvailable(query)
    return slots.map(slot => slot.time)
  },

  async create(clientId: number, input: BookingInput) {
    const booking = await bookingRepository.insert(clientId, input)
    if (booking) return booking

    throw new HttpError(409, 'SLOT_UNAVAILABLE', 'Horário ocupado ou fora da escala. Escolha outro.')
  },
}
