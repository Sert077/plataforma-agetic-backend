import { Test, TestingModule } from '@nestjs/testing'
import {
  ConflictException,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'

import { NodoService } from './nodo.service'
import { FlujoRepository, NodoRepository } from '../repository'
import { ConexionService } from './conexion.service'
import { NodoTipo, FlujoEstado, NodoEstado } from '../constant'
import { NodoInicioStrategy } from '../strategy/nodo-inicio-strategy'
import { NodoFinStrategy } from '../strategy/nodo-fin-strategy'
import { NodoFormularioStrategy } from '../strategy/nodo-formulario.strategy'
import { NodoCertificadoStrategy } from '../strategy/nodo-certificado.strategy'
import { NodoCondicionStrategy } from '../strategy/nodo-condicion.strategy'
import { NodoIopStrategy } from '../strategy/nodo-iop.strategy'
import { NodoPpeStrategy } from '../strategy/nodo-ppe.strategy'
import { NodoMensajeriaStrategy } from '../strategy/nodo-mensajeria.strategy'
import { NodoTareaStrategy } from '../strategy/nodo-tarea.strategy'
import { NodoDerivadorStrategy } from '../strategy/nodo-derivador.strategy'
import { NodoIopCifradoStrategy } from '../strategy/nodo-iop-cifrado.strategy'
import { Messages } from '@/common/constants/response-messages'
jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('NodoService', () => {
  let service: NodoService
  let nodoRepository: any
  let flujoRepository: any
  let conexionService: any
  let estrategiaMock: any

  beforeEach(async () => {
    class NodoRepositoryMock {
      constructor() {}
      listar = jest.fn()
      buscarPorId = jest.fn()
      buscarPorCodigo = jest.fn()
      buscarPorIdFlujo = jest.fn()
      obtenerNodoValidadoEntidad = jest.fn()
      obtenerNodoFlujo = jest.fn()
      ObtenerNodoInicio = jest.fn()
      crear = jest.fn()
      actualizar = jest.fn()
      actualizarIds = jest.fn()
      existeNodoTipo = jest.fn()
      runTransaction = jest.fn()
    }
    nodoRepository = new NodoRepositoryMock()
    flujoRepository = {
      buscarPorIdFlujo: jest.fn(),
    }
    conexionService = {
      obtenerConexiones: jest.fn(),
      inactivar: jest.fn(),
    }

    estrategiaMock = {
      crear: jest.fn(),
      actualizar: jest.fn(),
      obtenerNodo: jest.fn(),
      obtenerNodoSinRecurso: jest.fn(),
      validar: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NodoService,
        { provide: NodoRepository, useValue: nodoRepository },
        { provide: FlujoRepository, useValue: flujoRepository },
        { provide: ConexionService, useValue: conexionService },
        { provide: NodoInicioStrategy, useValue: estrategiaMock },
        { provide: NodoFinStrategy, useValue: estrategiaMock },
        { provide: NodoFormularioStrategy, useValue: estrategiaMock },
        { provide: NodoCertificadoStrategy, useValue: estrategiaMock },
        { provide: NodoCondicionStrategy, useValue: estrategiaMock },
        { provide: NodoIopStrategy, useValue: estrategiaMock },
        { provide: NodoPpeStrategy, useValue: estrategiaMock },
        { provide: NodoMensajeriaStrategy, useValue: estrategiaMock },
        { provide: NodoTareaStrategy, useValue: estrategiaMock },
        { provide: NodoDerivadorStrategy, useValue: estrategiaMock },
        { provide: NodoIopCifradoStrategy, useValue: estrategiaMock },
        { provide: 'NodoInicioStrategy', useValue: estrategiaMock },
        { provide: NodoTipo.INICIO, useValue: estrategiaMock },
        { provide: NodoTipo.FIN, useValue: estrategiaMock },
        { provide: NodoTipo.FORM, useValue: estrategiaMock },
        { provide: NodoTipo.CERTIFICADO, useValue: estrategiaMock },
        { provide: NodoTipo.DECISION, useValue: estrategiaMock },
        { provide: NodoTipo.IOP, useValue: estrategiaMock },
        { provide: NodoTipo.PPE, useValue: estrategiaMock },
        { provide: NodoTipo.MENSAJERIA, useValue: estrategiaMock },
        { provide: NodoTipo.TAREA, useValue: estrategiaMock },
        { provide: NodoTipo.DERIVADOR, useValue: estrategiaMock },
        { provide: NodoTipo.IOP_CIFRADO, useValue: estrategiaMock },
      ],
    }).compile()

    service = module.get<NodoService>(NodoService)
  })

  describe('buscarPorId', () => {
    it('debe devolver nodo si existe', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({ id: 'n1' })
      const result = await service.buscarPorId('n1')
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe lanzar NotFoundException si nodo no existe', async () => {
      nodoRepository.buscarPorId.mockResolvedValue(null)
      await expect(service.buscarPorId('n1')).rejects.toThrow(NotFoundException)
    })
  })

  describe('crear', () => {
    it('debe crear nodo usando estrategia', async () => {
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.INACTIVO,
      })
      estrategiaMock.crear.mockResolvedValue({ id: 'n1' })

      const result = await service.crear(
        'f1',
        { tipo: NodoTipo.FORM, nombre: 'test' } as any,
        'user'
      )

      expect(result.id).toEqual('n1')
      expect(estrategiaMock.crear).toHaveBeenCalled()
    })

    it('debe lanzar PreconditionFailedException si no hay estrategia', async () => {
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.INACTIVO,
      })

      await expect(
        service.crear('f1', { tipo: 'DESCONOCIDO' } as any, 'user')
      ).rejects.toThrow(PreconditionFailedException)
    })

    it('debe lanzar ConflictException si flujo no es editable', async () => {
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.BORRADO,
      })

      await expect(
        service.crear('f1', { tipo: NodoTipo.FORM } as any, 'user')
      ).rejects.toThrow(ConflictException)
    })
  })

  describe('actualizar', () => {
    it('Debe lanzar PreconditionFailedException si no hay estrategia', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({
        id: 'n1',
        idFlujo: 'f1',
      })
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.INACTIVO,
      })
      await expect(
        service.actualizar('f1', {} as any, {} as any)
      ).rejects.toThrow(Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA)
    })

    it('debe actualizar nodo con estrategia', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({
        id: 'n1',
        tipo: NodoTipo.FORM,
        idFlujo: 'f1',
      })
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.INACTIVO,
      })
      estrategiaMock.actualizar.mockResolvedValue({
        id: 'n1',
        nombre: 'updated',
      })
      estrategiaMock.validar.mockResolvedValue(true)
      const result = await service.actualizar('n1', { nombre: 'updated' }, {
        idEntidad: 'e1',
        usuarioAuditoria: 'user',
      } as any)
      expect(result).toEqual({ id: 'n1', nombre: 'updated' })
    })
  })

  describe('inactivar', () => {
    it('debe inactivar nodo y conexiones', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({ id: 'n1', idFlujo: 'f1' })
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.INACTIVO,
      })
      conexionService.obtenerConexiones.mockResolvedValue([{ id: 'c1' }])
      conexionService.inactivar.mockResolvedValue(true)
      nodoRepository.actualizar.mockResolvedValue(true)

      const result = await service.inactivar('n1', 'user')
      expect(result).toEqual({ id: 'n1' })
      expect(conexionService.inactivar).toHaveBeenCalledWith(
        'c1',
        'user',
        undefined
      )
      expect(nodoRepository.actualizar).toHaveBeenCalledWith(
        'n1',
        { estado: NodoEstado.INACTIVE },
        'user',
        undefined
      )
    })
  })

  describe('obtenerNodo', () => {
    it('Debe lanzar PreconditionFailedException si no hay estrategia', async () => {
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({
        id: 'n1',
      })
      await expect(service.obtenerNodo('e1', 'n1')).rejects.toThrow(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    })

    it('debe devolver configuracion desde estrategia', async () => {
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({
        id: 'n1',
        tipo: NodoTipo.FORM,
      })
      estrategiaMock.obtenerNodo.mockResolvedValue({ id: 'n1', config: true })

      const result = await service.obtenerNodo('e1', 'n1')
      expect(result).toEqual({ id: 'n1', config: true })
    })
  })

  describe('obtenerNodoInicioDeUnFlujo', () => {
    it('debe devolver nodo inicio', async () => {
      nodoRepository.ObtenerNodoInicio.mockResolvedValue({ id: 'nInicio' })
      const result = await service.obtenerNodoInicioDeUnFlujo('f1')
      expect(result).toEqual({ id: 'nInicio' })
    })

    it('debe lanzar NotFoundException si no hay nodo inicio', async () => {
      nodoRepository.ObtenerNodoInicio.mockResolvedValue(null)
      await expect(service.obtenerNodoInicioDeUnFlujo('f1')).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('crearNodo', () => {
    it('debe crear nodo en repositorio', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n99' })
      const result = await service.crearNodo({ nombre: 'test' } as any, 'user')
      expect(result).toEqual({ id: 'n99' })
    })
  })

  describe('evaluarNodoSiguiente', () => {
    it('debe devolver true si grupos coinciden', () => {
      const nodo = {
        asignacionesPermisos: [{ idGrupo: 'g1' }],
        conexiones: [
          { idNodo: 'n2', nodo: { asignacionesPermisos: [{ idGrupo: 'g1' }] } },
        ],
      } as any
      const result = service.evaluarNodoSiguiente(nodo, 'n2')
      expect(result).toBe(true)
    })

    it('debe devolver false si no existe conexion', () => {
      const nodo = {
        asignacionesPermisos: [{ idGrupo: 'g1' }],
        conexiones: [],
      } as any
      const result = service.evaluarNodoSiguiente(nodo, 'n2')
      expect(result).toBe(false)
    })
  })

  describe('buscarPorCodigo', () => {
    it('debe devolver nodo si existe', async () => {
      nodoRepository.buscarPorCodigo.mockResolvedValue({ id: 'n1' })
      const result = await service.buscarPorCodigo('n1')
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe lanzar NotFoundException si nodo no existe', async () => {
      nodoRepository.buscarPorCodigo.mockResolvedValue(null)
      await expect(service.buscarPorCodigo('n1')).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('buscarPorIdFlujo', () => {
    it('debe devolver nodos si existen por flujo', async () => {
      nodoRepository.buscarPorIdFlujo.mockResolvedValue([{ id: 'n1' }])
      const result = await service.buscarPorIdFlujo('f1')
      expect(result).toEqual([{ id: 'n1' }])
    })
  })

  describe('listar', () => {
    it('Listar nodos por id flujo y entidad', async () => {
      nodoRepository.listar.mockResolvedValue([{ id: 'n1' }])
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({
        id: 'n1',
        tipo: NodoTipo.FORM,
        posicion: {
          x: 0,
          y: 0,
        },
        conexiones: [{ id: 'c1' }],
      })
      const result = await service.listar('ent1', 'f1')
      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
    })
  })

  describe('clonar', () => {
    it('Debe lanzar PreconditionFailedException si no hay estrategia', async () => {
      await expect(service.clonar('f1', {} as any, 'user')).rejects.toThrow(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    })

    it('Debe clonar nodo por id flujo', async () => {
      estrategiaMock.crear.mockResolvedValue({ id: 'n1' })

      const result = await service.clonar(
        'f1',
        { tipo: NodoTipo.FORM } as any,
        'user'
      )

      expect(result).toBeDefined()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('obtenerRecurso', () => {
    it('Debe lanzar PreconditionFailedException si no hay estrategia', async () => {
      await expect(service.obtenerRecurso({} as any, 'e1')).rejects.toThrow(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    })

    it('debe devolver recurso desde estrategia', async () => {
      estrategiaMock.obtenerNodo.mockResolvedValue({ id: 'n1' })

      const result = await service.obtenerRecurso(
        { tipo: NodoTipo.FORM } as any,
        'n1'
      )
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('actualizarPosicion', () => {
    it('debe actualizar posicion nodo', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({ id: 'n1' })
      flujoRepository.buscarPorIdFlujo.mockResolvedValue({
        estado: FlujoEstado.INACTIVO,
      })
      nodoRepository.actualizar.mockResolvedValue({ affected: 1 })
      const result = await service.actualizarPosicion(
        'n1',
        { id: 'n1', posicion: { x: 5, y: 0 } } as any,
        'user1'
      )
      expect(result).toBeDefined()
      expect(result).toEqual({ affected: 1 })
    })
  })

  describe('obtenerNodoValidadoEntidad', () => {
    it('Debe lanzar NotFoundException si no existe nodo', async () => {
      await expect(
        service.obtenerNodoValidadoEntidad('n1', 'ent1')
      ).rejects.toThrow(Messages.NOT_FOUND_NODE)
    })

    it('debe obtener nodo validado entidad', async () => {
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({ id: 'n1' })

      const result = await service.obtenerNodoValidadoEntidad('n1', 'ent1')
      expect(result).toBeDefined()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('obtenerNodoConfiguracion', () => {
    it('debe obtener nodo configuracion', async () => {
      nodoRepository.obtenerNodoFlujo.mockResolvedValue({ id: 'n1' })

      const result = await service.obtenerNodoConfiguracion('n1')
      expect(result).toBeDefined()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('obtenerNodoSinRecuros', () => {
    it('Debe lanzar PreconditionFailedException si no hay estrategia', async () => {
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({
        id: 'n1',
      })
      await expect(service.obtenerNodoSinRecuros('e1', 'n1')).rejects.toThrow(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    })

    it('debe obtener nodo configuracion', async () => {
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({
        id: 'n1',
        tipo: NodoTipo.FORM,
      })

      estrategiaMock.obtenerNodoSinRecurso.mockResolvedValue({ id: 'n1' })

      const result = await service.obtenerNodoSinRecuros('e1', 'n1')
      expect(result).toBeDefined()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('listarSinConfiguraciones', () => {
    it('debe obtener nodo sin configuracion', async () => {
      nodoRepository.listar.mockResolvedValue([{ id: 'n1' }])
      nodoRepository.obtenerNodoValidadoEntidad.mockResolvedValue({
        id: 'n1',
        tipo: NodoTipo.FORM,
      })
      const result = await service.listarSinConfiguraciones('e1', 'n1')

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0]).toHaveProperty('id', 'n1')
    })
  })
})
