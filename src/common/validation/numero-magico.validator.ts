import { FileValidator, NotFoundException } from '@nestjs/common'
import sharp from 'sharp'

export interface NumeroMagicoValidatorOpciones {
  allowedMagicNumbers: string[]
}

export class NumeroMagicoValidator extends FileValidator<NumeroMagicoValidatorOpciones> {
  constructor(opciones: NumeroMagicoValidatorOpciones) {
    super(opciones)
  }

  private mimeToSharpFormat: { [key: string]: keyof sharp.FormatEnum } = {
    'image/jpeg': 'jpeg',
    'image/jpg': 'jpeg',
    'image/png': 'png',
  }

  async isValid(archivo: Express.Multer.File): Promise<boolean> {
    const fileExtension = archivo.mimetype.split('/')[1]
    const format = this.mimeToSharpFormat[archivo.mimetype]

    if (!format) {
      throw new NotFoundException(
        `Formato de archivo no soportado: ${fileExtension}`
      )
    }
    const numeroMagico = archivo.buffer.toString('hex', 0, 4).toUpperCase()
    const esValido = this.validationOptions.allowedMagicNumbers.some(
      (allowedMagicNumber) => numeroMagico.startsWith(allowedMagicNumber)
    )

    if (!esValido) {
      throw new NotFoundException(this.buildErrorMessage(archivo))
    }

    const sanitizedBuffer = await sharp(archivo.buffer)
      .toFormat(format)
      .toBuffer()

    archivo.buffer = sanitizedBuffer

    return true
  }

  buildErrorMessage(file: Express.Multer.File): string {
    return `El ${file.originalname} no coincide con el contenido del formato`
  }
}
