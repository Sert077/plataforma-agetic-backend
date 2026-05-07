export enum MagicNumbersImages {
  '.jpgs' = 'FFD8FFDB', // JPG (sanitizado)
  '.jpg' = 'FFD8FFE0',
  '.jpeg' = 'FFD8FFE1', // Alternativa de JPEG
  '.jpeg1' = 'FFD8FFE2', // Otra alternativa de JPEG
  '.png' = '89504E47',
}
export enum MagicNumbersOtherFormats {
  '.svg' = '3C737667',
  '.aac' = 'FFF1',
  '.avi' = '52494646',
  '.bmp' = '424D',
  '.doc' = 'D0CF11E0',
  '.gif' = '47494638',
  '.mp3' = '494433',
  '.mp4' = '00000020',
  '.pdf' = '25504446',
  '.rar' = '52617221',
  '.tar' = '7573746172',
  '.webm' = '1A45DFA3',
  '.zip' = '504B0304',
}

function createReverseEnum<T extends Record<string, string>>(
  enumObj: T
): ReverseEnum<T> {
  const reverseEnum: Partial<ReverseEnum<T>> = {}

  for (const key in enumObj) {
    if (Object.prototype.hasOwnProperty.call(enumObj, key)) {
      const value = enumObj[key]
      reverseEnum[value as keyof typeof reverseEnum] = key
    }
  }

  return reverseEnum as ReverseEnum<T>
}

export const MimeTypesExtension = createReverseEnum(MagicNumbersImages)

type ReverseEnum<T extends Record<string, string>> = {
  [K in T[keyof T]]: {
    [P in keyof T]: T[P] extends K ? P : never
  }[keyof T]
}

export type AppMagicNumber = `${MagicNumbersImages}`
