import { Readable } from 'typeorm/platform/PlatformTools'
import { Injectable } from '@nestjs/common'
import { compare, hash } from 'bcrypt'
import { customAlphabet, nanoid } from 'nanoid'
import { v4, v5 } from 'uuid'
import zxcvbn from 'zxcvbn-typescript'
import { Configurations } from '../params'
import crypto from 'crypto'
@Injectable()
export class TextService {
  /**
   * Método para encriptar un password
   * @param password contraseña
   */
  static async encrypt(password: string) {
    return await hash(password, Configurations.SALT_ROUNDS)
  }

  static hashing(file: Buffer | string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256')
      const readStream = Readable.from(file)
      readStream.on('error', reject)
      readStream.on('data', (chunk) => hash.update(chunk))
      readStream.on('end', () => resolve(hash.digest('hex')))
    })
  }

  static hmac(file: Buffer | string, key: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hmac = crypto.createHmac('sha256', key)
      const readStream = Readable.from(file)
      readStream.on('error', reject)
      readStream.on('data', (chunk) => hmac.update(chunk))
      readStream.on('end', () => resolve(hmac.digest('hex')))
    })
  }

  static async compararHash(file: Buffer | string, hashedFile: string) {
    const hashedBuffer = await TextService.hashing(file)
    return hashedBuffer === hashedFile
  }

  static async compare(
    passwordInPlainText: string | Buffer,
    hashedPassword: string
  ) {
    return await compare(passwordInPlainText, hashedPassword)
  }

  /**
   * Método para convertir un texto a formato uuid
   * @param text Texto
   * @param namespace Uuid base
   */
  static textToUuid(
    text: string,
    namespace = 'bb5d0ffa-9a4c-4d7c-8fc2-0a7d2220ba45'
  ): string {
    return v5(text, namespace)
  }

  static generateUuid(): string {
    return v4()
  }

  /**
   * Método para generar un texto aleatorio corto de acuerdo a un alfabeto
   * @returns string
   */
  static generateShortRandomText(length = 8): string {
    const nanoid = customAlphabet(
      '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      length
    )
    return nanoid()
  }

  /**
   * Método para generar un texto aleatorio corto
   * @returns string
   */
  static generateNanoId(): string {
    return nanoid()
  }

  static validateLevelPassword(password: string) {
    const result = zxcvbn(password)
    return result.score >= Configurations.SCORE_PASSWORD
  }

  static decodeBase64 = (base64: string) => {
    const text = TextService.atob(base64)
    return decodeURI(text)
  }

  static base64ToString = (a: string) =>
    Buffer.from(a, 'base64').toString('utf-8')

  static timingSafeEqual = (a: string, b: string) =>
    crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))

  static atob = (a: string) => Buffer.from(a, 'base64').toString('ascii')

  static btoa = (b: string) => Buffer.from(b).toString('base64')
}
