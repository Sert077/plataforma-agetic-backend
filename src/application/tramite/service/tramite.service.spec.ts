import { Test, TestingModule } from '@nestjs/testing'
import { TramiteRepository } from '../repository/tramite.repository'
import { CatalogoTramiteService } from './catalogo-tramite.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { FlujoRepository } from '@/application/flujo/repository'
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  PreconditionFailedException,
} from '@nestjs/common'
import { TramiteService } from './tramite.service'
import { RolEnum } from '@/core/authorization/rol.enum'
import { Transiciones } from '@/common/transitions/constants/constants'
import { TramiteEstado } from '../constants'

describe('TramiteService', () => {
  let service: TramiteService
  let tramiteRepository: any
  let catalogoTramiteService: any
  let entidadArbolService: any
  let flujoRepository: any

  beforeEach(async () => {
    tramiteRepository = {
      crear: jest.fn(),
      buscarPorId: jest.fn(),
      buscarPorIdYEntidad: jest.fn(),
      listar: jest.fn(),
      listarSimple: jest.fn(),
      actualizar: jest.fn(),
      runTransaction: jest.fn((fn) => fn({} as any)),
      listarPublicados: jest.fn(),
      listarPublicadosPorEntidades: jest.fn(),
      listaSimple: jest.fn(),
      listarTramitesDisponiblesEnPlataforma: jest.fn(),
    }
    catalogoTramiteService = { listaSimple: jest.fn() }
    entidadArbolService = { obtenerArbol: jest.fn() }
    flujoRepository = {
      obtenerFlujosPublicadosPorIdTramite: jest.fn(),
      buscarPorId: jest.fn(),
      listarTramitesDisponiblesEnPlataforma: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteService,
        { provide: TramiteRepository, useValue: tramiteRepository },
        { provide: CatalogoTramiteService, useValue: catalogoTramiteService },
        { provide: EntidadArbolService, useValue: entidadArbolService },
        { provide: FlujoRepository, useValue: flujoRepository },
      ],
    }).compile()

    service = module.get<TramiteService>(TramiteService)
  })

  it('debe crear un trámite correctamente', async () => {
    tramiteRepository.crear.mockResolvedValue({ id: '1' })
    const sesion = { idEntidad: 'ent1', usuarioAuditoria: 'user' }
    const result = await service.crear(
      { nombre: 'Tramite' } as any,
      sesion as any
    )
    expect(result).toEqual({ id: '1' })
    expect(tramiteRepository.crear).toHaveBeenCalledWith(
      { nombre: 'Tramite', idEntidad: 'ent1' },
      'user'
    )
  })

  it('debe lanzar NotFoundException si no encuentra el trámite por id', async () => {
    tramiteRepository.buscarPorId.mockResolvedValue(null)
    await expect(service.buscarPorId('id')).rejects.toThrow(NotFoundException)
  })

  it('debe retornar el trámite si existe', async () => {
    tramiteRepository.buscarPorId.mockResolvedValue({ id: 'id' })
    const result = await service.buscarPorId('id')
    expect(result).toEqual({ id: 'id' })
  })

  it('debe lanzar NotFoundException si no encuentra el trámite por id y entidad', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue(null)
    await expect(service.obtenerTramite('id', 'ent')).rejects.toThrow(
      NotFoundException
    )
  })

  it('debe retornar el trámite si existe por id y entidad', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({ id: 'id' })
    const result = await service.obtenerTramite('id', 'ent')
    expect(result).toEqual({ id: 'id' })
  })

  it('debe listar trámites correctamente', async () => {
    tramiteRepository.listar.mockResolvedValue([{ id: '1' }])
    const result = await service.listar({} as any, { idEntidad: 'ent' } as any)
    expect(result).toEqual([{ id: '1' }])
  })

  it('debe retornar [[],0] si no hay trámites en listar', async () => {
    tramiteRepository.listar.mockResolvedValue([])
    const result = await service.listar({} as any, { idEntidad: 'ent' } as any)
    expect(result).toEqual([[], 0])
  })

  it('debe listar trámites simples correctamente', async () => {
    tramiteRepository.listarSimple.mockResolvedValue(['tramite'])
    const result = await service.listarSimple('ent')
    expect(result).toEqual(['tramite'])
  })

  it('debe listar publicados según rol ADMINISTRADOR_PLATAFORMA', async () => {
    tramiteRepository.listarPublicados.mockResolvedValue(['tramite'])
    const sesion = {
      nombreRol: RolEnum.ADMINISTRADOR_PLATAFORMA,
      idEntidad: 'ent1',
      usuarioAuditoria: 'user',
    }
    const result = await service.listarPublicadosSegunRol(sesion as any)
    expect(result).toEqual(['tramite'])
  })

  it('debe listar publicados según rol ADMINISTRADOR_ENTIDAD', async () => {
    entidadArbolService.obtenerArbol.mockResolvedValue({
      obtenerRamaComoObjetos: jest
        .fn()
        .mockReturnValue([{ id: 'ent1' }, { id: 'ent2' }]),
    })
    tramiteRepository.listarPublicadosPorEntidades.mockResolvedValue([
      'tramite',
    ])
    const sesion = {
      nombreRol: RolEnum.ADMINISTRADOR_ENTIDAD,
      idEntidad: 'ent1',
    }
    const result = await service.listarPublicadosSegunRol(sesion as any)
    expect(result).toEqual(['tramite'])
  })

  it('debe lanzar NotFoundException si no hay idEntidad en ADMINISTRADOR_ENTIDAD', async () => {
    const sesion = { nombreRol: RolEnum.ADMINISTRADOR_ENTIDAD }
    await expect(
      service.listarPublicadosSegunRol(sesion as any)
    ).rejects.toThrow(NotFoundException)
  })

  it('debe listar publicados según rol SUPERVISOR', async () => {
    tramiteRepository.listarPublicadosPorEntidades.mockResolvedValue([
      'tramite',
    ])
    const sesion = { nombreRol: 'SUPERVISOR', idEntidad: 'ent1' }
    const result = await service.listarPublicadosSegunRol(sesion as any)
    expect(result).toEqual(['tramite'])
  })

  it('debe lanzar ForbiddenException si el rol no está permitido', async () => {
    const sesion = { nombreRol: 'OTRO' }
    await expect(
      service.listarPublicadosSegunRol(sesion as any)
    ).rejects.toThrow(ForbiddenException)
  })

  it('debe actualizar un trámite correctamente', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({
      id: 'id',
      estado: 'BORRADOR',
    })
    tramiteRepository.actualizar.mockResolvedValue(true)
    const sesion = { idEntidad: 'ent', usuarioAuditoria: 'user' }
    const dto = { sigla: 'sig', descripcion: 'desc' }
    const result = await service.actualizar('id', dto as any, sesion as any)
    expect(result).toEqual({ id: 'id' })
    expect(tramiteRepository.actualizar).toHaveBeenCalled()
  })

  it('debe lanzar BadRequestException si el trámite está publicado y se intenta actualizar', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({
      id: 'id',
      estado: 'PUBLICADO',
    })
    const sesion = { idEntidad: 'ent', usuarioAuditoria: 'user' }
    await expect(
      service.actualizar('id', { sigla: 'sig' } as any, sesion as any)
    ).rejects.toThrow(BadRequestException)
  })
  it('debe publicar un trámite correctamente', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({
      id: 'id',
      estado: TramiteEstado.INACTIVO, // ← publicar solo desde INACTIVO
    })
    flujoRepository.obtenerFlujosPublicadosPorIdTramite.mockResolvedValue([{}])
    tramiteRepository.actualizar.mockResolvedValue(true)

    const sesion = { idEntidad: 'ent', usuarioAuditoria: 'user' }
    const result = await service.publicar(
      'id',
      Transiciones.PUBLICAR,
      sesion as any
    )

    expect(result).toEqual({ id: 'id' })
    expect(tramiteRepository.actualizar).toHaveBeenCalled()
  })
  it('debe lanzar PreconditionFailedException si no hay flujos publicados al publicar', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({
      id: 'id',
      estado: 'BORRADOR',
    })
    flujoRepository.obtenerFlujosPublicadosPorIdTramite.mockResolvedValue([])
    const sesion = { idEntidad: 'ent', usuarioAuditoria: 'user' }
    await expect(
      service.publicar('id', 'TRANSICION', sesion as any)
    ).rejects.toThrow(PreconditionFailedException)
  })

  it('debe despublicar un trámite correctamente', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({
      id: 'id',
      estado: TramiteEstado.PUBLICADO, // ← despublicar solo desde PUBLICADO
    })
    tramiteRepository.actualizar.mockResolvedValue(true)

    const sesion = { idEntidad: 'ent', usuarioAuditoria: 'user' }
    const result = await service.despublicar(
      'id',
      Transiciones.DESPUBLICAR,
      sesion as any
    )

    expect(result).toEqual(true)
    expect(tramiteRepository.actualizar).toHaveBeenCalled()
  })

  it('debe borrar un trámite correctamente', async () => {
    tramiteRepository.buscarPorIdYEntidad.mockResolvedValue({
      id: 'id',
      estado: TramiteEstado.INACTIVO, // ← borrar solo desde INACTIVO
    })
    tramiteRepository.actualizar.mockResolvedValue(true)

    const sesion = { idEntidad: 'ent', usuarioAuditoria: 'user' }
    const result = await service.borrado(
      'id',
      Transiciones.BORRAR,
      sesion as any
    )

    expect(result).toEqual({ id: 'id' })
    expect(tramiteRepository.actualizar).toHaveBeenCalled()
  })
  it('debe listar trámites disponibles en plataforma', async () => {
    flujoRepository.listarTramitesDisponiblesEnPlataforma.mockResolvedValue([
      'tramite',
    ])
    const result = await service.listarTramitesDisponiblesEnPlataforma()
    expect(result).toEqual(['tramite'])
  })

  it('debe configurar un trámite correctamente', async () => {
    service.actualizar = jest.fn().mockResolvedValue({ id: 'id' })
    const result = await service.configurarTramite(
      'id',
      { test: true } as any,
      { idEntidad: 'ent', usuarioAuditoria: 'user' } as any
    )
    expect(result).toEqual({ id: 'id' })
  })

  it('debe obtener flujos publicados correctamente', async () => {
    flujoRepository.buscarPorId.mockResolvedValue({ rectificacion: false })
    flujoRepository.obtenerFlujosPublicadosPorIdTramite.mockResolvedValue([
      'flujo',
    ])
    const result = await service.obtenerFlujosPublicados('id', 'flujoId')
    expect(result).toEqual(['flujo'])
  })

  it('debe lanzar NotFoundException si no encuentra el flujo en obtenerFlujosPublicados', async () => {
    flujoRepository.buscarPorId.mockResolvedValue(null)
    await expect(
      service.obtenerFlujosPublicados('id', 'flujoId')
    ).rejects.toThrow(NotFoundException)
  })
})
