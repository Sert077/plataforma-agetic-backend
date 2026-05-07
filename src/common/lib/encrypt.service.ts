import { Injectable } from '@nestjs/common'
import crypto from 'crypto'
import { config } from 'dotenv'

config()

@Injectable()
export class AesEncryptService {
  /**
   * Método para buscar un parámetro dentro de una estructura JSON
   * @param obj objeto JSON para realizar la búsqueda
   * @param param parámetro
   */
  static encrypt(cadena) {
    const aesKey = Buffer.from(process.env.FIRMADOR_AES_KEY || '', 'base64')
    const aesIV = Buffer.from(process.env.FIRMADOR_AES_IV || '', 'base64')
    const cipher = crypto.createCipheriv('aes-256-cbc', aesKey, aesIV)
    const encrypted = Buffer.concat([
      cipher.update(Buffer.from(cadena, 'utf8')),
      cipher.final(),
    ])
    return encrypted.toString('base64')
  }

  /**
   * Método para buscar los valores de un parámetro dentro de un objeto JSON
   * @param obj objeto JSON para realizar la búsqueda
   * @param param parámetro
   */
  static decrypt(base64String) {
    const aesKey = Buffer.from(process.env.FIRMADOR_AES_KEY || '', 'base64')
    const aesIV = Buffer.from(process.env.FIRMADOR_AES_IV || '', 'base64')
    const decipher = crypto.createDecipheriv('aes-256-cbc', aesKey, aesIV)
    const deciphered = Buffer.concat([
      decipher.update(Buffer.from(base64String, 'base64')),
      decipher.final(),
    ])
    return deciphered.toString('utf8')
  }
}
