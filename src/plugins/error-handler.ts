import type { FastifyInstance } from 'fastify'
import { HttpError } from '../errors/http-error.ts'

function normalizeError(error: unknown) {
  if (error instanceof HttpError) return error
  if (error instanceof Error && 'statusCode' in error) {
    if (error.statusCode === 413) {
      return new HttpError(413, 'PAYLOAD_TOO_LARGE', 'O corpo da requisição excede o limite de 3 MB.')
    }
    if (error.statusCode === 400) return new HttpError(400, 'INVALID_JSON', 'Envie um JSON válido.')
    if (error.statusCode === 415) return new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Envie os dados em JSON.')
  }
  console.error(error)
  return new HttpError(500, 'INTERNAL_ERROR', 'Ocorreu um erro na API. Tente novamente.')
}

// Instalado na instância raiz para abranger todos os módulos.
export function configureErrors(app: FastifyInstance) {
  app.setNotFoundHandler(async () => {
    throw new HttpError(404, 'NOT_FOUND', 'Rota não encontrada.')
  })
  app.setErrorHandler((error, _request, reply) => {
    const { status, code, message, fields } = normalizeError(error)
    return reply.code(status).send({ msg: message, status, code, fields, error: message })
  })
}
