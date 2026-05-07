import { TextService } from './text.service'
import crypto from 'crypto'

describe('TextService', () => {
  it('[textToUuid] Debería retornar un uuid dada una cadena', () => {
    const texto = 'prueba'
    const uuid = TextService.textToUuid(texto)
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i

    expect(uuid).toBeDefined()
    expect(uuid).toMatch(uuidRegex)
  })

  it('[validateLevelPassword] Debería retornar true si la contrasena es segura', () => {
    const longitudTexto = 12
    const texto = TextService.generateShortRandomText(longitudTexto)
    const uuid = TextService.validateLevelPassword(texto)

    expect(uuid).toBeDefined()
    expect(uuid).toBe(true)
  })

  it('[validateLevelPassword] Debería retornar false si la contraseña es insegura', () => {
    const texto = 'password'
    const uuid = TextService.validateLevelPassword(texto)

    expect(uuid).toBeDefined()
    expect(uuid).toBe(false)
  })

  it('[generateNanoId] Debería retornar un ID corto', () => {
    const uuid = TextService.generateNanoId()
    const uuidRegex = /[A-Za-z0-9_-]{21}$/i

    expect(uuid).toBeDefined()
    expect(uuid).toMatch(uuidRegex)
  })

  it('[hmac] Debería generar HMAC SHA-256 de un string', async () => {
    const input = 'Hola Mundo'
    const key = 'miSecreta'
    const expectedHmac = crypto
      .createHmac('sha256', key)
      .update(input)
      .digest('hex')

    const result = await TextService.hmac(input, key)

    expect(result).toBe(expectedHmac)
  })

  it('[compararHash] Debería comparar el hash de un string', async () => {
    const input = 'Hola Mundo'
    const hashedFile = await TextService.hashing('Hola Mundo')

    const result = await TextService.compararHash(input, hashedFile)

    expect(result).toBe(true)
  })

  it('[timingSafeEqual] Debería comparar el hash de un string', () => {
    const a = 'Hola Mundo'
    const b = 'Hola Mundo'

    const result = TextService.timingSafeEqual(a, b)

    expect(result).toBe(true)
  })
})
