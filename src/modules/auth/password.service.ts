import { randomBytes, scrypt,timingSafeEqual } from 'node:crypto'

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => {
      if (error) {
        reject(error)
        return
      }

      resolve(key)
    })
  })
}

export async function hashPassword(password: string) {
  // Cada senha recebe um salt aleatório. Guardamos o salt junto do hash para o login.
  const salt = randomBytes(16).toString('hex')
  const key = await deriveKey(password, salt)
  return `${salt}:${key.toString('hex')}`
}


export async function verifyPassword(password: string, storedHash: string) {
  const [salt, expectedHash] = storedHash.split(':')

  if (!salt || !expectedHash || !/^[a-f0-9]{128}$/.test(expectedHash)) {
    return false
  }

  // Usa o mesmo salt do cadastro para derivar a chave da senha informada.
  const key = await deriveKey(password, salt)
  return timingSafeEqual(key, Buffer.from(expectedHash, 'hex'))
}