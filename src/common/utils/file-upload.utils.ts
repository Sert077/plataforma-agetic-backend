import {
  BadRequestException,
  PreconditionFailedException,
} from '@nestjs/common'
import { nanoid } from 'nanoid'
import { extname } from 'path'
import { createHash } from 'crypto'
import { Messages } from '../constants/response-messages'
import { PDFDocument } from 'pdf-lib'

export const pdfFileFilter = (req, file, callback) => {
  if (!file.originalname.match(/\.(pdf|PDF)$/)) {
    return callback(
      new PreconditionFailedException('Solo archivos PDF son permitidos'),
      false
    )
  }
  callback(null, true)
}

export const imageFileFilter = (req, file, callback) => {
  if (!file.originalname.match(/\.(jpg|JPG|jpeg|JPEG|png|PNG)$/)) {
    return callback(
      new PreconditionFailedException('Solo imágenes son permitidos'),
      false
    )
  }
  callback(null, true)
}

export const editFileName = (req, file, callback) => {
  // eslint-disable-next-line no-useless-escape
  const caracteresEspeciales = /[&\/\\#,;+()$~%'":*?¿<>{}¬!¡´`^|]|\[|\]/g
  const cadenaUnicode = /[\u0300-\u036f]/g
  let name = file.originalname.replace(caracteresEspeciales, '')
  name = name.normalize('NFD').replace(cadenaUnicode, '')
  name = name.replace(/ /g, '_')
  name = name.split('.')[0]
  const fileExtName = extname(file.originalname)
  const randomName = nanoid()
  callback(null, `${name}-${randomName}${fileExtName}`)
}

export const randomFileName = (req, file, callback) => {
  const fileExtName = extname(file.originalname)
  const randomName = nanoid()
  callback(null, `${randomName}${fileExtName}`)
}

export const sha256 = (base64) => {
  return createHash('sha256').update(base64).digest('hex')
}

export const sha512 = (base64) => {
  return createHash('sha512').update(base64).digest('hex')
}

export const analyzePdfForJavaScript = async (
  bufferedFiles: any
): Promise<boolean> => {
  try {
    for (const bufferedFile of bufferedFiles) {
      const extension = extname(bufferedFile.originalname || '').toLowerCase()
      if (extension !== '.pdf') continue
      const pdfDoc = await PDFDocument.load(bufferedFile.buffer as Uint8Array, {
        ignoreEncryption: true,
      })

      const objects = pdfDoc.context.enumerateIndirectObjects()

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      for (const [_, object] of objects) {
        const objectString = object.toString()
        const hasJS =
          /\/JS(\s|>|\/|\[)/.test(objectString) ||
          /\/JavaScript(\s|>|\/|\[)/.test(objectString)

        if (hasJS) {
          throw new BadRequestException(Messages.PDF_CONTAINS_SCRIPT)
        }
      }
    }
    return true
  } catch (error) {
    console.error('Error analyzing PDF:', error)
    throw new BadRequestException(Messages.PDF_CONTAINS_SCRIPT)
  }
}
