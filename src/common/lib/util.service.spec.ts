import { UtilService } from './util.service'
import { NotFoundException } from '@nestjs/common'
import { validate } from 'class-validator'

// Mock de class-validator.validate
jest.mock('class-validator', () => ({
  validate: jest.fn(),
}))

describe('UtilService', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('buildStatusCheck', () => {
    it('debe devolver la expresión SQL para _estado con valores', () => {
      const items = { ACTIVO: 'ACTIVO', INACTIVO: 'INACTIVO' }
      const result = UtilService.buildStatusCheck(items)
      expect(result).toBe("_estado IN ('ACTIVO','INACTIVO')")
    })
  })

  describe('buildCheck', () => {
    it('debe devolver la expresión SQL para un campo con items', () => {
      const items = { CI: 'CI', PASAPORTE: 'PASAPORTE' }
      const result = UtilService.buildCheck('tipo_documento', items)
      expect(result).toBe("tipo_documento IN ('CI','PASAPORTE')")
    })

    it('debe lanzar error si no se pasan items', () => {
      expect(() => UtilService.buildCheck('campo', {})).toThrowError(
        '[buildCheck] Debe especificarse al menos un item'
      )
    })
  })

  describe('validacionDto', () => {
    it('no debe lanzar excepción si no hay errores de validación', async () => {
      ;(validate as jest.Mock).mockResolvedValueOnce([])
      await expect(UtilService.validacionDto({})).resolves.toBeUndefined()
    })

    it('debe lanzar NotFoundException con errores si hay validaciones fallidas', async () => {
      ;(validate as jest.Mock).mockResolvedValueOnce([
        {
          property: 'nombre',
          constraints: { isNotEmpty: 'El nombre es obligatorio' },
          children: [],
        },
      ])
      await expect(UtilService.validacionDto({})).rejects.toBeInstanceOf(
        NotFoundException
      )
    })

    it('debe incluir errores de children en el mensaje', async () => {
      ;(validate as jest.Mock).mockResolvedValueOnce([
        {
          property: 'padre',
          constraints: null,
          children: [
            {
              property: 'hijo',
              constraints: { isString: 'Debe ser string' },
            },
          ],
        },
      ])
      await expect(UtilService.validacionDto({})).rejects.toThrow(
        /padre -> Debe ser string/
      )
    })
  })

  describe('formatearFechaIso', () => {
    it('debe devolver una fecha en formato ISO en zona America/La_Paz', () => {
      const input = '01/01/2024, 12:00:00'
      const result = UtilService.formatearFechaIso(input)
      expect(result).toMatch(
        /2024-01-01T16:00:00\.000Z|2024-01-01T15:00:00\.000Z/
      )
    })
  })

  describe('formatearFechaFormat', () => {
    it('debe devolver una fecha en el formato solicitado', () => {
      const input = '01/01/2024, 12:00:00'
      const result = UtilService.formatearFechaFormat(input, 'YYYY-MM-DD HH:mm')
      expect(result).toMatch(/2024-01-01 \d{2}:\d{2}/)
    })
  })
})
