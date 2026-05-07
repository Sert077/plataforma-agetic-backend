import { Test, TestingModule } from '@nestjs/testing'
import { NodoCertificadoStrategy } from './nodo-certificado.strategy'
import { NodoRepository } from '../repository'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { NodoDto } from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'

jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('NodoCertificadoStrategy', () => {
  let strategy: NodoCertificadoStrategy
  let nodoRepository: any
  let formularioService: any
  let credencialService: any
  let grupoService: any

  beforeEach(async () => {
    nodoRepository = {
      crear: jest.fn(),
      actualizar: jest.fn(),
    }
    formularioService = { obtenerAtributosPorId: jest.fn() }
    credencialService = { obtenerCredencialPorIdYEntidad: jest.fn() }
    grupoService = { buscarPorId: jest.fn() }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NodoCertificadoStrategy,
        { provide: NodoRepository, useValue: nodoRepository },
        { provide: FormularioService, useValue: formularioService },
        { provide: CredencialService, useValue: credencialService },
        { provide: GrupoService, useValue: grupoService },
      ],
    }).compile()

    strategy = module.get<NodoCertificadoStrategy>(NodoCertificadoStrategy)
  })

  describe('crear', () => {
    it('debe crear nodo y devolver id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' })
      const result = await strategy.crear(
        'f1',
        { nombre: 'test' } as NodoDto,
        'user'
      )
      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'test', idFlujo: 'f1' },
        'user',
        undefined
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar nodo y devolver id', async () => {
      nodoRepository.actualizar.mockResolvedValue(true)
      const dto = {
        nombre: 'nuevo',
        descripcion: 'desc',
        posicion: 1,
        configuracion: { a: 1 },
        idRecurso: 'r1',
      }
      const sesion = { usuarioAuditoria: 'user' }
      const result = await strategy.actualizar('n1', dto as any, sesion as any)
      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.actualizar).toHaveBeenCalled()
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver nodo con formulario, credencial y grupo', async () => {
      const nodo = {
        id: 'n1',
        nombre: 'Nodo Cert',
        descripcion: 'desc',
        tipo: 'CERTIFICADO',
        idRecurso: 'form1',
        configuracion: { firma: { certificado: 'cred1', grupo: 'g1' } },
      }

      formularioService.obtenerAtributosPorId.mockResolvedValue({
        id: 'form1',
        nombre: 'Form',
      })
      credencialService.obtenerCredencialPorIdYEntidad.mockResolvedValue({
        id: 'cred1',
        nombre: 'Credencial',
      })
      grupoService.buscarPorId.mockResolvedValue({ id: 'g1', nombre: 'Grupo' })

      const result = await strategy.obtenerNodo(nodo as any, 'ent1')
      expect(result).toEqual({
        id: 'n1',
        nombre: 'Nodo Cert',
        descripcion: 'desc',
        tipo: 'CERTIFICADO',
        configuracion: {
          firma: {
            certificado: { key: 'cred1', value: 'cred1', label: 'Credencial' },
            grupo: { key: 'g1', value: 'g1', label: 'Grupo' },
          },
        },
        recurso: { id: 'form1', nombre: 'Form' },
      })
    })

    it('debe manejar nulls cuando no hay recursos', async () => {
      const nodo = {
        id: 'n2',
        nombre: 'Nodo sin recurso',
        descripcion: 'desc',
        tipo: 'CERTIFICADO',
        idRecurso: null,
        configuracion: {},
      } as Nodo

      const result = await strategy.obtenerNodo(nodo, 'ent1')
      expect(result.recurso).toBeNull()
      expect(result.configuracion.firma).toEqual({
        certificado: null,
        grupo: null,
      })
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver el mismo formato que obtenerNodo', async () => {
      const nodo = {
        id: 'n3',
        nombre: 'Nodo Test',
        descripcion: 'desc',
        tipo: 'CERTIFICADO',
        idRecurso: null,
        configuracion: { firma: {} },
      }

      const result = await strategy.obtenerNodoSinRecurso(nodo as any, 'ent1')
      expect(result.id).toBe('n3')
      expect(result.recurso).toBeNull()
    })
  })
})
