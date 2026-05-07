import { BadRequestException, Injectable } from '@nestjs/common'
import * as Forge from 'node-forge'
import {
  CifradoResponse,
  DatDto,
  DatDtoResponse,
  RefDto,
} from '../dtos/cifrado.dto'

@Injectable()
export class CifradorHibridoService {
  firmar(privateKeyPem: string, objeto: any): string {
    const pki = Forge.pki
    const privateKey = pki.privateKeyFromPem(privateKeyPem)
    const md = Forge.md.sha256.create()
    md.update(JSON.stringify(objeto), 'utf8')
    const signature = privateKey.sign(md)
    return Forge.util.encode64(signature)
  }

  verificar(publicKeyPem: string, objeto: any, firma: string): boolean {
    try {
      const pki = Forge.pki
      const publicKey = pki.publicKeyFromPem(publicKeyPem)

      const md = Forge.md.sha256.create()
      md.update(JSON.stringify(objeto), 'utf8')

      const signatureBytes = Forge.util.decode64(firma)

      return publicKey.verify(md.digest().bytes(), signatureBytes)
    } catch (error) {
      return false
    }
  }

  private readonly RSA_OAEP_OPTIONS = {
    md: Forge.md.sha256.create(),
    mgf1: {
      md: Forge.md.sha256.create(),
    },
  }

  cifrar(
    datos: string,
    config: {
      ref: RefDto
      publicKeyPem: string
      myPrivateKeyPem: string
    }
  ) {
    try {
      const { ref, publicKeyPem, myPrivateKeyPem } = config

      //Generate key
      const key = Forge.random.getBytesSync(16)

      //Generate iv
      const iv = Forge.random.getBytesSync(16)
      const iv64 = Forge.util.encode64(iv)

      //Cypher datos
      const cipher = Forge.cipher.createCipher('AES-CBC', key)
      cipher.start({ iv: iv })
      cipher.update(Forge.util.createBuffer(datos, 'utf8'))
      cipher.finish()

      const datosEncrypted = cipher.output.getBytes()
      const datosEncrypted64 = Forge.util.encode64(datosEncrypted)

      //Cypher HMAC
      const hmac = Forge.hmac.create()
      hmac.start('sha256', key)
      hmac.update(datosEncrypted)
      const hmacContentBaseHex = hmac.digest().toHex()
      const hmacContentBase64 = Forge.util.encode64(hmacContentBaseHex)

      const pki = Forge.pki
      const publicKey = pki.publicKeyFromPem(publicKeyPem)
      const encryptedAesKey = publicKey.encrypt(
        key,
        'RSA-OAEP',
        this.RSA_OAEP_OPTIONS
      )
      const encryptedAesKey64 = Forge.util.encode64(encryptedAesKey)

      const { dat }: DatDtoResponse = {
        dat: {
          datos: datosEncrypted64,
          llave: `${iv64}:${hmacContentBase64}:${encryptedAesKey64}`,
        },
      }

      const response: CifradoResponse = {
        ref,
        dat,
      }

      const firma = this.firmar(myPrivateKeyPem, response)
      return {
        bodyIop: response,
        firma,
      }
    } catch (e) {
      throw new BadRequestException(
        'Ocurrio un error al cifrar los datos. Verifique que las llaves sean correctas.'
      )
    }
  }

  descifrar(data: DatDto, myPrivateKeyPem: string) {
    try {
      const { datos, llave } = data
      const [iv64, hmacContentBase64, encryptedAesKey64] = llave.split(':')

      const iv = Forge.util.decode64(iv64)
      const hmacRecibido = Forge.util.decode64(hmacContentBase64)
      const hmacRecibidoBytes = Forge.util.hexToBytes(hmacRecibido)
      const encryptedAesKey = Forge.util.decode64(encryptedAesKey64)
      const datosEncrypted = Forge.util.decode64(datos)

      //* Paso 2: Desencriptar la clave AES con tu clave privada
      const pki = Forge.pki
      const privateKey = pki.privateKeyFromPem(myPrivateKeyPem)
      const aesKey = privateKey.decrypt(
        encryptedAesKey,
        'RSA-OAEP',
        this.RSA_OAEP_OPTIONS
      )

      //* Paso 3: Verificar el HMAC
      const hmacCal = Forge.hmac.create()
      hmacCal.start('sha256', aesKey)
      hmacCal.update(datosEncrypted)
      const hmacComputado = hmacCal.digest().getBytes()

      console.log(hmacComputado.length, '---', hmacRecibidoBytes.length)

      let hmacMatch = true
      if (hmacComputado.length !== hmacRecibidoBytes.length) {
        hmacMatch = false
      } else {
        let diff = 0
        for (let i = 0; i < hmacComputado.length; i++) {
          diff |= hmacComputado.charCodeAt(i) ^ hmacRecibidoBytes.charCodeAt(i)
        }
        if (diff !== 0) {
          hmacMatch = false
        }
      }

      if (!hmacMatch) {
        console.error(
          '[RSAService.descifrarHibrido] Fallo en la verificación de integridad (HMAC). El mensaje puede haber sido alterado.'
        )
        throw new Error(
          'Fallo en la verificación de integridad (HMAC). El mensaje puede haber sido alterado.'
        )
      }

      //* Paso 4: Descifrar los datos con AES-CBC
      const decipher = Forge.cipher.createDecipher('AES-CBC', aesKey)
      decipher.start({ iv })
      decipher.update(Forge.util.createBuffer(datosEncrypted))
      const decipherStatus = decipher.finish()

      if (!decipherStatus) {
        return { error: 'No se pudieron descifrar los datos' }
      }

      const datosDescifrados = decipher.output.toString('utf8')

      return datosDescifrados
    } catch (e) {
      throw new BadRequestException(
        'Ocurrio un error al descifrar los datos. Verifique que las llaves sean correctas.'
      )
    }
  }
}
