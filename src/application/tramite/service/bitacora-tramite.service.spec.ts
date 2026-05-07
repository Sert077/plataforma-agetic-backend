import { Test, TestingModule } from '@nestjs/testing'
import { BitacoraTramiteService } from './bitacora-tramite.service'
import { BitacoraTramiteRepository } from '../repository/bitacora-tramite.repository'
import { TramitePasoService } from './tramite-paso.service'
import { CrearBitacoraTramiteDto } from '../dto'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { Order } from '@/common/constants'

describe('BitacoraTramiteService', () => {
  let service: BitacoraTramiteService
  let bitacoraTramiteRepository: BitacoraTramiteRepository
  let tramitePasoService: TramitePasoService

  const mockBitacoraTramiteRepository = {
    crear: jest.fn(),
    listar: jest.fn(),
  }

  const mockTramitePasoService = {
    obtenerPorId: jest.fn(),
  }

  const mockEntityManager = {} as unknown as import('typeorm').EntityManager

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BitacoraTramiteService,
        {
          provide: BitacoraTramiteRepository,
          useValue: mockBitacoraTramiteRepository,
        },
        {
          provide: TramitePasoService,
          useValue: mockTramitePasoService,
        },
      ],
    }).compile()

    service = module.get<BitacoraTramiteService>(BitacoraTramiteService)
    bitacoraTramiteRepository = module.get<BitacoraTramiteRepository>(
      BitacoraTramiteRepository
    )
    tramitePasoService = module.get<TramitePasoService>(TramitePasoService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('crear', () => {
    it('Deberia retornar la creacion de Regitro en Bitacora', async () => {
      const data: CrearBitacoraTramiteDto = {
        idTramitePaso: '123',
        estadoPaso: 'Estado_Test',
      }
      const usuarioAuditoria = 'userAuditTest'

      const expectedResult = { id: 'bitacora1', ...data }
      mockTramitePasoService.obtenerPorId.mockResolvedValue(data.idTramitePaso)
      mockBitacoraTramiteRepository.crear.mockResolvedValue(expectedResult)

      const result = await service.crear(
        data,
        usuarioAuditoria,
        mockEntityManager
      )

      expect(tramitePasoService.obtenerPorId).toHaveBeenCalledWith(
        data.idTramitePaso,
        mockEntityManager
      )
      expect(bitacoraTramiteRepository.crear).toHaveBeenCalledWith(
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toBe(expectedResult)
    })
  })

  describe('obtenerBitacoras', () => {
    it('Deberia obtener las bitacoras relacionadas a un tramite Certificacion', async () => {
      const idTramiteCertificacion = '123'
      const paginacionQueryDto: PaginacionQueryDto = {
        pagina: 1,
        limite: 10,
        descendente: false,
        orden: '',
        saltar: 1,
        sentido: Order.ASC,
      }

      const expectedResult = [
        { id: 'bitacora1', idTramiteCertificacion },
        { id: 'bitacora2', idTramiteCertificacion },
      ]
      mockBitacoraTramiteRepository.listar.mockResolvedValue(expectedResult)

      const result = await service.obtenerBitacoras(
        idTramiteCertificacion,
        paginacionQueryDto,
        mockEntityManager
      )

      expect(bitacoraTramiteRepository.listar).toHaveBeenCalledWith(
        idTramiteCertificacion,
        paginacionQueryDto,
        mockEntityManager
      )
      expect(result).toBe(expectedResult)
    })
  })
})
