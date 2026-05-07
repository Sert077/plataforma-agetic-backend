import { SanitizacionJsonService } from './json-sanitizer.service'

describe('SanitizacionJsonService', () => {
  describe('sanitizarString', () => {
    it('debe eliminar etiquetas <script>', () => {
      const input = '<script>alert("hack")</script><b>texto</b>'
      const result = SanitizacionJsonService.sanitizarString(input)
      expect(result).not.toContain('<script>')
      expect(result).toContain('<b>texto</b>')
    })

    it('debe mantener operadores sin espacios', () => {
      const input = 'a  >=   b && c  ==   d'
      const result = SanitizacionJsonService.sanitizarString(input)
      expect(result).toContain('>=')
      expect(result).toContain('==')
      expect(result).not.toContain('  >=   ')
    })

    it('debe devolver texto limpio si no hay etiquetas ni operadores', () => {
      const input = 'Hola Mundo'
      const result = SanitizacionJsonService.sanitizarString(input)
      expect(result).toBe('Hola Mundo')
    })
  })

  describe('sanitizarJsonObject', () => {
    it('debe sanitizar propiedades string dentro de un objeto', () => {
      const input = { name: '<script>malicioso</script>', age: 20 }
      const result = SanitizacionJsonService.sanitizarJsonObject(input)
      expect(result.name).not.toContain('<script>')
      expect(result.age).toBe(20)
    })

    it('debe sanitizar objetos anidados', () => {
      const input = {
        nivel1: {
          nivel2: '<script>alert("hack")</script>',
        },
      }
      const result = SanitizacionJsonService.sanitizarJsonObject(input)
      expect(result.nivel1.nivel2).not.toContain('<script>')
    })

    it('debe retornar el mismo objeto si no hay cadenas', () => {
      const input = { count: 123, activo: true }
      const result = SanitizacionJsonService.sanitizarJsonObject(input)
      expect(result).toEqual(input)
    })

    it('debe manejar valores null sin errores', () => {
      const input = { valor: null }
      const result = SanitizacionJsonService.sanitizarJsonObject(input)
      expect(result.valor).toBeNull()
    })
  })
})
