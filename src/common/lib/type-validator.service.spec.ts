import { TypeValidatorService } from './type-validator.service'
import dayjs from 'dayjs'

describe('TypeValidatorService', () => {
  describe('texto', () => {
    it('debe retornar true si es string', () => {
      expect(TypeValidatorService.texto('hola')).toBe(true)
    })
    it('debe retornar false si no es string', () => {
      expect(TypeValidatorService.texto(123)).toBe(false)
    })
  })

  describe('numerico', () => {
    it('debe retornar true para números válidos', () => {
      expect(TypeValidatorService.numerico(123)).toBe(true)
      expect(TypeValidatorService.numerico('456')).toBe(true)
    })
    it('debe retornar false para strings vacíos o inválidos', () => {
      expect(TypeValidatorService.numerico('')).toBe(false)
      expect(TypeValidatorService.numerico('abc')).toBe(false)
    })
  })

  describe('alfanumerico', () => {
    it('debe retornar true para string alfanumérico', () => {
      expect(TypeValidatorService.alfanumerico('Hola123')).toBe(true)
    })
    it('debe retornar false para caracteres no válidos', () => {
      expect(TypeValidatorService.alfanumerico('<script>')).toBe(false)
    })
  })

  describe('fecha', () => {
    it('debe retornar true para fecha válida en string', () => {
      expect(TypeValidatorService.fecha('2023-05-20')).toBe(true)
    })
    it('debe retornar true para un objeto dayjs válido', () => {
      const d = dayjs('2023-05-20')
      expect(
        TypeValidatorService.fecha({ $isDayjsObject: true, $d: d.toDate() })
      ).toBe(true)
    })
    it('debe retornar false para fecha inválida', () => {
      expect(TypeValidatorService.fecha('fecha-invalida')).toBe(false)
    })
  })

  describe('hora', () => {
    it('debe retornar true para hora válida', () => {
      expect(TypeValidatorService.hora('23:59')).toBe(true)
      expect(TypeValidatorService.hora('12:30:45')).toBe(true)
    })
    it('debe retornar false para hora inválida', () => {
      expect(TypeValidatorService.hora('25:00')).toBe(false)
    })
  })

  describe('email', () => {
    it('debe retornar true para emails válidos', () => {
      expect(TypeValidatorService.email('test@mail.com')).toBe(true)
    })
    it('debe retornar false para emails inválidos', () => {
      expect(TypeValidatorService.email('test@mail')).toBe(false)
    })
  })

  describe('enlace', () => {
    it('debe retornar true para enlaces válidos', () => {
      expect(TypeValidatorService.enlace('http://google.com')).toBe(true)
    })
    it('debe retornar false para enlaces inválidos', () => {
      expect(TypeValidatorService.enlace('nota-url')).toBe(false)
    })
  })

  describe('nroDocumento', () => {
    it('debe retornar true para documentos válidos', () => {
      expect(TypeValidatorService.nroDocumento('123456')).toBe(true)
      expect(TypeValidatorService.nroDocumento('123456-AB')).toBe(true)
    })
    it('debe retornar false para documentos inválidos', () => {
      expect(TypeValidatorService.nroDocumento('12')).toBe(false)
    })
  })

  describe('personalizado', () => {
    it('debe retornar true si cumple la expresión regular', () => {
      expect(TypeValidatorService.personalizado('abc', '^abc$')).toBe(true)
    })
    it('debe retornar false si no cumple', () => {
      expect(TypeValidatorService.personalizado('xyz', '^abc$')).toBe(false)
    })
    it('debe retornar false si la expresión es inválida', () => {
      expect(TypeValidatorService.personalizado('abc', '[invalid-regex')).toBe(
        false
      )
    })
  })

  describe('check', () => {
    it('debe retornar true para valores booleanos y equivalentes', () => {
      expect(TypeValidatorService.check(true)).toBe(true)
      expect(TypeValidatorService.check('false')).toBe(true)
      expect(TypeValidatorService.check(1)).toBe(true)
    })
    it('debe retornar false para otros valores', () => {
      expect(TypeValidatorService.check('invalid')).toBe(false)
    })
  })

  describe('maxMin', () => {
    it('debe retornar true si el valor cumple con la longitud', () => {
      const validacion = { tipo: 'texto', maximo: 5, minimo: 2 }
      expect(TypeValidatorService.maxMin(validacion, 'abcd')).toBe(true)
    })
    it('debe retornar false si el valor no cumple con la longitud', () => {
      const validacion = { tipo: 'texto', maximo: 5, minimo: 2 }
      expect(TypeValidatorService.maxMin(validacion, 'a')).toBe(false)
    })
  })

  describe('booleano', () => {
    it('debe retornar true para valores booleanos y equivalentes', () => {
      expect(TypeValidatorService.booleano(true)).toBe(true)
      expect(TypeValidatorService.booleano('false')).toBe(true)
    })
    it('debe retornar false para otros valores', () => {
      expect(TypeValidatorService.booleano('invalid')).toBe(false)
    })
  })
})
