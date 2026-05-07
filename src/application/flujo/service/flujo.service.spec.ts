import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException, ConflictException } from '@nestjs/common'
import { FlujoService } from './flujo.service'
import { FlujoRepository, AsignacionPermisoRepository } from '../repository'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { ConexionService } from './conexion.service'
import { GrafoService } from './grafo.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoService } from './nodo.service'
import { ValidacionFlujoService } from '../validation/validacion-flujo.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { FlujoEstado, NodoTipo } from '../constant'
import { Messages } from '@/common/constants/response-messages'
import { TipoFormulario } from '@/application/entidad/constants'

// 👇 Mockeamos el decorador de transacción para que no falle en tests
jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('FlujoService', () => {
  let service: FlujoService
  let flujoRepositorio: any
  let tramiteRepositorio: any
  let conexionService: any
  let grafoService: any
  let formularioService: any
  let nodoService: any
  let validacionFlujoService: any
  let peticionService: any
  let asignacionPermisoRepository: any

  const sesion: SesionEntidadDto = {
    idEntidad: 'ent1',
    usuarioAuditoria: 'user1',
    idRol: 'rol1',
    nombreRol: 'Rol 1',
  }

  beforeEach(async () => {
    flujoRepositorio = {
      listar: jest.fn(),
      buscarPorNombre: jest.fn(),
      crear: jest.fn(),
      buscarPorId: jest.fn(),
      obtenerUltimaVersion: jest.fn(),
      actualizar: jest.fn(),
      runTransaction: jest.fn((op) => op({})),
      obtenerFlujosPublicadosPorIdTramite: jest.fn(),
      existeOperadores: jest.fn(),
      listadoFlujo: jest.fn(),
      buscarPorIdTramite: jest.fn(),
      actualizarParaAuditar: jest.fn(),
      obtenerVersionesFlujo: jest.fn(),
    }
    tramiteRepositorio = { buscarPorIdYEntidad: jest.fn() }
    conexionService = {
      clonar: jest.fn(),
      obtenerConexionesPorIds: jest.fn(),
      buscarPorId: jest.fn(),
      actualizar: jest.fn(),
    }
    grafoService = {
      obtenerNodosAnteriores: jest.fn(),
      obtenerSiguientesNodos: jest.fn(),
      armarGrafoFlujo: jest.fn(),
    }
    formularioService = { obtenerPorId: jest.fn() }
    nodoService = {
      buscarPorId: jest.fn(),
      buscarPorIdFlujo: jest.fn(),
      clonar: jest.fn(),
      obtenerRecurso: jest.fn(),
      actualizarPosicion: jest.fn(),
    }
    validacionFlujoService = { validarFlujo: jest.fn() }
    peticionService = { obtenerPorId: jest.fn() }
    asignacionPermisoRepository = {
      obtenerPorIdNodo: jest.fn(),
      crear: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FlujoService,
        { provide: FlujoRepository, useValue: flujoRepositorio },
        { provide: TramiteRepository, useValue: tramiteRepositorio },
        { provide: ConexionService, useValue: conexionService },
        { provide: GrafoService, useValue: grafoService },
        { provide: FormularioService, useValue: formularioService },
        { provide: NodoService, useValue: nodoService },
        { provide: ValidacionFlujoService, useValue: validacionFlujoService },
        { provide: PeticionService, useValue: peticionService },
        {
          provide: AsignacionPermisoRepository,
          useValue: asignacionPermisoRepository,
        },
      ],
    }).compile()

    service = module.get<FlujoService>(FlujoService)
  })

  it('listar debe devolver flujos', async () => {
    flujoRepositorio.listar.mockResolvedValue(['flujo1'])
    const result = await service.listar({} as any, 'ent1')
    expect(result).toEqual(['flujo1'])
  })

  it('crear debe lanzar NotFoundException si no existe tramite', async () => {
    tramiteRepositorio.buscarPorIdYEntidad.mockResolvedValue(null)
    await expect(
      service.crear({ idTramite: 't1', nombre: 'flujo1' } as any, sesion)
    ).rejects.toThrow(NotFoundException)
  })

  it('crear debe lanzar ConflictException si flujo repetido', async () => {
    tramiteRepositorio.buscarPorIdYEntidad.mockResolvedValue(true)
    flujoRepositorio.buscarPorNombre.mockResolvedValue({ id: 'f1' })
    await expect(
      service.crear({ idTramite: 't1', nombre: 'flujo1' } as any, sesion)
    ).rejects.toThrow(ConflictException)
  })

  it('crear debe crear un flujo nuevo', async () => {
    tramiteRepositorio.buscarPorIdYEntidad.mockResolvedValue(true)
    flujoRepositorio.buscarPorNombre.mockResolvedValue(null)
    flujoRepositorio.crear.mockResolvedValue({ id: 'f1' })
    const result = await service.crear(
      { idTramite: 't1', nombre: 'flujo1', descripcion: 'desc' } as any,
      sesion
    )
    expect(result).toEqual({ id: 'f1' })
    expect(flujoRepositorio.crear).toHaveBeenCalled()
  })

  it('buscarPorId debe lanzar NotFound si no existe flujo', async () => {
    flujoRepositorio.buscarPorId.mockResolvedValue(null)
    await expect(service.buscarPorId('f1', 'ent1')).rejects.toThrow(
      NotFoundException
    )
  })

  it('buscarPorId debe devolver flujo', async () => {
    flujoRepositorio.buscarPorId.mockResolvedValue({ id: 'f1' })
    const result = await service.buscarPorId('f1', 'ent1')
    expect(result).toEqual({ id: 'f1' })
  })

  it('obtenerUltimaVersion sin versiones debe devolver 1.0/1.0', async () => {
    flujoRepositorio.buscarPorId.mockResolvedValue({
      id: 'f1',
      rectificacion: false,
    })
    flujoRepositorio.obtenerUltimaVersion.mockResolvedValue(null)
    const result = await service.obtenerUltimaVersion('t1', 'f1', {
      idEntidad: 'ent1',
      usuarioAuditoria: 'user1',
      idRol: 'rol1',
      nombreRol: 'Rol 1',
    })
    expect(result.siguienteVersion).toEqual({ mayor: '1.0', menor: '1.0' })
  })

  it('obtenerUltimaVersion debe lanzar excepción si no se encuentra el flujo', async () => {
    flujoRepositorio.buscarPorId.mockResolvedValue(null)
    await expect(
      service.obtenerUltimaVersion('t1', 'f1', {
        idEntidad: 'ent1',
        usuarioAuditoria: 'user1',
        idRol: 'rol1',
        nombreRol: 'Rol 1',
      })
    ).rejects.toThrow(Messages.NOT_FOUND_FLOW)
  })

  it('obtenerUltimaVersion con versiones debe devolver 2.0/1.1', async () => {
    flujoRepositorio.buscarPorId.mockResolvedValue({
      id: 'f1',
      rectificacion: false,
    })
    flujoRepositorio.obtenerUltimaVersion.mockResolvedValue({
      versionEntera: 1,
      versionDecimal: 0,
    })
    const result = await service.obtenerUltimaVersion('t1', 'f1', {
      idEntidad: 'ent1',
      usuarioAuditoria: 'user1',
      idRol: 'rol1',
      nombreRol: 'Rol 1',
    })
    expect(result.siguienteVersion).toEqual({ mayor: '2.0', menor: '1.1' })
  })

  it('publicar debe actualizar flujo existente con version', async () => {
    flujoRepositorio.buscarPorId.mockResolvedValue({
      id: 'f1',
      estado: FlujoEstado.INACTIVO,
      rectificacion: false,
      idTramite: 't1',
      versionEntera: 1,
      versionDecimal: 0,
    })
    flujoRepositorio.obtenerFlujosPublicadosPorIdTramite.mockResolvedValue([
      { id: 'f2' },
    ])
    flujoRepositorio.existeOperadores.mockResolvedValue(false)
    flujoRepositorio.actualizar.mockResolvedValue(true)
    const result = await service.publicar(
      'f1',
      { tipoVersion: 'MAYOR' } as any,
      sesion
    )
    expect(result.publicado).toBe(true)
    expect(flujoRepositorio.actualizar).toHaveBeenCalled()
  })

  it('publicar debe crear versión del flujo y actualizar', async () => {
    flujoRepositorio.obtenerFlujosPublicadosPorIdTramite.mockResolvedValue([
      { id: 'f3' },
    ])
    flujoRepositorio.existeOperadores.mockResolvedValue(false)
    validacionFlujoService.validarFlujo.mockResolvedValue([])
    flujoRepositorio.buscarPorId.mockResolvedValue({
      id: 'f2',
      estado: FlujoEstado.INACTIVO,
      versionEntera: null,
      versionDecimal: null,
    })
    flujoRepositorio.obtenerUltimaVersion.mockResolvedValue({
      versionEntera: 1,
      versionDecimal: 0,
    })
    flujoRepositorio.actualizar.mockResolvedValue(true)
    const result = await service.publicar(
      'f2',
      { tipoVersion: 'MENOR' } as any,
      sesion
    )

    expect(result).toBeDefined()
    expect(result.publicado).toBe(true)
  })

  it('validar debe delegar en validacionFlujoService', async () => {
    validacionFlujoService.validarFlujo.mockResolvedValue(['error'])
    const result = await service.validar('f1')
    expect(result).toEqual(['error'])
  })

  describe('buscarPorIdTramite', () => {
    it('Debería lanzar excepción si no se encuentra el flujo por id trámite', async () => {
      flujoRepositorio.buscarPorIdTramite.mockResolvedValue(null)
      await expect(service.buscarPorIdTramite('t1', false)).rejects.toThrow(
        Messages.NOT_FOUND_FLOW
      )
    })

    it('Debería devolver el flujo por id trámite', async () => {
      const flujo = {
        id: 'f1',
        nombre: 'flujo1',
        estado: FlujoEstado.INACTIVO,
        tramite: { id: 't1' },
      }
      flujoRepositorio.buscarPorIdTramite.mockResolvedValue(flujo)
      const result = await service.buscarPorIdTramite('t1', false)

      expect(result).toEqual(flujo)
    })
  })

  describe('actualizar', () => {
    it('Debería actualizar el flujo', async () => {
      const flujo = {
        id: 'f1',
        nombre: 'flujo1',
      }
      flujoRepositorio.buscarPorId.mockResolvedValue(flujo)
      flujoRepositorio.actualizar.mockResolvedValue({ affected: 1 })
      const result = await service.actualizar(
        'f1',
        { nombre: 'flujo2', descripcion: 'desc' } as any,
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })
  })

  describe('actualizarEstado', () => {
    it('Debería actualizar el estado del flujo', async () => {
      const flujo = {
        id: 'f1',
        nombre: 'flujo1',
        estado: FlujoEstado.INACTIVO,
      }
      flujoRepositorio.buscarPorId.mockResolvedValue(flujo)
      const result = await service.actualizarEstado('f1', sesion, 'publicar')

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', 'f1')
      expect(result).toHaveProperty('estado', 'publicar')
    })
  })

  describe('listarFlujos', () => {
    it('Debería listar los flujos por id trámite', async () => {
      const flujo = {
        id: 'f1',
        nombre: 'flujo1',
      }
      flujoRepositorio.listadoFlujo.mockResolvedValue([[flujo], 1])
      const result = await service.listarFlujos('t1')

      expect(result).toBeDefined()
      expect(result[0]).toBeInstanceOf(Array)
      expect(result[1]).toBe(1)
    })
  })

  describe('clonarFlujo', () => {
    it('Debería clonar el flujo', async () => {
      const flujo = {
        id: 'f1',
        nombre: 'flujo1',
        estado: FlujoEstado.INACTIVO,
      }
      flujoRepositorio.buscarPorId.mockResolvedValue(flujo)
      tramiteRepositorio.buscarPorIdYEntidad.mockResolvedValue({ id: 't1' })
      flujoRepositorio.buscarPorNombre.mockResolvedValue(null)
      flujoRepositorio.crear.mockResolvedValue({ id: 'f2' })
      // Clonar recursos
      nodoService.buscarPorIdFlujo.mockResolvedValue([
        { id: 'n1', tipo: NodoTipo.DECISION, configuracion: {} },
        { id: 'n2', tipo: NodoTipo.FORM },
      ])
      conexionService.obtenerConexionesPorIds.mockResolvedValue([
        { destino: 'n2', id: 'n1' },
      ])
      nodoService.clonar.mockResolvedValue({ id: 'n3' })
      asignacionPermisoRepository.obtenerPorIdNodo.mockResolvedValue({
        id: 'a1',
        permisos: {},
        idGrupo: 'g1',
        tipo: 'TODOS',
      })
      const result = await service.clonarFlujo('f1', sesion)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', 'f2')
    })
  })

  describe('guardarFlujo', () => {
    it('Debería lanzar excepción si no se encuentra el flujo', async () => {
      flujoRepositorio.buscarPorId.mockResolvedValue(null)
      await expect(
        service.guardarFlujo('f1', { nodos: [], conexiones: [] }, sesion)
      ).rejects.toThrow(Messages.NOT_FOUND_FLOW)
    })

    it('Debería guardar el flujo', async () => {
      flujoRepositorio.buscarPorId.mockResolvedValue({ id: 'f1' })
      nodoService.buscarPorId.mockResolvedValue({ id: 'n1' })
      nodoService.actualizarPosicion.mockResolvedValue({ affected: 1 })
      conexionService.buscarPorId.mockResolvedValue({ id: 'c1' })
      conexionService.actualizar.mockResolvedValue({ affected: 1 })
      await service.guardarFlujo(
        'f1',
        {
          nodos: [
            { id: 'n1', posicion: { x: 0, y: 0 } },
            { id: 'n2', posicion: { x: 0, y: 0 } },
          ],
          conexiones: [
            { id: 'c1', idNodo: 'n1', destino: 'n2', tipo: 'CONTINUAR' },
          ],
        },
        sesion
      )

      expect(nodoService.actualizarPosicion).toHaveBeenCalled()
      expect(flujoRepositorio.actualizarParaAuditar).toHaveBeenCalled()
    })
  })

  describe('obtenerCamposFlujo', () => {
    it('Debería obtener los campos del flujo', async () => {
      const idEntidad = 'ent1'
      const nodo = {
        id: 'n1',
        tipo: NodoTipo.FORM,
        idRecurso: 'rec1',
        codigo: 'cod1',
      }
      // flujoRepositorio.buscarPorId.mockResolvedValue(flujo)
      grafoService.obtenerNodosAnteriores.mockResolvedValue([
        nodo,
        { ...nodo, tipo: NodoTipo.IOP },
        { ...nodo, tipo: NodoTipo.IOP_CIFRADO },
        { ...nodo, tipo: NodoTipo.CERTIFICADO },
        { ...nodo, tipo: NodoTipo.TAREA, configuracion: {} },
      ])
      formularioService.obtenerPorId.mockResolvedValue({
        id: 'f1',
        nombre: 'form1',
        contenedor: { cuerpo: {} },
      })
      peticionService.obtenerPorId.mockResolvedValue({
        titulo: 'peticion1',
        categoria: 'RECUPERACION',
      })
      nodoService.buscarPorId.mockResolvedValue({
        ...nodo,
        tipo: NodoTipo.CERTIFICADO,
      })
      const result = await service.obtenerCamposFlujo(idEntidad, 'n1')

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0]).toHaveProperty('titulo')
    })
  })

  describe('obtenerCamposFormulario', () => {
    it('Debería obtener los datos y campos del formulario', async () => {
      const formulario = {
        nombre: 'form1',
        codigo: 'cod1',
        cuerpo: {
          id: 'c1',
          componentes: [
            {
              multiple: false,
              titulo: 'titulo1',
              nombre: 'n1',
              tipo: 'tabla',
            },
            {
              multiple: false,
              titulo: 'titulo1',
              nombre: 'n1',
              tipo: 'seccion',
              componentes: [
                {
                  tipo: 'objeto',
                  estructura: [
                    {
                      titulo: 'titulo2',
                      nombre: 'n2',
                      tipo: 'texto',
                    },
                  ],
                  condicion: [
                    {
                      objeto: {
                        titulo: 'titulo3',
                        nombre: 'n3',
                        tipo: 'texto',
                        estructura: [],
                      },
                    },
                  ],
                },
              ],
            },
            {
              multiple: true,
              titulo: 'titulo1',
              nombre: 'n1',
              tipo: 'objeto',
              estructura: [
                {
                  titulo: 'titulo2',
                  nombre: 'n2',
                  tipo: 'texto',
                },
              ],
            },
          ],
        },
      }
      const result = await service.obtenerCamposFormulario(formulario)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('titlulo')
      expect(result).toHaveProperty('nombre')
      expect(result).toHaveProperty('tipo')
      expect(result).toHaveProperty('campos')
      expect(result.campos).toBeInstanceOf(Array)
    })
  })

  describe('obtenerCamposFormularioPorId', () => {
    it('Debería obtener los datos y campos del certificado por id', async () => {
      formularioService.obtenerPorId.mockResolvedValue({
        id: 'f1',
        nombre: 'form1',
        tipo: TipoFormulario.CERTIFICADO,
        contenedor: { encabezado: {}, cuerpo: {}, piePagina: {} },
      })
      const result = await service.obtenerCamposFormularioPorId('ent1', 'f1')
      expect(result).toBeDefined()
      expect(result).toHaveProperty('titulo')
      expect(result).toHaveProperty('nombre')
      expect(result).toHaveProperty('tipo')
      expect(result).toHaveProperty('campos')
      expect(result.campos).toBeInstanceOf(Array)
    })

    it('Debería obtener los datos y campos del formulario por id', async () => {
      formularioService.obtenerPorId.mockResolvedValue({
        id: 'f1',
        nombre: 'form1',
        tipo: TipoFormulario.FORMULARIO,
        contenedor: { encabezado: {}, cuerpo: {}, piePagina: {} },
      })
      const result = await service.obtenerCamposFormularioPorId('ent1', 'f1')
      expect(result).toBeDefined()
      expect(result).toHaveProperty('titulo')
      expect(result).toHaveProperty('nombre')
      expect(result).toHaveProperty('tipo')
      expect(result).toHaveProperty('campos')
      expect(result.campos).toBeInstanceOf(Array)
    })
  })

  describe('obtenerNodosAnteriores', () => {
    it('Debería obtener los nodos anteriores', async () => {
      grafoService.obtenerNodosAnteriores.mockResolvedValue([
        { id: 'n1', nombre: 'nodo1' },
      ])
      nodoService.obtenerRecurso.mockResolvedValue({ id: 'r1', nombre: 'rec1' })
      const result = await service.obtenerNodosAnteriores('n1', 'ent1')
      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0]).toHaveProperty('id', 'n1')
    })
  })

  describe('obtenerSiguientesNodos', () => {
    it('Debería obtener los nodos siguientes', async () => {
      grafoService.obtenerSiguientesNodos.mockResolvedValue([
        { id: 'n2', nombre: 'nodo2' },
      ])
      nodoService.obtenerRecurso.mockResolvedValue({ id: 'r1', nombre: 'rec1' })
      const result = await service.obtenerSiguientesNodos('n1', 'ent1')
      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0]).toHaveProperty('id', 'n2')
    })
  })

  describe('conexionValido', () => {
    const nodoMock = { id: 'nodo1', idFlujo: 'flujo1' }
    const grafoMock = {
      esConexionValido: jest.fn().mockReturnValue(true),
    }

    it('debería devolver true cuando grafo.esConexionValido retorna true', async () => {
      grafoMock.esConexionValido.mockReturnValue(true)

      nodoService.buscarPorId.mockResolvedValue(nodoMock)
      grafoService.armarGrafoFlujo.mockResolvedValue(grafoMock)

      const result = await service.conexionValido('nodo1')

      expect(nodoService.buscarPorId).toHaveBeenCalledWith('nodo1', undefined)
      expect(grafoService.armarGrafoFlujo).toHaveBeenCalledWith(
        'flujo1',
        undefined
      )
      expect(grafoMock.esConexionValido).toHaveBeenCalledWith('nodo1')
      expect(result).toBe(true)
    })

    it('debería devolver false cuando grafo.esConexionValido retorna false', async () => {
      grafoMock.esConexionValido.mockReturnValue(false)

      nodoService.buscarPorId.mockResolvedValue(nodoMock)
      grafoService.armarGrafoFlujo.mockResolvedValue(grafoMock)

      const result = await service.conexionValido('nodo1')

      expect(result).toBe(false)
    })
  })

  describe('obtenerCampos', () => {
    it('Debería lanzar excepción si no se encuentra el flujo', async () => {
      await expect(service.obtenerCampos('f1', 'ent1')).rejects.toThrow(
        Messages.NOT_FOUND_FLOW
      )
    })

    it('Debería obtener los datos del flujo', async () => {
      const flujo = { id: 'f1', nombre: 'flujo1' }
      flujoRepositorio.buscarPorId.mockResolvedValue(flujo)
      const result = await service.obtenerCampos('f1', 'ent1')
      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', 'f1')
      expect(result).toHaveProperty('nombre', 'flujo1')
    })
  })

  describe('obtenerVersionesFlujo', () => {
    it('Debería obtener las versiones del flujo', async () => {
      const flujo = { id: 'f1', nombre: 'flujo1' }
      flujoRepositorio.buscarPorId.mockResolvedValue(flujo)
      flujoRepositorio.obtenerVersionesFlujo.mockResolvedValue([
        { id: 'f1', nombre: 'flujo1', versionEntera: 1 },
      ])
      const result = await service.obtenerVersionesFlujo('f1', 'ent1')

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0]).toHaveProperty('id', 'f1')
      expect(result[0]).toHaveProperty('nombre', 'flujo1')
      expect(result[0]).toHaveProperty('versionEntera', 1)
    })
  })
})
