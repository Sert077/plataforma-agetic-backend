import { PreconditionFailedException } from '@nestjs/common'
import { ValidarFormularioService } from './validar-formulario.service'
import { EvaluadorExpresionService } from './evaluador-expresion.service'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { TipoCampo, TipoComponente, TipoValidacion } from '../constants'
import { DataIntegrity } from './validacion/util/integridad-datos'
import { RulesValidator } from '@/common/validation/formulario/RulesValidator'

jest.mock('./validacion/util/integridad-datos')
jest.mock('@/common/validation/formulario/RulesValidator')

describe('ValidarFormularioService', () => {
  let service: ValidarFormularioService
  let evaluadorExpresionService: jest.Mocked<EvaluadorExpresionService>
  let iopService: jest.Mocked<IOPService>

  beforeEach(() => {
    evaluadorExpresionService = {
      evaluarExpresion: jest.fn().mockReturnValue({ evaluacion: true }),
    } as any

    iopService = {
      obtenerPorId: jest.fn(),
    } as any

    service = new ValidarFormularioService(
      evaluadorExpresionService,
      iopService
    )

    jest.clearAllMocks()
  })

  describe('validarReglas', () => {
    it('lanza PreconditionFailedException si hay errores', async () => {
      const formulario: any = { cuerpo: { componentes: [] } }
      jest
        .spyOn<any, any>(service as any, 'validarComponentes')
        .mockResolvedValue(['Error de prueba'])

      await expect(service.validarReglas(formulario, {})).rejects.toThrow(
        PreconditionFailedException
      )
    })

    it('no lanza excepción si todo es válido', async () => {
      const formulario: any = { cuerpo: { componentes: [] } }
      jest
        .spyOn<any, any>(service as any, 'validarComponentes')
        .mockResolvedValue(null)

      await expect(service.validarReglas(formulario, {})).resolves.not.toThrow()
    })
  })

  describe('validarObjeto', () => {
    it('retorna error si no hay valores', async () => {
      const componente: any = { nombre: 'obj1', titulo: 'Objeto1' }
      const result = await (service as any).validarObjeto(componente, {}, {})
      expect(result[0]).toContain('No se encontraron datos.')
    })

    it('retorna error si hay múltiples valores', async () => {
      const componente: any = { nombre: 'obj1', titulo: 'Objeto1' }
      const formDetalle = { obj1: { valores: [{}, {}] } }
      const result = await (service as any).validarObjeto(
        componente,
        formDetalle,
        {}
      )
      expect(result[0]).toContain('Máximo 1 valor.')
    })

    it('valida integridad y retorna error si falla', async () => {
      ;(DataIntegrity.verificarHash as jest.Mock).mockReturnValue(false)
      const componente: any = {
        nombre: 'obj1',
        titulo: 'Objeto1',
        tipo: TipoComponente.OBJETO,
        estructura: [],
        acciones: [],
      }
      const formDetalle = { obj1: { valores: [{}] } }
      const integridad = { obj1: { camposDeshabilitados: {}, hash: 'abc' } }
      const result = await (service as any).validarObjeto(
        componente,
        formDetalle,
        integridad
      )
      expect(result[0]).toContain('Los campos deshabilitados')
    })
  })

  describe('validarTextoEnriquecido', () => {
    it('retorna error si no hay valores', () => {
      const componente: any = { nombre: 'txt', titulo: 'Texto' }
      const result = (service as any).validarTextoEnriquecido(
        componente,
        {},
        {}
      )
      expect(result[0]).toContain('No se encontraron datos.')
    })
  })

  describe('validarCampo', () => {
    it('marca error si es requerido y está vacío', () => {
      ;(RulesValidator.validate as jest.Mock).mockReturnValue([
        'Este campo es requerido',
      ])
      const campo: any = {
        nombre: 'campo1',
        tipo: TipoCampo.TEXTO,
        requerido: true,
        validacion: { tipo: TipoValidacion.TEXTO },
      }
      const result = (service as any).validarCampo(campo, '')
      expect(result[0]).toContain('Este campo es requerido')
    })
  })

  describe('validarCampoSeleccion', () => {
    it('marca error si el valor no está en opciones', () => {
      ;(RulesValidator.validate as jest.Mock).mockImplementation(
        (_valor, rules) => {
          return [rules.validate()]
        }
      )
      const campo: any = {
        nombre: 'sel1',
        tipo: TipoCampo.SELECCION,
        requerido: true,
        seleccionConfig: {
          multiple: false,
          opciones: [{ nombre: 'opt1', titulo: 'Opcion1' }],
          fuenteDatos: 'estatico',
        },
      }
      const result = (service as any).validarCampoSeleccion(
        campo,
        'otro',
        false
      )
      expect(result[0]).toContain('Los valores permitidos')
    })
  })

  describe('validarCampoArchivo', () => {
    it('retorna error si no son UUIDs válidos', () => {
      ;(RulesValidator.validate as jest.Mock).mockImplementation(
        (_valor, rules) => {
          return [rules.validate()]
        }
      )
      const campo: any = {
        nombre: 'arch1',
        tipo: TipoCampo.ARCHIVO,
        requerido: true,
      }
      const result = (service as any).validarCampoArchivo(
        campo,
        ['not-uuid'],
        false
      )
      expect(result[0]).toContain('Los identificadores deben ser de tipo UUID')
    })
  })

  describe('validarIntegridadAccion', () => {
    it('retorna error si DataIntegrity.verifyHash falla', async () => {
      iopService.obtenerPorId.mockResolvedValue({
        entrada: { hash: 'hash' },
      } as any)
      ;(DataIntegrity.verifyHash as jest.Mock).mockReturnValue(false)

      const componente: any = {
        nombre: 'obj',
        titulo: 'Objeto1',
        acciones: [{ nombre: 'accion1', titulo: 'Accion1' }],
      }
      const datos = { acciones: { accion1: 'id123' } }

      const result = await (service as any).validarIntegridadAccion(
        componente,
        datos
      )
      expect(result[0]).toContain('Los campos contrastados fueron modificados')
    })
  })
})
