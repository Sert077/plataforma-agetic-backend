import { FileValidator, UnsupportedMediaTypeException } from '@nestjs/common'

export const NUMEROS_MAGICOS = {
  svg: '3C737667',
  aac: 'FFF1',
  avi: '52494646',
  bmp: '424D',
  doc: 'D0CF11E0',
  xls: 'D0CF11E0',
  ppt: 'D0CF11E0',
  gif: '47494638',
  mp3: '494433',
  mp4: '00000020',
  pdf: '25504446',
  rar: '52617221',
  tar: '7573746172',
  webm: '1A45DFA3',
  zip: '504B0304',
  png: '89504E47',
  jpg: 'FFD8FF',
  jpeg: 'FFD8FF',
  ptc: '50544300',
  ods: '504B0304',
  odp: '504B0304',
  odt: '504B0304',
  docx: '504B0304',
  xlsx: '504B0304',
  pptx: '504B0304',
  lz: '4C5A4950',
  exr: '762F3101',
  ico: '00000100',
  '7z': '377ABCAF',
  blend: '424C454E',
}

export type FileType = keyof typeof NUMEROS_MAGICOS

export interface MagicNumberValidatorOpciones {
  fileTypes: FileType[]
}

export class MagicNumberValidator extends FileValidator<MagicNumberValidatorOpciones> {
  constructor(opciones: MagicNumberValidatorOpciones) {
    super(opciones)
  }

  isValid(archivo: Express.Multer.File): boolean {
    const numeroMagico = archivo.buffer.toString('hex', 0, 4).toUpperCase()

    if (archivo.mimetype === 'text/csv') {
      return true
    }

    const allowedMagicNumbers = this.validationOptions.fileTypes.map(
      (fileType) => NUMEROS_MAGICOS[fileType]
    )

    const esValido = allowedMagicNumbers.some((allowedMagicNumber) =>
      numeroMagico.startsWith(allowedMagicNumber)
    )

    if (!esValido) {
      throw new UnsupportedMediaTypeException(this.buildErrorMessage(archivo))
    }

    return true
  }

  buildErrorMessage(file: Express.Multer.File): string {
    const tiposValidos = this.validationOptions.fileTypes.join(', ')
    return `El archivo ${file.originalname} no tiene un tipo valido. Tipos permitidos: ${tiposValidos}.`
  }
}
