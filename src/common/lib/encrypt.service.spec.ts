import crypto from 'crypto'
import { AesEncryptService } from './encrypt.service'

describe('AesEncryptService', () => {
  const plainText = 'Texto de prueba secreto 🚀'

  beforeAll(() => {
    // Generar una key e IV válidos
    const key = crypto.randomBytes(32) // 256 bits
    const iv = crypto.randomBytes(16) // 128 bits

    process.env.FIRMADOR_AES_KEY = key.toString('base64')
    process.env.FIRMADOR_AES_IV = iv.toString('base64')
  })

  it('debe encriptar un texto y devolver un string en base64', () => {
    const encrypted = AesEncryptService.encrypt(plainText)

    expect(typeof encrypted).toBe('string')
    expect(() => Buffer.from(encrypted, 'base64')).not.toThrow()
  })

  it('debe desencriptar un texto encriptado y devolver el texto original', () => {
    const encrypted = AesEncryptService.encrypt(plainText)
    const decrypted = AesEncryptService.decrypt(encrypted)

    expect(decrypted).toBe(plainText)
  })

  it('debe lanzar error si el texto base64 está corrupto', () => {
    const invalidBase64 = 'YWJjZA==' // "abcd" en base64 pero no cifrado válido

    expect(() => AesEncryptService.decrypt(invalidBase64)).toThrow()
  })
})
