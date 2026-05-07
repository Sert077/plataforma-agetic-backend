import { TransferenciaDto } from '@/application/flujo/dto/tranferencia.dto'
import { desencriptar, encriptar } from './encriptacion'

export const crearArchivoPtc = async (
  data: Record<string, any>,
  metadata: Record<string, any>,
  contrasena: string
) => {
  const encryptedBuffer = await encriptar(JSON.stringify(data), contrasena)

  const contenido = {
    metadata,
    data: encryptedBuffer.toString('base64'),
  }

  // Identificador de archivo
  const magicNumberPTC = Buffer.from([0x50, 0x54, 0x43, 0x00]) // "PTC\0"
  const contenidoBuffer = Buffer.from(JSON.stringify(contenido), 'utf-8')

  return Buffer.concat([magicNumberPTC, contenidoBuffer])
}

export const obtenerFlujo = async (
  file: Express.Multer.File,
  contrasena: string
): Promise<TransferenciaDto> => {
  const contenido = file.buffer.toString('utf-8')
  const fileDataString = contenido.substring(4)
  const fileData = JSON.parse(fileDataString)

  const encryptedBuffer = Buffer.from(fileData.data, 'base64')
  const decryptedBuffer = await desencriptar(encryptedBuffer, contrasena)
  const flujo = JSON.parse(decryptedBuffer.toString('utf-8'))

  return { flujo, metadata: fileData.metadata }
}
