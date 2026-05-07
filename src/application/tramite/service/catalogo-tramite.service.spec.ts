import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { CatalogoTramiteRepository } from '../repository/catalogo-tramite.repository'
import { TramiteRepository } from '../repository/tramite.repository'
import { GobBoService } from '@/core/external-services/gobbo/gobbo.service'
import { CatalogoCategoriaService } from './catalogo-categoria.service'
import { EntityManager } from 'typeorm'
import { Test, TestingModule } from '@nestjs/testing'
import { CatalogoTramiteService } from './catalogo-tramite.service'
import { Messages } from '@/common/constants/response-messages'
import { NotFoundException } from '@nestjs/common'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { TramiteCategoriasSincro } from '../interfaces/TramiteCategoriaSincro'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { Order } from '@/common/constants'
import { TextService } from '@/common/lib/text.service'

describe('CatalogoTramiteService', () => {
  let service: CatalogoTramiteService
  let catalogoTramiteRepository: CatalogoTramiteRepository
  let tramiteRepository: TramiteRepository
  let entidadArbolService: EntidadArbolService
  let gobBoService: GobBoService
  let catalogoCategoriaService: CatalogoCategoriaService
  const mockEntityManager = {} as unknown as EntityManager

  //mocks
  const mockCatalogoTramiteRepository = {
    buscarPorId: jest.fn(),
    save: jest.fn(),
    insertar: jest.fn(),
    buscarPorIdsTramite: jest.fn(),
    listar: jest.fn(),
    listaSimple: jest.fn(),
    buscarPorIds: jest.fn(),
    runTransaction: jest.fn().mockImplementation(async (op) => {
      return await op(mockEntityManager)
    }),
  }

  const mockTramiteRepository = {
    insertar: jest.fn(),
  }

  const mockEntidadArbolService = {
    obtenerEntidadRaiz: jest.fn(),
  }

  const mockGobBoService = {
    obtenerTramitesPorSoloEntidad: jest.fn(),
    obtenerTramitesPorEntidad: jest.fn(),
    obtenerTramiteDetalle: jest.fn(),
  }

  const mockCatalogoCategoriaService = {
    sincronizarCategorias: jest.fn(),
    sincronizarTramitesCategorias: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogoTramiteService,
        {
          provide: CatalogoTramiteRepository,
          useValue: mockCatalogoTramiteRepository,
        },
        {
          provide: TramiteRepository,
          useValue: mockTramiteRepository,
        },
        {
          provide: EntidadArbolService,
          useValue: mockEntidadArbolService,
        },
        {
          provide: GobBoService,
          useValue: mockGobBoService,
        },
        {
          provide: CatalogoCategoriaService,
          useValue: mockCatalogoCategoriaService,
        },
      ],
    }).compile()

    service = module.get<CatalogoTramiteService>(CatalogoTramiteService)
    catalogoTramiteRepository = module.get<CatalogoTramiteRepository>(
      CatalogoTramiteRepository
    )
    catalogoTramiteRepository = module.get<CatalogoTramiteRepository>(
      CatalogoTramiteRepository
    )
    tramiteRepository = module.get<TramiteRepository>(TramiteRepository)

    entidadArbolService = module.get<EntidadArbolService>(EntidadArbolService)
    tramiteRepository = module.get<TramiteRepository>(TramiteRepository)

    catalogoCategoriaService = module.get<CatalogoCategoriaService>(
      CatalogoCategoriaService
    )
    gobBoService = module.get<GobBoService>(GobBoService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('obtenerPorId', () => {
    it('Deberia obtener un tramite Catalogo', async () => {
      const idCatalogoTramite = TextService.generateUuid()
      const espectedResult = {
        id: idCatalogoTramite,
        nombre: 'Fake catalogo-tramite',
      }
      mockCatalogoTramiteRepository.buscarPorId.mockResolvedValue(
        espectedResult
      )

      const result = await service.obtenerPorId(
        idCatalogoTramite,
        mockEntityManager
      )
      expect(result).toEqual(espectedResult)
      expect(catalogoTramiteRepository.buscarPorId).toHaveBeenCalledWith(
        idCatalogoTramite,
        mockEntityManager
      )
    })
    it('debería lanzar NotFoundException cuando no se encuentra el tramiteCatalogo', async () => {
      const idCatalogoTramite = '123-catalogo-tramite'
      mockCatalogoTramiteRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        service.obtenerPorId(idCatalogoTramite, mockEntityManager)
      ).rejects.toThrow(NotFoundException)

      await expect(
        service.obtenerPorId(idCatalogoTramite, mockEntityManager)
      ).rejects.toThrow(Messages.NOT_FOUND_PROCEDURE_CATALOG)
    })
  })

  describe('sincronizarTramites2', () => {
    it('Deberia retornar los ids de los nuevos catalogo-tramite', async () => {
      const sesion: SesionEntidadDto = {
        idRol: 'idRol',
        idEntidad: TextService.generateUuid(),
        usuarioAuditoria: 'user1',
        nombreRol: 'Fake',
      }
      const entidad = { id: sesion.idEntidad, idEntidadGobBo: 'gobbo1' }
      const tramite = {
        descripcion: 'desc1',
        id_entidad: 'ent1',
        id_tramite: 't1',
        nombre: 'n1',
        sigla: 's1',
        slug_tramite: 'slug1',
        categorias: ['cat1'],
      }
      const responseTramitePorSoloEntidad = {
        tramites: [tramite],
        total: 1,
      }
      //mocks
      mockEntidadArbolService.obtenerEntidadRaiz.mockResolvedValue(entidad)
      mockGobBoService.obtenerTramitesPorSoloEntidad.mockResolvedValue(
        responseTramitePorSoloEntidad
      )
      mockCatalogoTramiteRepository.buscarPorIdsTramite.mockResolvedValue([])
      mockCatalogoTramiteRepository.save.mockResolvedValue([
        { id_tramite: tramite.id_tramite },
      ])
      mockCatalogoCategoriaService.sincronizarCategorias.mockResolvedValue({
        ids: ['cat1'],
      })
      mockCatalogoCategoriaService.sincronizarTramitesCategorias.mockResolvedValue(
        {}
      )
      //fin mocks

      const result = await service.sincronizarTramites2(sesion)
      expect(entidadArbolService.obtenerEntidadRaiz).toHaveBeenCalledWith(
        entidad.id,
        mockEntityManager
      )
      expect(gobBoService.obtenerTramitesPorSoloEntidad).toHaveBeenCalledWith(
        entidad.idEntidadGobBo
      )
      expect(catalogoTramiteRepository.save).toHaveBeenCalled()
      expect(
        catalogoCategoriaService.sincronizarCategorias
      ).toHaveBeenCalledWith(sesion.usuarioAuditoria)
      expect(
        catalogoCategoriaService.sincronizarTramitesCategorias
      ).toHaveBeenCalled()
      expect(result).toEqual({ ids: [tramite.id_tramite] })
    })
  })

  describe('sincronizarCategorias', () => {
    it('deberia retornar los ids de los catalogos-categoria', async () => {
      const usuarioAuditoria = TextService.generateUuid()
      const tramites: TramiteCategoriasSincro[] = [
        { id_tramite: 't1', categorias: 'fake' },
      ]
      mockCatalogoCategoriaService.sincronizarCategorias.mockResolvedValue({
        ids: ['cat1'],
      })
      mockCatalogoCategoriaService.sincronizarTramitesCategorias.mockResolvedValue(
        {}
      )

      const result = await service.sincronizarCategorias(
        usuarioAuditoria,
        tramites
      )
      expect(
        catalogoCategoriaService.sincronizarCategorias
      ).toHaveBeenCalledWith(usuarioAuditoria)
      expect(
        catalogoCategoriaService.sincronizarTramitesCategorias
      ).toHaveBeenCalledWith(usuarioAuditoria, tramites)
      expect(result).toEqual({ ids: ['cat1'] })
    })

    it('Deberia retornar los catalogos categorias sin ejecutar sincronizar tramite categoria', async () => {
      const usuarioAuditoria = TextService.generateUuid()
      const tramites: TramiteCategoriasSincro[] = [
        { id_tramite: 't1', categorias: 'fake' },
      ]
      mockCatalogoCategoriaService.sincronizarCategorias.mockResolvedValue({
        ids: [],
      })

      const result = await service.sincronizarCategorias(
        usuarioAuditoria,
        tramites
      )
      expect(
        catalogoCategoriaService.sincronizarCategorias
      ).toHaveBeenCalledWith(usuarioAuditoria)
      expect(
        catalogoCategoriaService.sincronizarTramitesCategorias
      ).not.toHaveBeenCalled()
      expect(result).toEqual({ ids: [] })
    })
  })

  describe('sincronizarTramitesCategorias', () => {
    it('Deveria sincronizar los tramites con las categorias y devolver los ids de nuevos catalogo de categorias', async () => {
      const usuarioAuditoria = TextService.generateUuid()
      const tramites: TramiteCategoriasSincro[] = [
        { id_tramite: 't1', categorias: 'fake' },
      ]
      mockCatalogoCategoriaService.sincronizarTramitesCategorias.mockResolvedValue(
        { ids: ['t1'] }
      )

      const result = await service.sincronizarTramitesCategorias(
        usuarioAuditoria,
        tramites
      )
      expect(
        catalogoCategoriaService.sincronizarTramitesCategorias
      ).toHaveBeenCalledWith(usuarioAuditoria, tramites)
      expect(result).toEqual({ ids: ['t1'] })
    })
  })

  describe('sincronizarTramites', () => {
    it('should synchronize tramites with pagination and insert new ones', async () => {
      const sesion: SesionEntidadDto = {
        idEntidad: 'entidad1',
        usuarioAuditoria: 'user1',
        idRol: 'idrol',
        nombreRol: 'rolFake',
      }
      const entidad = { idEntidadGobBo: 'gobbo1' }
      mockEntidadArbolService.obtenerEntidadRaiz.mockResolvedValue(entidad)

      mockGobBoService.obtenerTramitesPorEntidad
        .mockResolvedValueOnce({
          tramites: [
            {
              descripcion: 'desc1',
              id_entidad: 'ent1',
              id_tramite: 't1',
              nombre: 'n1',
              sigla: 's1',
              slug_tramite: 'slug1',
            },
          ],
          total: 2,
        })
        .mockResolvedValueOnce({
          tramites: [
            {
              descripcion: 'desc2',
              id_entidad: 'ent1',
              id_tramite: 't2',
              nombre: 'n2',
              sigla: 's2',
              slug_tramite: 'slug2',
            },
          ],
          total: 2,
        })

      mockCatalogoTramiteRepository.insertar.mockResolvedValue(['inserted'])

      const result = await service.sincronizarTramites(sesion)
      expect(entidadArbolService.obtenerEntidadRaiz).toHaveBeenCalledWith(
        'entidad1',
        expect.anything()
      )
      expect(gobBoService.obtenerTramitesPorEntidad).toHaveBeenCalledTimes(2)
      expect(catalogoTramiteRepository.insertar).toHaveBeenCalled()
      expect(result).toEqual(['inserted'])
    })
  })

  describe('listar', () => {
    it('Deberia retornar una lista de catalogo-tramites', async () => {
      const filtro: PaginacionQueryDto = {
        pagina: 1,
        limite: 10,
        saltar: 1,
        orden: Order.ASC,
        sentido: Order.ASC,
        descendente: false,
      }
      const idEntidad = 'entidad1'
      const entidad = { idEntidadGobBo: 'gobbo1' }
      mockEntidadArbolService.obtenerEntidadRaiz.mockResolvedValue(entidad)
      mockCatalogoTramiteRepository.listar.mockResolvedValue(['list'])

      const result = await service.listar(filtro, idEntidad)
      expect(entidadArbolService.obtenerEntidadRaiz).toHaveBeenCalledWith(
        idEntidad
      )
      expect(catalogoTramiteRepository.listar).toHaveBeenCalledWith(
        filtro,
        'gobbo1'
      )
      expect(result).toEqual(['list'])
    })
  })

  describe('listaSimple', () => {
    it('Deberia retornar una lista simple de catalog-tramite', async () => {
      const sesion: SesionEntidadDto = {
        idEntidad: 'entidad1',
        idRol: 'idRol',
        nombreRol: 'Fake',
        usuarioAuditoria: 'user1',
      }
      const entidad = { idEntidadGobBo: 'gobbo1' }
      mockEntidadArbolService.obtenerEntidadRaiz.mockResolvedValue(entidad)
      mockCatalogoTramiteRepository.listaSimple.mockResolvedValue([
        'simpleList',
      ])

      const result = await service.listaSimple(sesion)
      expect(entidadArbolService.obtenerEntidadRaiz).toHaveBeenCalledWith(
        'entidad1',
        undefined
      )
      expect(catalogoTramiteRepository.listaSimple).toHaveBeenCalledWith(
        'gobbo1',
        undefined
      )
      expect(result).toEqual(['simpleList'])
    })
  })

  describe('habilitar', () => {
    it('Deberia retornar la creación de un tramite', async () => {
      const habilitarDto = { idsTramites: ['t1', 't2'] }
      const sesion: SesionEntidadDto = {
        idEntidad: 'entidad1',
        usuarioAuditoria: 'user1',
        idRol: ' idRol',
        nombreRol: 'fake',
      }
      const catalogoTramites = [
        { id: '1', idTramite: 't1', nombre: 'n1', descripcion: 'd1' },
        {
          id: '2',
          idTramite: 't2',
          nombre: 'n2',
          descripcion: 'd2',
          tramite: true,
        },
      ]
      mockCatalogoTramiteRepository.buscarPorIds.mockResolvedValue(
        catalogoTramites
      )
      mockTramiteRepository.insertar.mockResolvedValue(catalogoTramites)
      mockGobBoService.obtenerTramiteDetalle.mockResolvedValue({})

      const result = await service.habilitar(habilitarDto, sesion)
      expect(catalogoTramiteRepository.buscarPorIds).toHaveBeenCalledWith(
        ['t1', 't2'],
        expect.anything()
      )
      expect(gobBoService.obtenerTramiteDetalle).toHaveBeenCalledWith('t1')
      expect(tramiteRepository.insertar).toHaveBeenCalled()
      expect(result).toEqual(catalogoTramites)
    })

    it('No deberia retornar nada', async () => {
      const habilitarDto = { idsTramites: [] }
      const sesion = {
        idEntidad: 'entidad1',
        usuarioAuditoria: 'user1',
        idRol: ' idRol',
        nombreRol: 'fake',
      }
      mockCatalogoTramiteRepository.buscarPorIds.mockResolvedValue([])

      const result = await service.habilitar(habilitarDto, sesion)
      expect(result).toBeUndefined()
    })
  })
})
