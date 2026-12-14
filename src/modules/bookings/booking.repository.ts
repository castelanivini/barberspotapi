import { prisma } from '../../lib/prisma.ts'
import type { BookingInput, SlotsQuery } from './booking.schema.ts'

export const bookingRepository = {
  findProfessionals() {
    return prisma.account.findMany({
      where: { role: 'professional' },
      select: { id: true, name: true, weekdays: true, opensAt: true, closesAt: true },
      orderBy: { name: 'asc' },
    })
  },

  findAvailable({ professionalId, date }: SlotsQuery) {
    return prisma.$queryRaw<{ time: string }[]>`
      SELECT to_char(slot, 'HH24:MI') AS time
      FROM accounts a
      CROSS JOIN LATERAL generate_series(
        ${date}::date + a."opensAt"::time,
        ${date}::date + a."closesAt"::time - interval '30 minutes',
        interval '30 minutes'
      ) AS slot
      WHERE a.id = ${professionalId} AND a.role = 'professional'
        AND EXTRACT(ISODOW FROM ${date}::date)::int = ANY(a.weekdays)
        AND NOT EXISTS (
          SELECT 1 FROM bookings b WHERE b."professionalId" = a.id
          AND b."startsAt" = (slot AT TIME ZONE 'America/Sao_Paulo')
        )
      ORDER BY slot`
  },

  async insert(clientId: number, { professionalId, date, time }: BookingInput) {
    // O índice único decide qual reserva vence em confirmações simultâneas.
    const [booking] = await prisma.$queryRaw<{ id: number, startsAt: Date }[]>`
      INSERT INTO bookings ("professionalId", "clientId", "startsAt")
      SELECT id, ${clientId}, (${date}::date + ${time}::time) AT TIME ZONE 'America/Sao_Paulo'
      FROM (
        SELECT id FROM accounts
        WHERE id = ${professionalId} AND role = 'professional'
          AND EXTRACT(ISODOW FROM ${date}::date)::int = ANY(weekdays)
          AND ${time}::time >= "opensAt"::time
          AND ${time}::time + interval '30 minutes' <= "closesAt"::time
          AND ${time}::time < "closesAt"::time
        FOR SHARE
      ) AS scheduled
      ON CONFLICT ("professionalId", "startsAt") DO NOTHING
      RETURNING id, "startsAt"`
    return booking
  },

  findByClient(clientId: number) {
    return prisma.booking.findMany({
      where: { clientId },
      orderBy: { startsAt: 'asc' },
      select: { id: true, startsAt: true, professional: { select: { name: true } } },
    })
  },

  findAll() {
    return prisma.booking.findMany({
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
      select: {
        id: true, startsAt: true,
        professional: { select: { id: true, name: true } },
        client: { select: { name: true } },
      },
    })
  },
}
