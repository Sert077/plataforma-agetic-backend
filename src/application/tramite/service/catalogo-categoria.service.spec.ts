import { Test, TestingModule } from '@nestjs/testing'
import { CatalogoCategoriaService } from './catalogo-categoria.service'
import { CatalogoCategoriaRepository } from '../repository/catalogo-categoria.repository'
import { CatalogoTramiteCategoriaRepository } from '../repository/catalogo-tramite-categoria.repository'
import { GobBoService } from '@/core/external-services/gobbo/gobbo.service'
import { TramiteCategoriasSincro } from '../interfaces/TramiteCategoriaSincro'
import { EntityManager } from 'typeorm'
import { CatalogoTramiteCategoriaDto } from '../dto'
import { CatalogoTramiteCategoriaEstado } from '@/application/entidad/constants'
import { GobBoCategoriaDto } from '@/core/external-services/gobbo/gobbo.dto'

describe('CatalogoCategoriaService', () => {
  let service: CatalogoCategoriaService
  let catalogoCategoriaRepository: CatalogoCategoriaRepository
  let catalogoTramiteCategoriaRepository: CatalogoTramiteCategoriaRepository
  let gobBoService: GobBoService

  const mockCatalogoCategoriaRepository = {
    buscarPorIdsCategoria: jest.fn(),
    insertar: jest.fn(),
    runTransaction: jest.fn(),
  }

  const mockCatalogoTramiteCategoriaRepository = {
    insertar: jest.fn(),
  }

  const mockGobBoService = {
    obtenerCategorias: jest.fn(),
  }

  const mockEntityManager = {} as unknown as EntityManager

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogoCategoriaService,
        {
          provide: CatalogoCategoriaRepository,
          useValue: mockCatalogoCategoriaRepository,
        },
        {
          provide: CatalogoTramiteCategoriaRepository,
          useValue: mockCatalogoTramiteCategoriaRepository,
        },
        {
          provide: GobBoService,
          useValue: mockGobBoService,
        },
      ],
    }).compile()

    service = module.get<CatalogoCategoriaService>(CatalogoCategoriaService)
    catalogoCategoriaRepository = module.get<CatalogoCategoriaRepository>(
      CatalogoCategoriaRepository
    )
    catalogoTramiteCategoriaRepository =
      module.get<CatalogoTramiteCategoriaRepository>(
        CatalogoTramiteCategoriaRepository
      )
    gobBoService = module.get<GobBoService>(GobBoService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('sincronizarTramitesCategorias', () => {
    it('Deberia retornar los ids de los nuevos registros en catalogo-tramites-categorias', async () => {
      const usuarioAuditoria = 'userAudit1'
      const datosAsincronizar: TramiteCategoriasSincro[] = [
        { id_tramite: '1', categorias: '1,2' },
        { id_tramite: '2', categorias: '3' },
      ]

      mockCatalogoCategoriaRepository.buscarPorIdsCategoria.mockImplementation(
        async (ids) => {
          return await Promise.resolve(
            ids.map((id: string) => ({
              id: String(id),
            }))
          )
        }
      )

      const insertData: CatalogoTramiteCategoriaDto[] = [
        {
          idCatalogoTramite: '1',
          idCatalogoCategoria: '1',
          estado: CatalogoTramiteCategoriaEstado.ACTIVO,
        },
        {
          idCatalogoTramite: '1',
          idCatalogoCategoria: '2',
          estado: CatalogoTramiteCategoriaEstado.ACTIVO,
        },
        {
          idCatalogoTramite: '2',
          idCatalogoCategoria: '3',
          estado: CatalogoTramiteCategoriaEstado.ACTIVO,
        },
      ]
      const expectedResult = {
        ids: insertData.map((data) => data.idCatalogoCategoria),
      }
      mockCatalogoTramiteCategoriaRepository.insertar.mockResolvedValue(
        expectedResult
      )

      const result = await service.sincronizarTramitesCategorias(
        usuarioAuditoria,
        datosAsincronizar
      )

      expect(
        catalogoCategoriaRepository.buscarPorIdsCategoria
      ).toHaveBeenCalledTimes(2)
      expect(
        catalogoCategoriaRepository.buscarPorIdsCategoria
      ).toHaveBeenCalledWith([1, 2])
      expect(
        catalogoCategoriaRepository.buscarPorIdsCategoria
      ).toHaveBeenCalledWith([3])

      expect(catalogoTramiteCategoriaRepository.insertar).toHaveBeenCalledWith(
        expect.arrayContaining(insertData),
        usuarioAuditoria
      )

      expect(result).toBe(expectedResult)
      expect(datosAsincronizar[0].categorias).toBe('1,2')
      expect(datosAsincronizar[1].categorias).toBe('3')
    })
  })

  describe('sincronizarCategorias', () => {
    it('Deberia retornar los ids de las nuevas catagorias', async () => {
      const usuarioAuditoria = 'user2'
      const categoriasFromGobBo: GobBoCategoriaDto[] = [
        {
          id: 1,
          nombre: 'Cat1',
          slug: 'cat1',
          descripcion: 'desc1',
          icono: 'iconoFAke',
        },
        {
          id: 2,
          nombre: 'Cat2',
          slug: 'cat2',
          descripcion: 'desc2',
          icono: 'iconoFAke',
        },
      ]

      const expectedResult = { ids: ['idnewCat1', 'idnewCat2'] }
      mockGobBoService.obtenerCategorias.mockResolvedValue(categoriasFromGobBo)

      mockCatalogoCategoriaRepository.insertar.mockResolvedValue(expectedResult)

      mockCatalogoCategoriaRepository.runTransaction.mockImplementation(
        async (op) => {
          return await op(mockEntityManager)
        }
      )

      const result = await service.sincronizarCategorias(usuarioAuditoria)

      expect(gobBoService.obtenerCategorias).toHaveBeenCalled()
      expect(
        catalogoCategoriaRepository.buscarPorIdsCategoria
      ).toHaveBeenCalledWith([1, 2], mockEntityManager)
      expect(catalogoCategoriaRepository.insertar).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ idCategoria: 1 }),
          expect.not.objectContaining({ idCategoria: 2 }),
        ]),
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toBe(expectedResult)
    })
  })
})
