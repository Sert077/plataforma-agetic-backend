import { ConflictException } from '@nestjs/common'
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scrypt,
  createHmac,
} from 'crypto'
import { promisify } from 'util'

export const encriptar = async (dataToEncrypt: string, password: string) => {
  const iv = randomBytes(16)
  const key = (await promisify(scrypt)(password, 'salt', 32)) as Buffer
  const cipher = createCipheriv('aes-256-ctr', key, iv)

  const encryptedData = Buffer.concat([
    cipher.update(dataToEncrypt),
    cipher.final(),
  ])

  const HMAC = createHmac('sha256', key).update(encryptedData).digest()

  return Buffer.concat([iv, encryptedData, HMAC])
}

export const desencriptar = async (
  encryptedBuffer: Buffer,
  password: string
) => {
  const iv = encryptedBuffer.subarray(0, 16)
  const encryptedData = encryptedBuffer.subarray(16, -32)
  const hmac = encryptedBuffer.subarray(-32)

  const key = (await promisify(scrypt)(password, 'salt', 32)) as Buffer
  const expectedHmac = createHmac('sha256', key).update(encryptedData).digest()

  if (!hmac.equals(expectedHmac)) {
    throw new ConflictException('La contraseña es incorrecta.')
  }

  const decipher = createDecipheriv('aes-256-ctr', key, iv)

  const decryptedBuffer = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final(),
  ])

  return decryptedBuffer
}
