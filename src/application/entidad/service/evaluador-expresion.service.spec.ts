import { EvaluadorExpresionService } from './evaluador-expresion.service'
import { NotAcceptableException, NotFoundException } from '@nestjs/common'
import { Operacion } from '@/application/flujo/constant'
import { funcionesTransformacion } from '../util/funcionesTransformacion'

describe('EvaluadorExpresionService', () => {
  let service: EvaluadorExpresionService

  beforeEach(() => {
    service = new EvaluadorExpresionService()
    funcionesTransformacion['uppercase'] = (val: string) => val.toUpperCase()
  })

  describe('validarScope', () => {
    it('debe devolver valido true con tipos correctos', () => {
      const scope = { a: 1, b: 'text', c: true }
      expect(service.validarScope(scope)).toEqual({ valido: true })
    })

    it('debe devolver valido false con tipo inválido', () => {
      const scope = { a: {} }
      const result = service.validarScope(scope)
      expect(result.valido).toBe(false)
      expect(result.mensaje).toContain('variable "a"')
    })
  })

  describe('validarExpresion', () => {
    it('expresión simple válida', () => {
      const result = service.validarExpresion('1 + 1')
      expect(result.valido).toBe(true)
    })

    it('expresión con función permitida', () => {
      const result = service.validarExpresion('concat("a","b")')
      expect(result.valido).toBe(true)
    })

    it('expresión con función prohibida', () => {
      const result = service.validarExpresion('sqrt(4)')
      expect(result.valido).toBe(false)
      expect(result.mensaje).toContain('No se permiten funciones')
    })
  })

  describe('evaluarExpresion', () => {
    it('evalúa correctamente', () => {
      const result = service.evaluarExpresion('a + 2', { a: 3 })
      expect(result).toEqual({ valido: true, evaluacion: 5 })
    })

    it('devuelve error con scope inválido', () => {
      const result = service.evaluarExpresion('a + 1', { a: {} })
      expect(result.valido).toBe(false)
      expect(result.evaluacion).toBe(false)
    })
  })

  describe('evaluarSalidaDatos', () => {
    it('asigna variable según expresión', () => {
      const salidas = [
        {
          variable: 'resultado',
          expresiones: [{ expresion: 'a > 5', valor: 'OK' }],
        },
      ]
      const result = service.evaluarSalidaDatos(salidas as any, { a: 10 })
      expect(result).toEqual({ resultado: 'OK' })
    })

    it('lanza error si ninguna salida es válida', () => {
      const salidas = [
        {
          variable: 'resultado',
          expresiones: [{ expresion: 'a > 5', valor: 'OK' }],
        },
      ]
      expect(() =>
        service.evaluarSalidaDatos(salidas as any, { a: 1 })
      ).toThrow(NotAcceptableException)
    })
  })

  describe('evaluarCompuertas', () => {
    it('devuelve compuerta que cumple condición', () => {
      const compuertas = [{ expresion: 'a > 5' }, { expresion: 'a < 3' }] as any
      const result = service.evaluarCompuertas({ a: 10 }, compuertas)
      expect(result).toEqual(compuertas[0])
    })

    it('lanza error si ninguna coincide', () => {
      const compuertas = [{ expresion: 'a > 5' }] as any
      expect(() => service.evaluarCompuertas({ a: 1 }, compuertas)).toThrow(
        NotAcceptableException
      )
    })
  })

  describe('evaluarLista', () => {
    const lista = [
      { valor: 1, texto: 'hola' },
      { valor: 10, texto: 'mundo' },
    ]

    it('FILTRAR devuelve lista filtrada', () => {
      const result = service.evaluarLista(
        { lista, operacion: Operacion.FILTRAR, expresion: 'valor > 5' } as any,
        {}
      )
      expect(result.total).toBe(1)
      expect(result.filas[0].valor).toBe(10)
    })

    it('BUSCAR devuelve item encontrado', () => {
      const result = service.evaluarLista(
        { lista, operacion: Operacion.BUSCAR, expresion: 'valor == 1' } as any,
        {}
      )
      expect(result.valor).toBe(1)
    })

    it('BUSCAR lanza error si no encuentra', () => {
      expect(() =>
        service.evaluarLista(
          {
            lista,
            operacion: Operacion.BUSCAR,
            expresion: 'valor == 100',
          } as any,
          {}
        )
      ).toThrow(NotFoundException)
    })

    it('FORMATEAR aplica transformaciones', () => {
      const result = service.evaluarLista(
        {
          lista: [{ texto: 'hola' }],
          operacion: Operacion.FORMATEAR,
          expresion: '1 == 1',
          formateoLista: [{ campo: 'texto', funcion: 'uppercase' }],
        } as any,
        {}
      )
      expect(result.filas[0].texto).toBe('HOLA')
    })

    it('lanza error si operación no existe', () => {
      expect(() =>
        service.evaluarLista(
          { lista, operacion: 'INVALIDO', expresion: '1==1' } as any,
          {}
        )
      ).toThrow(NotFoundException)
    })
  })

  describe('tratarDatos', () => {
    it('aplica funciones de transformación', () => {
      const tratamientos = [{ campo: 'texto', funcion: 'uppercase' }] as any
      const result = service.tratarDatos(tratamientos, { texto: 'hola' })
      expect(result.texto).toBe('HOLA')
    })
  })

  describe('esSalidaDatosValida', () => {
    it('true si todas las variables están en response', () => {
      const salidas = [{ variable: 'x' }] as any
      const response = { x: 1 }
      expect(service.esSalidaDatosValida(salidas, response)).toBe(true)
    })

    it('false si falta alguna variable', () => {
      const salidas = [{ variable: 'x' }] as any
      const response = {}
      expect(service.esSalidaDatosValida(salidas, response)).toBe(false)
    })
  })

  describe('evaluarRutas', () => {
    it('devuelve ruta que cumple expresión', () => {
      const rutas = [{ expresion: 'a > 5' }] as any
      const result = service.evaluarRutas(rutas, { a: 10 })
      expect(result).toEqual(rutas[0])
    })

    it('devuelve undefined si ninguna coincide', () => {
      const rutas = [{ expresion: 'a > 5' }] as any
      const result = service.evaluarRutas(rutas, { a: 1 })
      expect(result).toBeUndefined()
    })
  })
})
