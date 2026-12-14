import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { test } from 'node:test'
import pg from 'pg'

test('Fluxo de contas e permissões', async t => {
  // Cada execução usa um banco local vazio, com as mesmas migrations da API.
  const url = new URL(process.env.DATABASE_URL!)
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname), 'Use um PostgreSQL local para os testes.')
  const db = 'barberspot_test_' + randomUUID().replaceAll('-', '')
  const connection = new pg.Client({ connectionString: url.href })
  await connection.connect()
  try {
    await connection.query('CREATE DATABASE ' + db)
  } catch (error) {
    await connection.end()
    throw error
  }
  url.pathname = '/' + db
  process.env.DATABASE_URL = url.href
  const isolated = new pg.Client({ connectionString: url.href })
  let shutdown = async () => {}
  t.after(async () => {
    try {
      await shutdown()
      await isolated.end()
      await connection.query('DROP DATABASE ' + db)
    } finally {
      await connection.end()
    }
  })
  await isolated.connect()
  assert.equal((await isolated.query('SELECT current_database() AS db')).rows[0].db, db)
  const migrations = 'prisma/migrations'
  for (const entry of (await readdir(migrations)).sort()) {
    if (/^\d+_/.test(entry)) {
      await isolated.query(await readFile(`${migrations}/${entry}/migration.sql`, 'utf8'))
    }
  }

  // O Prisma lê DATABASE_URL ao importar a aplicação. A porta é escolhida pelo sistema.
  const { buildApp } = await import('../src/app.ts')
  const app = buildApp()
  const { prisma } = await import('../src/lib/prisma.ts')
  const urlBase = await app.listen({ port: 0, host: '127.0.0.1' })
  shutdown = async () => {
    await app.close()
    await prisma.$disconnect()
  }
  const base = urlBase + '/api'

  async function request(method: string, path: string, status: number, cookie = '', body?: object) {
    const response = await fetch(base + path, {
      method, headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    const data = await response.json()
    assert.equal(response.status, status, method + ' ' + path + ' ' + data.msg)
    assert.ok(!JSON.stringify(data).includes('passwordHash'))
    return { data, cookie: response.headers.get('set-cookie')?.split(';')[0] ?? '' }
  }

  await t.test('Preserva health, erros de rota, JSON inválido e limite de upload', async () => {
    await request('GET', '/health', 200)
    await request('GET', '/missing', 404)
    for (const [body, code] of [['{', 'INVALID_JSON'], ['x'.repeat(3 * 1024 * 1024 + 1), 'PAYLOAD_TOO_LARGE']]) {
      const response = await app.inject({ method: 'POST', url: '/api/login', headers: { 'content-type': 'application/json' }, payload: body })
      assert.equal(response.json().code, code)
    }
  })

  const user = { name: 'Ana', email: 'ana@example.com', age: 30, photo: 'data:image/png;base64,AAAA', password: 'Senha12345' }
  const admin = { ...user, email: 'admin@example.com' }
  const { data: created } = await request('POST', '/register', 201, '', { ...user, role: 'admin' })
  assert.equal(created.account.role, 'user')
  await request('POST', '/register', 201, '', admin)
  await prisma.account.update({ where: { email: admin.email }, data: { role: 'admin' } })
  const { cookie } = await request('POST', '/login', 200, '', user)
  const second = await request('POST', '/login', 200, '', user)
  const manager = await request('POST', '/login', 200, '', admin)
  await t.test('Logout sem corpo revoga o cookie de sessão', async () => {
    const extra = await request('POST', '/login', 200, '', user)
    const response = await app.inject({ method: 'POST', url: '/api/logout', headers: { cookie: extra.cookie } })
    assert.equal(response.statusCode, 204)
    await request('GET', '/me', 401, extra.cookie)
  })

  await t.test('Perfil e edição administrativa de profissionais', async () => {
    const path = '/admin/professionals'
    await request('GET', '/me', 401)
    await request('PATCH', '/me', 400, cookie, { role: 'admin' })
    await request('PATCH', '/me', 409, cookie, { email: admin.email })
    const updated = await request('PATCH', '/me', 200, cookie, { name: 'Ana Maria' })
    assert.equal(updated.data.account.name, 'Ana Maria')
    const credentials = { ...user, email: 'pro@example.com' }
    await request('POST', path, 403, cookie, credentials)
    const pro = (await request('POST', path, 201, manager.cookie, credentials)).data.account
    const edit = path + '/' + pro.id
    const hours = { weekdays: [1, 3], opensAt: '09:00', closesAt: '18:00' }
    const schedule = edit + '/schedule'
    await request('PUT', schedule, 403, cookie, hours)
    await request('PUT', schedule, 400, manager.cookie, { ...hours, closesAt: '08:00' })
    await request('PUT', schedule, 200, manager.cookie, hours)
    const listed = (await request('GET', '/professionals', 200, cookie)).data
    assert.deepEqual(listed[0], { id: pro.id, name: pro.name, ...hours })
    await request('PATCH', edit, 403, cookie, { age: 40 })
    await request('PATCH', path + '/' + created.account.id, 404, manager.cookie, { age: 40 })
    await request('PATCH', edit, 200, manager.cookie, { age: 40 })
    assert.equal((await request('GET', path, 200, manager.cookie)).data[0].age, 40)
  })

  await t.test('Reservas respeitam escala e conflitos por profissional', async () => {
    const [first] = (await request('GET', '/professionals', 200, cookie)).data
    const other = (await request('POST', '/admin/professionals', 201, manager.cookie, { ...user, email: 'pro2@example.com' })).data.account
    const choice = { professionalId: first.id, date: '2026-12-16', time: '09:00' }
    const slots = '/slots?professionalId=' + first.id + '&date='
    assert.deepEqual((await request('GET', slots + '2026-12-17', 200, cookie)).data, [])
    for (const change of [{ date: '2026-12-17' }, { time: '08:30' }, { time: '18:00' }, { professionalId: other.id }]) {
      await request('POST', '/bookings', 409, cookie, { ...choice, ...change })
    }
    await request('PUT', '/admin/professionals/' + other.id + '/schedule', 200, manager.cookie,
      { weekdays: [3], opensAt: '09:00', closesAt: '18:00' })
    const responses = await Promise.all([1, 2].map(() => app.inject({
      method: 'POST', url: '/api/bookings', headers: { cookie }, payload: choice,
    })))
    assert.deepEqual(responses.map(r => r.statusCode).sort(), [201, 409])
    const free = await request('GET', '/slots?professionalId=' + first.id + '&date=' + choice.date, 200, cookie)
    assert.equal(free.data.length, 17)
    assert.ok(!free.data.includes(choice.time))
    await request('POST', '/bookings', 201, cookie, { ...choice, professionalId: other.id })
    await request('POST', '/bookings', 201, cookie, { ...choice, time: '17:30' })
    await request('POST', '/bookings', 400, cookie, { ...choice, time: '17:45' })
    assert.equal((await request('GET', '/me/bookings', 200, cookie)).data.length, 3)
    await request('GET', '/staff/bookings', 403, cookie)
    await request('GET', '/staff/bookings', 200, manager.cookie)
  })

  await t.test('Troca a senha e encerra somente as sessões da conta alterada', async () => {
    const change = { currentPassword: user.password, newPassword: 'OutraSenha123' }
    await request('PATCH', '/me/password', 400, cookie, { ...change, newPassword: 'curta' })
    await request('PATCH', '/me/password', 403, cookie, { ...change, currentPassword: 'errada' })
    const changed = await request('PATCH', '/me/password', 200, cookie, change)
    assert.equal(changed.cookie, 'barberspot_session=')
    await request('GET', '/me', 401, cookie)
    await request('GET', '/me', 401, second.cookie)
    await request('GET', '/me', 200, manager.cookie)
    await request('POST', '/login', 401, '', user)
    user.password = change.newPassword
    await request('POST', '/login', 200, '', user)
  })

})
