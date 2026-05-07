import { Test, TestingModule } from '@nestjs/testing'
import {
  CatalogoEntidadRepository,
  EntidadRepository,
  CierreRepository,
  ArchivoRepository,
} from '../repository'
import { GobBoService } from '@/core/external-services/gobbo/gobbo.service'
import { VaultService } from '@/core/external-services/vault/vault.service'
import { NotFoundException } from '@nestjs/common'
import { CatalogoEntidadEstado } from '../constants'
import { CatalogoEntidadService } from './catalogo-entidad.service'
import { Order } from '@/common/constants'

describe('CatalogoEntidadService', () => {
  let service: CatalogoEntidadService
  let catalogoEntidadRepository: any
  let entidadRepository: any
  let cierreRepository: any
  let archivoRepository: any
  let gobBoService: any
  let vaultService: any

  beforeEach(async () => {
    catalogoEntidadRepository = {
      buscarPorId: jest.fn(),
      insertar: jest.fn(),
      buscarPorIdsEntidad: jest.fn(),
      actualizar: jest.fn(),
      runTransaction: jest.fn(async (op) => await op({})),
      listar: jest.fn(),
      buscarPorIds: jest.fn(),
    }
    entidadRepository = {
      insertar: jest.fn(),
      buscarPorId: jest.fn(),
    }
    cierreRepository = {
      insertar: jest.fn(),
    }
    archivoRepository = {
      crear: jest.fn(),
    }
    gobBoService = {
      obtenerEntidades: jest.fn(),
      obtenerEntidad: jest.fn(),
    }
    vaultService = {
      crearSecretoEntidad: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogoEntidadService,
        {
          provide: CatalogoEntidadRepository,
          useValue: catalogoEntidadRepository,
        },
        { provide: EntidadRepository, useValue: entidadRepository },
        { provide: CierreRepository, useValue: cierreRepository },
        { provide: ArchivoRepository, useValue: archivoRepository },
        { provide: GobBoService, useValue: gobBoService },
        { provide: VaultService, useValue: vaultService },
      ],
    }).compile()

    service = module.get<CatalogoEntidadService>(CatalogoEntidadService)
  })

  it('debe obtener entidad correctamente', async () => {
    catalogoEntidadRepository.buscarPorId.mockResolvedValue({ id: 'ent1' })
    const result = await service.obtenerEntidad('ent1')
    expect(result).toEqual({ id: 'ent1' })
  })

  it('debe lanzar NotFoundException si no encuentra entidad', async () => {
    catalogoEntidadRepository.buscarPorId.mockResolvedValue(null)
    await expect(service.obtenerEntidad('ent1')).rejects.toThrow(
      NotFoundException
    )
  })

  it('debe sincronizar entidades correctamente', async () => {
    gobBoService.obtenerEntidades.mockResolvedValue([
      {
        denominacion: 'Entidad1',
        sigla: 'E1',
        logo: 'logo.png',
        codigo: '001',
        id_entidad: 'id1',
      },
    ])
    catalogoEntidadRepository.buscarPorIdsEntidad.mockResolvedValue([])
    catalogoEntidadRepository.insertar.mockResolvedValue(['insertado'])
    const result = await service.sincronizarEntidades('user')
    expect(result).toEqual(['insertado'])
    expect(catalogoEntidadRepository.insertar).toHaveBeenCalled()
  })

  it('debe excluir catalogo entidades guardadas correctamente', async () => {
    catalogoEntidadRepository.buscarPorIdsEntidad.mockResolvedValue([
      { idEntidad: 'id1' },
    ])
    const catalogos = [
      {
        idEntidad: 1,
        denominacion: 'Entidad1',
        sigla: 'E1',
        codigo: 1,
      },
      {
        idEntidad: 2,
        denominacion: 'Entidad2',
        sigla: 'E2',
        codigo: 2,
      },
    ]
    const result = await service['excluirCatalogoEntidadesGuardadas'](catalogos)
    expect(result).toEqual([
      {
        idEntidad: 1,
        denominacion: 'Entidad1',
        sigla: 'E1',
        codigo: 1,
      },
      {
        idEntidad: 2,
        denominacion: 'Entidad2',
        sigla: 'E2',
        codigo: 2,
      },
    ])
  })

  it('debe actualizar entidad correctamente', async () => {
    service.obtenerEntidad = jest.fn().mockResolvedValue({ idEntidad: 'id1' })
    gobBoService.obtenerEntidad.mockResolvedValue({
      denominacion: 'Entidad1',
      logo: 'logo.png',
      sigla: 'E1',
      codigo: '001',
    })
    catalogoEntidadRepository.actualizar.mockResolvedValue(true)
    const result = await service.actualizar('id1', 'user')
    expect(result).toBe(true)
    expect(catalogoEntidadRepository.actualizar).toHaveBeenCalled()
  })

  it('debe listar entidades correctamente', async () => {
    catalogoEntidadRepository.listar.mockResolvedValue(['entidad1'])
    const result = await service.listar({
      pagina: 1,
      limite: 10,
      descendente: false,
      orden: '-',
      saltar: 10,
      sentido: Order.ASC,
    })
    expect(result).toEqual(['entidad1'])
  })

  it('debe activar entidad correctamente', async () => {
    service.obtenerEntidad = jest.fn().mockResolvedValue({ id: 'id1' })
    catalogoEntidadRepository.actualizar.mockResolvedValue(true)
    const result = await service.activar('id1', 'user')
    expect(result).toBe(true)
    expect(catalogoEntidadRepository.actualizar).toHaveBeenCalledWith(
      'id1',
      { estado: CatalogoEntidadEstado.ACTIVO },
      'user',
      expect.anything()
    )
  })

  it('debe inactivar entidad correctamente', async () => {
    service.obtenerEntidad = jest.fn().mockResolvedValue({ id: 'id1' })
    catalogoEntidadRepository.actualizar.mockResolvedValue(true)
    const result = await service.inactivar('id1', 'user')
    expect(result).toBe(true)
    expect(catalogoEntidadRepository.actualizar).toHaveBeenCalledWith(
      'id1',
      { estado: CatalogoEntidadEstado.INACTIVO },
      'user',
      expect.anything()
    )
  })

  it('debe buscar entidades por ids correctamente', async () => {
    catalogoEntidadRepository.buscarPorIds.mockResolvedValue(['ent1', 'ent2'])
    const result = await service.buscarPorIds(['id1', 'id2'])
    expect(result).toEqual(['ent1', 'ent2'])
  })

  it('debe excluir entidades guardadas correctamente', async () => {
    service.buscarPorIds = jest
      .fn()
      .mockResolvedValue([{ entidad: true }, { entidad: false }])
    const result = await service['excluirEntidadesGuardadas'](['id1', 'id2'])
    expect(result).toEqual([{ entidad: false }])
  })

  it('debe habilitar entidades correctamente', async () => {
    service['excluirEntidadesGuardadas'] = jest.fn().mockResolvedValue([
      {
        denominacion: 'Entidad1',
        sigla: 'E1',
        logo: 'logo.png',
        idEntidad: 'id1',
      },
    ])
    entidadRepository.insertar.mockResolvedValue({
      identifiers: [{ id: 'id1' }],
    })
    entidadRepository.buscarPorId.mockResolvedValue({
      id: 'id1',
      nombre: 'Entidad1',
      sigla: 'E1',
    })
    vaultService.crearSecretoEntidad.mockResolvedValue(true)
    archivoRepository.crear.mockResolvedValue(true)
    cierreRepository.insertar.mockResolvedValue(true)
    const result = await service.habilitar(['id1'], 'user')
    expect(result).toBeUndefined()
    expect(entidadRepository.insertar).toHaveBeenCalled()
    expect(vaultService.crearSecretoEntidad).toHaveBeenCalled()
    expect(archivoRepository.crear).toHaveBeenCalled()
    expect(cierreRepository.insertar).toHaveBeenCalled()
  })
})
