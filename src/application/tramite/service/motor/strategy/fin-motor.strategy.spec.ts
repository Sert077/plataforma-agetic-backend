import { Nodo } from '@/application/flujo/entity'
import {
  EstadoNodoFin,
  TramiteCertificacionEstado,
} from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { socktService } from '@/core/events/service/socket.service'
import { Test, TestingModule } from '@nestjs/testing'
import { TramitePasoService } from '../../tramite-paso.service'
import { FinPasoStrategy } from './fin-motor.strategy'

describe('FinPasoStrategy', () => {
  let service: FinPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let tramiteCertificacionRepository: jest.Mocked<TramiteCertificacionRepository>
  let socket: jest.Mocked<socktService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FinPasoStrategy,
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {
            actualizar: jest.fn(),
          },
        },
        {
          provide: socktService,
          useValue: {
            emitir: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<FinPasoStrategy>(FinPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    tramiteCertificacionRepository = module.get(TramiteCertificacionRepository)
    socket = module.get(socktService)
  })

  describe('crearTramitePaso', () => {
    it('debería retornar un paso de trámite', async () => {
      const idNodo = '0001'
      const idTramiteCertificacion = '0002'
      const tramitePaso = new TramitePaso({
        id: idNodo,
        idTramiteCertificacion,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
      })
      tramitePasoService.crear.mockResolvedValue(tramitePaso)

      const result = await service.crearTramitePaso(
        idNodo,
        idTramiteCertificacion
      )

      expect(result).toEqual(tramitePaso)
    })
  })

  describe('ejecutarNodo', () => {
    it('debería retornar true si la ejecución del nodo fue exitosa', async () => {
      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
      })
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })
      tramiteCertificacionRepository.actualizar.mockResolvedValue({} as any)
      socket.emitir.mockReturnValue(true)

      const result = await service.ejecutarNodo(
        idTramitePaso,
        {} as Nodo,
        tramiteCertificacion
      )

      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
          estadoEditable: EstadoNodoFin.CONCLUIDO,
          fechaConclusionAtencion: expect.any(Date),
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(tramiteCertificacionRepository.actualizar).toHaveBeenCalledWith(
        tramiteCertificacion.id,
        {
          estado: TramiteCertificacionEstado.FINALIZADO,
          idTramitePasoActual: idTramitePaso,
          fechaConclusion: expect.any(Date),
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })
})
