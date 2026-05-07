import { Test, TestingModule } from '@nestjs/testing'
import { DashboardService } from './dashboard.service'
import { PaginacionTramiteDto } from '@/application/tramite/dto/params-id.dto'
import { TextService } from '@/common/lib/text.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { NotFoundException } from '@nestjs/common'
import { Messages } from '@/common/constants/response-messages'
import dayjs from 'dayjs'

const session: SesionDto = {
  idRol: TextService.generateUuid(),
  idEntidad: TextService.generateUuid(),
  nombreRol: 'ADMINISTRADOR',
  usuarioAuditoria: TextService.generateUuid(),
}

describe('DashboardService', () => {
  let service: DashboardService

  const mockUsuarioRolRepository = {
    obtenerPorIdUsuarioYrol: jest.fn(),
  }

  const mockTramiteCertRepo = {
    obtenerTramitesSolicitante: jest.fn(),
    obtenerFrecuenciasConcluidosPorIntervalo: jest.fn(),
    contarTramitesConcluidosPorEntidades: jest.fn(),
    obtenerPopularesPorIntervalo: jest.fn(),
    contarTramitesEnCursoPorEntidades: jest.fn(),
    contarTramitesRechazadosPorEntidades: jest.fn(),
    contarTramitesParaFirmaPorEntidades: jest.fn(),
    obtenerFrecuenciasSolicitudesPorIntervalo: jest.fn(),
    obtenerGruposTramitesYSolicitudes: jest.fn(),
    contarTramitesAtendidosPorEntidadOperador: jest.fn(),
    obtenerFrecuenciasDeFallasPorIntervalo: jest.fn(),
    obtenerGruposTramitesYFallas: jest.fn(),
    contarTramitesFallidosPorEntidades: jest.fn(),
    contarTramitesAtendidosPorEntidadSupervisor: jest.fn(),
    contarTramitesLiberadosPorEntidades: jest.fn(),
    contarTramitesTotalesPorEntidades: jest.fn(),
  }

  const mockEntidadArbolService = {
    obtenerEntidadesHijas: jest.fn(),
  }

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: TramiteCertificacionRepository,
          useValue: mockTramiteCertRepo,
        },
        {
          provide: UsuarioRolRepository,
          useValue: mockUsuarioRolRepository,
        },

        {
          provide: EntidadArbolService,
          useValue: mockEntidadArbolService,
        },
      ],
    }).compile()

    service = module.get<DashboardService>(DashboardService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('listar', () => {
    it('Debería obtener la lista de componentes de dashboard', async () => {
      const idUsuarioRol = TextService.generateUuid()
      mockUsuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue({
        id: idUsuarioRol,
      })
      mockTramiteCertRepo.obtenerTramitesSolicitante.mockResolvedValue([
        [
          {
            id: TextService.generateUuid(),
            tramitePasoActual: {
              idUsuarioRol: idUsuarioRol,
            },
            fechaCreacion: dayjs().format('YYYY-MM-DD'),
            tramite: {
              nombre: 'TRAMITE A',
              descripcion: 'DESCRIPCION A',
              entidad: {
                nombre: 'MINECOOP',
              },
            },
          },
        ],
        1,
      ])
      const paginacion = new PaginacionTramiteDto()
      const result = await service.listar(paginacion, session)

      expect(result).toBeInstanceOf(Array)
      expect(result.length).toEqual(4)
    })

    it('Debería lanzar NotFoundException si no encuentra al usuario', async () => {
      mockUsuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(null)
      const paginacion = new PaginacionTramiteDto()

      await expect(service.listar(paginacion, session)).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('obtenerDatosEntidad', () => {
    const idEntidad = TextService.generateUuid()
    const fecha = new Date()

    mockEntidadArbolService.obtenerEntidadesHijas.mockResolvedValue([
      { id: idEntidad },
    ])
    mockTramiteCertRepo.obtenerFrecuenciasConcluidosPorIntervalo.mockResolvedValue(
      []
    )
    mockTramiteCertRepo.obtenerPopularesPorIntervalo.mockResolvedValue([
      { nombre: 'Trámite A', cantidad: 10 },
      { nombre: 'Trámite B', cantidad: 8 },
      { nombre: 'Trámite C', cantidad: 7 },
      { nombre: 'Trámite D', cantidad: 5 },
      { nombre: 'Trámite E', cantidad: 3 },
      { nombre: 'Trámite F', cantidad: 2 },
    ])

    it('Debería obtener los datos de entidad', async () => {
      const result = await service.obtenerDatosEntidad(idEntidad, fecha)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgets')
      expect(result.widgets).toBeInstanceOf(Array)
      expect(result.widgets.length).toEqual(4)
      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgets')
      expect(result.widgets).toBeInstanceOf(Array)
      expect(result.widgets.length).toEqual(4)
    })

    it('Debería obtener los datos de entidad con datos de trámites', async () => {
      mockTramiteCertRepo.contarTramitesEnCursoPorEntidades.mockResolvedValue(5)
      mockTramiteCertRepo.contarTramitesConcluidosPorEntidades.mockResolvedValue(
        1
      )
      mockTramiteCertRepo.contarTramitesRechazadosPorEntidades.mockResolvedValue(
        2
      )

      const result = await service.obtenerDatosEntidad(idEntidad, fecha)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgets')
      expect(result.widgets).toBeInstanceOf(Array)
      expect(result.widgets.length).toEqual(4)
      expect(result.widgets[0]).toEqual({
        nombre: 'Trámites en curso',
        cantidad: 5,
        icono: 'solar:clipboard-text-bold-duotone',
      })
      expect(result.widgets[1]).toEqual({
        nombre: 'Trámites concluidos',
        cantidad: 1,
        icono: 'solar:clipboard-check-bold-duotone',
      })
      expect(result.widgets[2]).toEqual({
        nombre: 'Trámites rechazados',
        cantidad: 2,
        icono: 'solar:clipboard-remove-bold-duotone',
      })
      expect(result.widgets[3]).toEqual({
        nombre: 'Trámites totales',
        cantidad: 8,
        icono: 'solar:clipboard-bold-duotone',
      })
    })
  })

  describe('obtenerDatosOperador', () => {
    const idEntidad = TextService.generateUuid()
    const fecha = new Date()

    it('Debería obtener los datos de operador', async () => {
      mockEntidadArbolService.obtenerEntidadesHijas.mockResolvedValue([
        { id: idEntidad },
      ])
      mockUsuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue({
        id: TextService.generateUuid(),
      })

      const result = await service.obtenerDatosOperador(
        idEntidad,
        session,
        fecha
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgets')
      expect(result.widgets).toBeInstanceOf(Array)
      expect(result.widgets.length).toEqual(5)
    })

    it('Debería obtener los datos de operador con datos de trámites', async () => {
      mockTramiteCertRepo.contarTramitesConcluidosPorEntidades.mockResolvedValue(
        5
      )
      mockTramiteCertRepo.contarTramitesEnCursoPorEntidades.mockResolvedValue(1)
      mockTramiteCertRepo.contarTramitesRechazadosPorEntidades.mockResolvedValue(
        2
      )
      mockTramiteCertRepo.contarTramitesAtendidosPorEntidadOperador.mockResolvedValue(
        3
      )
      mockTramiteCertRepo.contarTramitesParaFirmaPorEntidades.mockResolvedValue(
        1
      )
      const result = await service.obtenerDatosOperador(
        idEntidad,
        session,
        fecha
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgets')
      expect(result.widgets).toBeInstanceOf(Array)
      expect(result.widgets.length).toEqual(5)
      expect(result.widgets[0]).toEqual({
        nombre: 'Trámites atendidos',
        icono: 'solar:bill-check-bold-duotone',
        cantidad: 3,
      })
      expect(result.widgets[1]).toEqual({
        nombre: 'Trámites en curso',
        icono: 'solar:clipboard-text-bold-duotone',
        cantidad: 1,
      })
      expect(result.widgets[2]).toEqual({
        nombre: 'Trámites para firma',
        icono: 'solar:document-add-bold-duotone',
        cantidad: 1,
      })
      expect(result.widgets[3]).toEqual({
        nombre: 'Trámites concluidos',
        icono: 'solar:clipboard-check-bold-duotone',
        cantidad: 5,
      })
      expect(result.widgets[4]).toEqual({
        nombre: 'Trámites rechazados',
        icono: 'solar:clipboard-remove-bold-duotone',
        cantidad: 2,
      })
    })

    it('Debería obtener los datos de operador con datos vacios', async () => {
      mockTramiteCertRepo.contarTramitesConcluidosPorEntidades.mockResolvedValue(
        undefined
      )
      mockTramiteCertRepo.contarTramitesEnCursoPorEntidades.mockResolvedValue(
        undefined
      )
      mockTramiteCertRepo.contarTramitesRechazadosPorEntidades.mockResolvedValue(
        undefined
      )
      mockTramiteCertRepo.contarTramitesAtendidosPorEntidadOperador.mockResolvedValue(
        undefined
      )
      const result = await service.obtenerDatosOperador(
        idEntidad,
        session,
        fecha
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgets')
      expect(result.widgets).toBeInstanceOf(Array)
      expect(result.widgets.length).toEqual(5)
      expect(result.widgets[0]).toEqual({
        nombre: 'Trámites atendidos',
        icono: 'solar:bill-check-bold-duotone',
        cantidad: 0,
      })
      expect(result.widgets[1]).toEqual({
        nombre: 'Trámites en curso',
        icono: 'solar:clipboard-text-bold-duotone',
        cantidad: 0,
      })
      expect(result.widgets[2]).toEqual({
        nombre: 'Trámites para firma',
        icono: 'solar:document-add-bold-duotone',
        cantidad: 1,
      })
      expect(result.widgets[3]).toEqual({
        nombre: 'Trámites concluidos',
        icono: 'solar:clipboard-check-bold-duotone',
        cantidad: 0,
      })
      expect(result.widgets[4]).toEqual({
        nombre: 'Trámites rechazados',
        icono: 'solar:clipboard-remove-bold-duotone',
        cantidad: 0,
      })
    })

    it('Debería lanzar excepción cuando no se encuentra el operador', async () => {
      mockUsuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(null)

      await expect(
        service.obtenerDatosOperador(idEntidad, session, fecha)
      ).rejects.toThrow(new NotFoundException(Messages.INVALID_USER))
    })
  })

  describe('obtenerDatosSupervisor', () => {
    it('Debería retornar información para el supervisor', async () => {
      const idEntidad = TextService.generateUuid()
      const fecha = new Date()

      mockTramiteCertRepo.obtenerGruposTramitesYFallas.mockResolvedValue([
        { nombre: 'Trámite A', cantidad: 10 },
        { nombre: 'Trámite B', cantidad: 8 },
        { nombre: 'Trámite C', cantidad: 7 },
        { nombre: 'Trámite D', cantidad: 5 },
        { nombre: 'Trámite E', cantidad: 3 },
        { nombre: 'Trámite F', cantidad: 2 },
      ])
      mockTramiteCertRepo.contarTramitesLiberadosPorEntidades.mockResolvedValue(
        5
      )
      mockTramiteCertRepo.contarTramitesAtendidosPorEntidadSupervisor.mockResolvedValue(
        3
      )
      mockTramiteCertRepo.contarTramitesFallidosPorEntidades.mockResolvedValue(
        4
      )
      mockTramiteCertRepo.contarTramitesTotalesPorEntidades.mockResolvedValue(
        12
      )

      const result = await service.obtenerDatosSupervisor(
        idEntidad,
        session.usuarioAuditoria,
        fecha
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgetsEntidad')
      expect(result.widgetsEntidad).toBeInstanceOf(Array)
      expect(result.widgetsEntidad.length).toEqual(4)
      expect(result.widgetsEntidad[0]).toEqual({
        nombre: 'Trámites liberados',
        cantidad: 5,
        icono: 'solar:lock-keyhole-minimalistic-unlocked-bold-duotone',
      })
      expect(result.widgetsEntidad[1]).toEqual({
        nombre: 'Trámites atendidos',
        cantidad: 3,
        icono: 'solar:bill-check-bold-duotone',
      })
      expect(result.widgetsEntidad[2]).toEqual({
        nombre: 'Trámites fallidos',
        cantidad: 4,
        icono: 'solar:bill-cross-bold-duotone',
      })
      expect(result.widgetsEntidad[3]).toEqual({
        nombre: 'Trámites totales',
        cantidad: 12,
        icono: 'solar:bill-list-bold-duotone',
      })
    })

    it('Debería retornar información para el supervisor con datos vacíos', async () => {
      const idEntidad = TextService.generateUuid()
      const fecha = new Date()

      mockTramiteCertRepo.obtenerGruposTramitesYFallas.mockResolvedValue([])
      mockTramiteCertRepo.contarTramitesLiberadosPorEntidades.mockResolvedValue(
        undefined
      )
      mockTramiteCertRepo.contarTramitesAtendidosPorEntidadSupervisor.mockResolvedValue(
        undefined
      )
      mockTramiteCertRepo.contarTramitesFallidosPorEntidades.mockResolvedValue(
        undefined
      )
      mockTramiteCertRepo.contarTramitesTotalesPorEntidades.mockResolvedValue(
        undefined
      )

      const result = await service.obtenerDatosSupervisor(
        idEntidad,
        session.usuarioAuditoria,
        fecha
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('widgetsEntidad')
      expect(result.widgetsEntidad).toBeInstanceOf(Array)
      expect(result.widgetsEntidad.length).toEqual(4)
      expect(result.widgetsEntidad[0]).toEqual({
        nombre: 'Trámites liberados',
        cantidad: 0,
        icono: 'solar:lock-keyhole-minimalistic-unlocked-bold-duotone',
      })
      expect(result.widgetsEntidad[1]).toEqual({
        nombre: 'Trámites atendidos',
        cantidad: 0,
        icono: 'solar:bill-check-bold-duotone',
      })
      expect(result.widgetsEntidad[2]).toEqual({
        nombre: 'Trámites fallidos',
        cantidad: 0,
        icono: 'solar:bill-cross-bold-duotone',
      })
      expect(result.widgetsEntidad[3]).toEqual({
        nombre: 'Trámites totales',
        cantidad: 0,
        icono: 'solar:bill-list-bold-duotone',
      })
    })
  })
})
