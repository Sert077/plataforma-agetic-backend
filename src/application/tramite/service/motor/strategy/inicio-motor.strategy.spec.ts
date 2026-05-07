import { Nodo } from '@/application/flujo/entity'
import { EstadoNodoInicio } from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Test, TestingModule } from '@nestjs/testing'
import { TramitePasoService } from '../../tramite-paso.service'
import { InicioPasoStrategy } from './inicio-motor.strategy'

describe('InicioPasoStrategy', () => {
  let service: InicioPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InicioPasoStrategy,
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<InicioPasoStrategy>(InicioPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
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

      const result = await service.ejecutarNodo(
        idTramitePaso,
        {} as Nodo,
        tramiteCertificacion
      )

      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
          estadoEditable: EstadoNodoInicio.INICIADO,
          fechaConclusionAtencion: expect.any(Date),
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })
})
