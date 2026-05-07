import { NodoFormularioStrategy } from './nodo-formulario.strategy'
import { TipoAsignacionPermisoEnum } from '../constant'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'

jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('NodoFormularioStrategy', () => {
  let strategy: NodoFormularioStrategy
  let nodoRepository: any
  let asignacionPermisoService: any
  let formularioService: any
  let grupoService: any

  beforeEach(() => {
    nodoRepository = {
      crear: jest.fn(),
      actualizar: jest.fn(),
    }
    asignacionPermisoService = {
      crear: jest.fn(),
      inactivarPorIdNodo: jest.fn(),
      obtenerPorIdNodo: jest.fn(),
    }
    formularioService = {
      obtenerAtributosPorId: jest.fn(),
    }

    grupoService = {}

    strategy = new NodoFormularioStrategy(
      nodoRepository,
      asignacionPermisoService,
      formularioService,
      grupoService
    )
  })

  describe('crear', () => {
    it('debe crear un nodo y devolver su id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' })

      const result = await strategy.crear(
        'f1',
        { nombre: 'form' } as any,
        'user',
        {} as any
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'form', idFlujo: 'f1' },
        'user',
        {}
      )
    })
  })

  describe('actualizar', () => {
    it('debe crear asignacionPermiso si viene en DTO', async () => {
      const dto = {
        nombre: 'form',
        descripcion: 'desc',
        posicion: { x: 0, y: 0 },
        configuracion: { campo: 'valor' },
        asignacionPermisos: { idGrupo: 'g1' },
      }
      const sesion = { usuarioAuditoria: 'user' } as any

      const sanitizarSpy = jest.spyOn(
        SanitizacionJsonService,
        'sanitizarJsonObject'
      )
      sanitizarSpy.mockReturnValue(dto.configuracion)

      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar('n1', dto as any, sesion)

      expect(asignacionPermisoService.crear).toHaveBeenCalledWith(
        {
          ...dto.asignacionPermisos,
          idNodo: 'n1',
          tipo: TipoAsignacionPermisoEnum.TODOS,
        },
        'user',
        undefined
      )
      expect(nodoRepository.actualizar).toHaveBeenCalled()
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe inactivar asignaciones si no viene asignacionPermisos', async () => {
      const dto = {
        nombre: 'form',
        descripcion: 'desc',
        posicion: { x: 0, y: 0 },
        configuracion: {},
      }
      const sesion = { usuarioAuditoria: 'user' } as any

      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar('n1', dto as any, sesion)

      expect(asignacionPermisoService.inactivarPorIdNodo).toHaveBeenCalledWith(
        'n1',
        'user',
        undefined
      )
      expect(nodoRepository.actualizar).toHaveBeenCalled()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver nodo con asignaciones y recurso', async () => {
      const nodo = {
        id: 'n1',
        nombre: 'form',
        descripcion: 'desc',
        tipo: 'FORM',
        configuracion: { campo: 'valor' },
        idRecurso: 'r1',
      } as any

      asignacionPermisoService.obtenerPorIdNodo.mockResolvedValue([
        { id: 'perm1' },
      ])
      formularioService.obtenerAtributosPorId.mockResolvedValue({
        id: 'r1',
        nombre: 'form1',
      })

      const result = await strategy.obtenerNodo(nodo, 'ent1')

      expect(result).toEqual({
        id: 'n1',
        nombre: 'form',
        descripcion: 'desc',
        tipo: 'FORM',
        configuracion: { campo: 'valor' },
        asignacionPermisos: [{ id: 'perm1' }],
        recurso: { id: 'r1', nombre: 'form1' },
      })
    })

    it('debe devolver recurso null si no tiene idRecurso', async () => {
      const nodo = {
        id: 'n1',
        nombre: 'form',
        descripcion: 'desc',
        tipo: 'FORM',
        configuracion: {},
        idRecurso: null,
      } as any

      asignacionPermisoService.obtenerPorIdNodo.mockResolvedValue([
        { id: 'perm1' },
      ])
      formularioService.obtenerAtributosPorId.mockResolvedValue(null)

      const result = await strategy.obtenerNodo(nodo, 'ent1')

      expect(result.recurso).toBeNull()
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe comportarse igual que obtenerNodo', async () => {
      const nodo = {
        id: 'n1',
        nombre: 'form',
        descripcion: 'desc',
        tipo: 'FORM',
        configuracion: { campo: 'valor' },
        idRecurso: 'r1',
      } as any

      asignacionPermisoService.obtenerPorIdNodo.mockResolvedValue([
        { id: 'perm1' },
      ])
      formularioService.obtenerAtributosPorId.mockResolvedValue({
        id: 'r1',
        nombre: 'form1',
      })

      const result = await strategy.obtenerNodoSinRecurso(nodo, 'ent1')

      expect(result).toEqual({
        id: 'n1',
        nombre: 'form',
        descripcion: 'desc',
        tipo: 'FORM',
        configuracion: { campo: 'valor' },
        asignacionPermisos: [{ id: 'perm1' }],
        recurso: { id: 'r1', nombre: 'form1' },
      })
    })
  })
})
