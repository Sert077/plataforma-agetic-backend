import { FormularioService } from '@/application/entidad/service/formulario.service'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { TramiteAprobacionEstado } from '@/application/tramite/constants'
import { TramiteAprobacion } from '@/application/tramite/entity/tramite-aprobacion.entity'
import { TramiteArchivo } from '@/application/tramite/entity/tramite-archivo.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { USUARIO_SISTEMA } from '@/common/constants'
import { NotificacionMultipleDto } from '@/core/external-services/aprobacionCD/dto/aprobacion.dto'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { Test, TestingModule } from '@nestjs/testing'
import { BitacoraTramiteService } from '../../bitacora-tramite.service'
import { TramiteAprobacionService } from '../../tramite-aprobacion.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramiteFormularioService } from './tramite-formulario.service'
import { TransicionFormularioService } from './transicion-formulario.service'

describe('TransicionFormularioService', () => {
  let service: TransicionFormularioService
  let tramiteAprobacionService: jest.Mocked<TramiteAprobacionService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransicionFormularioService,
        {
          provide: TramiteFormularioService,
          useValue: {
            reclamarTramite: jest.fn(),
            continuarFormulario: jest.fn(),
            rechazarFormulario: jest.fn(),
            observarFormulario: jest.fn(),
            guardaFormulario: jest.fn(),
            solicitarAprobacionFormulario: jest.fn(),
            procesarNotificacion: jest.fn(),
            firmaFormulario: jest.fn(),
          },
        },
        {
          provide: TramiteAprobacionService,
          useValue: {
            buscarPorUuidDocumento: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionService,
          useValue: {},
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {},
        },
        {
          provide: TramitePasoService,
          useValue: {},
        },
        {
          provide: BitacoraTramiteService,
          useValue: {},
        },
        {
          provide: ConexionService,
          useValue: {},
        },
        {
          provide: FormularioService,
          useValue: {},
        },
        {
          provide: EventEmitter2,
          useValue: {},
        },
      ],
    }).compile()

    service = module.get<TransicionFormularioService>(
      TransicionFormularioService
    )
    tramiteAprobacionService = module.get(TramiteAprobacionService)
  })

  describe('handleNotificacionAprobaciones', () => {
    it('debería procesar la notificación del servicio de aprobaciones', async () => {
      const tramiteAprobacion = new TramiteAprobacion({
        id: 'ta0001',
        idTramiteArchivo: 'ta0001',
        tramiteArchivo: new TramiteArchivo({
          id: 'ta0001',
          idTramiteCertificacion: 'tc0001',
        }),
      })
      tramiteAprobacionService.buscarPorUuidDocumento.mockResolvedValue(
        tramiteAprobacion
      )
      const spyEjecutar = jest
        .spyOn(service, 'ejecutar')
        .mockResolvedValue(true)

      const notificacionMultiple = {
        aceptado: true,
        documentos: [
          {
            uuidDocumento: 'd0001',
            introducido: true,
          },
        ],
      } as NotificacionMultipleDto
      await service.handleNotificacionAprobaciones(notificacionMultiple)

      expect(tramiteAprobacionService.buscarPorUuidDocumento).toHaveBeenCalled()
      expect(spyEjecutar).toHaveBeenCalledWith('notificar_aprobado', {
        idTramiteCertificacion: 'tc0001',
        item: notificacionMultiple.documentos[0],
        tramiteAprobacion,
        estado: TramiteAprobacionEstado.APROBADO,
        session: {
          usuarioAuditoria: USUARIO_SISTEMA,
          idRol: 'id-sistema',
          nombreRol: 'Sistema',
        },
      })
    })
  })
})
