import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { ConexionService } from './conexion.service'
import {
  ConexionRepository,
  NodoRepository,
  FlujoRepository,
} from '../repository'
import { Messages } from '@/common/constants/response-messages'
import {
  ConexionEstado,
  ConexionTipo,
  FlujoEstado,
  NodoTipo,
} from '../constant'

// 👇 Mock del decorador para evitar errores
jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

// 👇 Mock de Grafo
jest.mock('./grafo', () => {
  return {
    Grafo: jest.fn().mockImplementation(() => ({
      validarConexion: jest.fn(),
      obtenerIdsNodosPosterioresHastaNodoFinal: jest
        .fn()
        .mockResolvedValue(['id1', 'id2']),
      obtenerIdsNodosPosterioresPorCamino: jest.fn().mockReturnValue(['id3']),
    })),
  }
})

describe('ConexionService', () => {
  let service: ConexionService
  let conexionRepository: any
  let nodoRepository: any
  let flujoRepository: any

  beforeEach(async () => {
    conexionRepository = {
      buscarPorId: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      obtenerConexiones: jest.fn(),
      obtenerConexionesPorIds: jest.fn(),
      obtenerConexionesDeUnNodo: jest.fn(),
    }
    nodoRepository = {
      buscarPorId: jest.fn(),
      buscarPorIdFlujo: jest.fn(),
      actualizarIds: jest.fn(),
      actualizar: jest.fn(),
      runTransaction: jest.fn().mockImplementation((op) => op({})),
    }
    flujoRepository = {
      buscarPorIdFlujo: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConexionService,
        { provide: ConexionRepository, useValue: conexionRepository },
        { provide: NodoRepository, useValue: nodoRepository },
        { provide: FlujoRepository, useValue: flujoRepository },
      ],
    }).compile()

    service = module.get<ConexionService>(ConexionService)
  })

  it('buscarPorId debe devolver conexion si existe', async () => {
    conexionRepository.buscarPorId.mockResolvedValue({ id: 'c1' })
    const result = await service.buscarPorId('c1')
    expect(result).toEqual({ id: 'c1' })
  })

  it('buscarPorId debe lanzar NotFoundException si no existe', async () => {
    conexionRepository.buscarPorId.mockResolvedValue(null)
    await expect(service.buscarPorId('c1')).rejects.toThrow(
      new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    )
  })

  it('crear debe lanzar error si nodo origen no existe', async () => {
    nodoRepository.buscarPorId.mockResolvedValueOnce(null)
    await expect(
      service.crear(
        'n1',
        { destino: 'n2', tipo: ConexionTipo.CONTINUAR },
        'user'
      )
    ).rejects.toThrow(NotFoundException)
  })

  it('crear debe lanzar error si nodo destino no existe', async () => {
    nodoRepository.buscarPorId.mockResolvedValueOnce({
      id: 'n1',
      idFlujo: 'f1',
    })
    nodoRepository.buscarPorId.mockResolvedValueOnce(null)
    await expect(
      service.crear(
        'n1',
        { destino: 'n2', tipo: ConexionTipo.CONTINUAR },
        'user'
      )
    ).rejects.toThrow(NotFoundException)
  })

  it('crear debe lanzar error si nodo destino es el mismo que el origen', async () => {
    nodoRepository.buscarPorId
      .mockResolvedValueOnce({ id: 'n1', idFlujo: 'f1' })
      .mockResolvedValueOnce({ id: 'n1', idFlujo: 'f1' })
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    await expect(
      service.crear(
        'n1',
        { destino: 'n1', tipo: ConexionTipo.CONTINUAR },
        'user'
      )
    ).rejects.toThrow(Messages.EXCEPTION_CONEXION_MISMO_NODO)
  })

  it('crear debe crear conexion correctamente', async () => {
    nodoRepository.buscarPorId
      .mockResolvedValueOnce({ id: 'n1', idFlujo: 'f1' }) // origen
      .mockResolvedValueOnce({ id: 'n2', idFlujo: 'f1', tipo: NodoTipo.FORM }) // destino
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    nodoRepository.buscarPorIdFlujo.mockResolvedValue([
      { id: 'n1' },
      { id: 'n2' },
    ])
    conexionRepository.obtenerConexionesPorIds.mockResolvedValue([])
    conexionRepository.crear.mockResolvedValue({ id: 'cx1' })

    const result = await service.crear(
      'n1',
      { destino: 'n2', tipo: ConexionTipo.CONTINUAR },
      'user'
    )
    expect(result).toEqual({ id: 'cx1' })
    expect(conexionRepository.crear).toHaveBeenCalled()
    expect(nodoRepository.actualizarIds).toHaveBeenCalled()
  })

  it('crear debe crear conexion por camino OBSERVAR correctamente', async () => {
    nodoRepository.buscarPorId
      .mockResolvedValueOnce({
        id: 'n1',
        idFlujo: 'f1',
        camino: ConexionTipo.OBSERVAR,
      }) // origen
      .mockResolvedValueOnce({ id: 'n2', idFlujo: 'f1', tipo: NodoTipo.FORM }) // destino
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    nodoRepository.buscarPorIdFlujo.mockResolvedValue([
      { id: 'n1' },
      { id: 'n2' },
    ])
    conexionRepository.obtenerConexionesPorIds.mockResolvedValue([])
    conexionRepository.crear.mockResolvedValue({ id: 'cx1' })

    const result = await service.crear(
      'n1',
      { destino: 'n2', tipo: ConexionTipo.OBSERVAR },
      'user'
    )
    expect(result).toEqual({ id: 'cx1' })
    expect(conexionRepository.crear).toHaveBeenCalled()
    expect(nodoRepository.actualizarIds).toHaveBeenCalled()
  })

  it('crear debe crear conexion por camino RECHAZAR correctamente', async () => {
    nodoRepository.buscarPorId
      .mockResolvedValueOnce({ id: 'n1', idFlujo: 'f1' }) // origen
      .mockResolvedValueOnce({ id: 'n2', idFlujo: 'f1', tipo: NodoTipo.FORM }) // destino
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    nodoRepository.buscarPorIdFlujo.mockResolvedValue([
      { id: 'n1' },
      { id: 'n2' },
    ])
    conexionRepository.obtenerConexionesPorIds.mockResolvedValue([])
    conexionRepository.crear.mockResolvedValue({ id: 'cx1' })

    const result = await service.crear(
      'n1',
      { destino: 'n2', tipo: ConexionTipo.RECHAZAR },
      'user'
    )
    expect(result).toEqual({ id: 'cx1' })
    expect(conexionRepository.crear).toHaveBeenCalled()
    expect(nodoRepository.actualizarIds).toHaveBeenCalled()
  })

  it('clonar debe devolver id conexion', async () => {
    conexionRepository.crear.mockResolvedValue({ id: 'cx2' })
    const result = await service.clonar(
      'n1',
      { destino: 'n2', tipo: ConexionTipo.CONTINUAR },
      'user'
    )
    expect(result).toEqual({ id: 'cx2' })
  })

  it('validarConexionesOrigen debe lanzar si hay demasiadas conexiones', async () => {
    conexionRepository.obtenerConexiones.mockResolvedValue([
      { idNodo: 'n1' },
      { idNodo: 'n1' },
    ])
    await expect(
      service.validarConexionesOrigen('n1', 'CONTINUAR', 2)
    ).rejects.toThrow(NotFoundException)
  })

  it('validarConexionesOrigen no debe lanzar si no hay conexiones', async () => {
    conexionRepository.obtenerConexiones.mockResolvedValue([])
    const result = await service.validarConexionesOrigen('n1', 'CONTINUAR', 2)
    expect(result).toBeUndefined()
  })

  it('validarConexionesFlujoInicio debe retornar true si encuentra nodo INICIO', async () => {
    conexionRepository.obtenerConexiones.mockResolvedValue([{ idNodo: 'n2' }])
    nodoRepository.buscarPorId.mockResolvedValue({
      id: 'n2',
      tipo: NodoTipo.INICIO,
    })
    const result = await service.validarConexionesFlujoInicio({
      id: 'n1',
    } as any)
    expect(result).toBe(true)
  })

  it('validarConexionesFlujoInicio debe retornar false si no se válida conexiones', async () => {
    conexionRepository.obtenerConexiones.mockResolvedValue([{ idNodo: 'n2' }])
    nodoRepository.buscarPorId.mockResolvedValue({
      id: 'n2',
      tipo: NodoTipo.FORM,
    })
    const result = await service.validarConexionesFlujoInicio({
      id: 'n1',
    } as any)
    expect(result).toBe(false)
  })

  it('validarConexionesFlujoInicio debería lanzar una excepción si no encuentra nodo', async () => {
    conexionRepository.obtenerConexiones.mockResolvedValue([{ idNodo: 'n2' }])
    nodoRepository.buscarPorId.mockResolvedValue(null)
    await expect(
      service.validarConexionesFlujoInicio({
        id: 'n1',
      } as any)
    ).rejects.toThrow(Messages.EXCEPTION_NOT_FOUND)
  })

  it('inactivar debe actualizar conexion y limpiar caminos', async () => {
    ;(service as any).armarGrafo = jest.fn().mockResolvedValue({
      obtenerIdsNodosPosterioresPorCamino: jest.fn().mockReturnValue([]),
    })

    const conexion = {
      id: 'c1',
      nodo: { idFlujo: 'f1' },
      destino: 'n2',
      idNodo: 'n1',
      tipo: 'RECHAZAR',
    }
    conexionRepository.buscarPorId.mockResolvedValue(conexion)
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    nodoRepository.buscarPorId
      .mockResolvedValueOnce({ id: 'n2', idFlujo: 'f1' }) // destino
      .mockResolvedValueOnce({ id: 'n1', idFlujo: 'f1', camino: 'RECHAZAR' }) // origen
    conexionRepository.obtenerConexiones.mockResolvedValue([])
    conexionRepository.obtenerConexionesPorIds.mockResolvedValue([])
    conexionRepository.obtenerConexionesDeUnNodo.mockResolvedValue([])
    conexionRepository.actualizar.mockResolvedValue(true)
    nodoRepository.actualizar.mockResolvedValue(true)

    const result = await service.inactivar('c1', 'user')

    expect(result).toEqual({ id: 'c1', estado: ConexionEstado.INACTIVE })
    expect(conexionRepository.actualizar).toHaveBeenCalled()
  })

  it('inactivar debe lanzar una excepción si no encuentra la conexión destino', async () => {
    const conexion = {
      id: 'c1',
      nodo: { idFlujo: 'f1' },
      destino: 'n2',
      idNodo: 'n1',
      tipo: 'RECHAZAR',
    }
    conexionRepository.buscarPorId.mockResolvedValue(conexion)
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    nodoRepository.buscarPorId.mockResolvedValueOnce(null) // destino

    await expect(service.inactivar('c1', 'user')).rejects.toThrow(
      Messages.EXCEPTION_NOT_FOUND
    )
  })

  it('inactivar debe lanzar una excepción si no encuentra la conexión origen', async () => {
    const conexion = {
      id: 'c1',
      nodo: { idFlujo: 'f1' },
      destino: 'n2',
      idNodo: 'n1',
      tipo: 'RECHAZAR',
    }
    conexionRepository.buscarPorId.mockResolvedValue(conexion)
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      estado: FlujoEstado.INACTIVO,
    })
    nodoRepository.buscarPorId
      .mockResolvedValueOnce({ id: 'n2', idFlujo: 'f1' }) // destino
      .mockResolvedValueOnce(null) // origen

    await expect(service.inactivar('c1', 'user')).rejects.toThrow(
      Messages.EXCEPTION_NOT_FOUND
    )
  })

  it('verificarFlujoEditable debe lanzar una excepción si flujo no es editable', async () => {
    flujoRepository.buscarPorIdFlujo.mockResolvedValue({
      id: 'f1',
      estado: FlujoEstado.PUBLICADO,
    })

    await expect(service.verificarFlujoEditable('f1')).rejects.toThrow(
      Messages.NOT_EDITABLE_FLOW
    )
  })

  it('actualizar debe llamar a repositorio', async () => {
    conexionRepository.actualizar.mockResolvedValue(true)
    const result = await service.actualizar(
      'c1',
      { estado: ConexionEstado.ACTIVE } as any,
      'user'
    )
    expect(result).toBe(true)
  })

  it('obtenerConexiones debe llamar al repo', async () => {
    conexionRepository.obtenerConexiones.mockResolvedValue(['c1'])
    const result = await service.obtenerConexiones('n1')
    expect(result).toEqual(['c1'])
  })

  it('obtenerConexionesPorIds debe llamar al repo', async () => {
    conexionRepository.obtenerConexionesPorIds.mockResolvedValue(['c1', 'c2'])
    const result = await service.obtenerConexionesPorIds(['n1'])
    expect(result).toEqual(['c1', 'c2'])
  })

  it('obtenerNodosDestino debe retornar nodos destino', async () => {
    conexionRepository.obtenerConexionesDeUnNodo.mockResolvedValue([
      { destino: 'n2' },
    ])
    nodoRepository.buscarPorId.mockResolvedValue({ id: 'n2' })
    const result = await service.obtenerNodosDestino('n1')
    expect(result).toEqual([{ id: 'n2' }])
  })

  it('crearSinValidacion debe devolver id conexion', async () => {
    conexionRepository.crear.mockResolvedValue({ id: 'cx3' })
    const result = await service.crearSinValidacion(
      'n1',
      { destino: 'n2', tipo: ConexionTipo.CONTINUAR },
      'user'
    )
    expect(result).toEqual({ id: 'cx3' })
  })

  it('armarGrafo debe construir grafo', async () => {
    nodoRepository.buscarPorIdFlujo.mockResolvedValue([{ id: 'n1' }])
    conexionRepository.obtenerConexionesPorIds.mockResolvedValue([
      { idNodo: 'n1', destino: 'n2' },
    ])

    const grafo = await service.armarGrafo('f1')

    expect(grafo).toBeDefined()
    expect(typeof grafo.validarConexion).toBe('function')
    expect(typeof grafo.obtenerIdsNodosPosterioresHastaNodoFinal).toBe(
      'function'
    )
    expect(typeof grafo.obtenerIdsNodosPosterioresPorCamino).toBe('function')
  })

  it('armarGrafo debe lanzar NotFoundException si no hay nodos', async () => {
    nodoRepository.buscarPorIdFlujo.mockResolvedValue([])
    await expect(service.armarGrafo('f1')).rejects.toThrow(NotFoundException)
  })
})
