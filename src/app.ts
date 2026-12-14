import { bookingRoutes } from './modules/bookings/booking.routes.ts'
import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import { configureErrors } from './plugins/error-handler.ts'
import { accountRoutes } from './modules/accounts/account.routes.ts'
import { authRoutes } from './modules/auth/auth.routes.ts'

export function buildApp() {
  const app = Fastify({ bodyLimit: 3 * 1024 * 1024 })
  app.register(cookie)
  app.decorateRequest('account', null)
  configureErrors(app)

  // Clientes antigos enviam Content-Type JSON até em DELETE e logout sem corpo.
  const parseJson = app.getDefaultJsonParser('error', 'error')
  app.removeContentTypeParser('application/json')
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
    if (body === '') return done(null, undefined)
    parseJson(request, body.toString(), done)
  })

  app.get('/api/health', async () => ({ status: 'ok' }))
  app.register(bookingRoutes, { prefix: '/api' })
  app.register(authRoutes, { prefix: '/api' })
  app.register(accountRoutes, { prefix: '/api' })
  return app
}
