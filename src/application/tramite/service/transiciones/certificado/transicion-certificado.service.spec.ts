import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import {
  EstadoCertificado,
  EstadoFormulario,
} from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { SesionDto } from '@/common/dto/sesion.dto'
import { BadRequestException } from '@nestjs/common'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { Test, TestingModule } from '@nestjs/testing'
import { BitacoraTramiteService } from '../../bitacora-tramite.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramiteCertificadoService } from './tramite-certificado.service'
import { TransicionCertificadoService } from './transicion-certificado.service'

jest.mock('src/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('TransicionCertificadoService', () => {
  let service: TransicionCertificadoService
  let tramiteCertificacionService: jest.Mocked<TramiteCertificacionService>
  let tramiteCertificadoService: jest.Mocked<TramiteCertificadoService>
  let tramitePasoService: jest.Mocked<TramitePasoService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransicionCertificadoService,
        {
          provide: TramiteCertificadoService,
          useValue: {
            reclamarCertificado: jest.fn(),
            firmarCertificado: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionService,
          useValue: {
            buscarPorId: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {},
        },
        {
          provide: TramitePasoService,
          useValue: {
            actualizar: jest.fn(),
          },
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

    service = module.get<TransicionCertificadoService>(
      TransicionCertificadoService
    )
    tramiteCertificacionService = module.get(TramiteCertificacionService)
    tramitePasoService = module.get(TramitePasoService)
    tramiteCertificadoService = module.get(TramiteCertificadoService)
  })

  describe('ejecutar', () => {
    it('debería procesar la transición CERTIFICADO GENERADO a PARA FIRMA al llamar a la transición "reclamar"', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          estadoEditable: EstadoCertificado.CERTIFICADO_GENERADO,
          nodo: new Nodo({ tipo: NodoTipo.CERTIFICADO }),
        }),
      })

      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tc0001' })
      tramiteCertificadoService.reclamarCertificado.mockResolvedValue({
        idTramiteCertificacion: 'tc0001',
      })

      const idTramiteCertificacion = 'tc0001'
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      await service.ejecutar('reclamar', {
        idTramiteCertificacion,
        session,
        undefined,
      })

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        tramiteCertificacion.tramitePasoActual.id,
        {
          estadoEditable: EstadoCertificado.PARA_FIRMA,
        },
        session.usuarioAuditoria,
        undefined
      )
    })

    it('debería lanzar un error al llamar a la transición "firmar", si el nodo actual no es de tipo CERTIFICADO', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          estadoEditable: EstadoFormulario.PENDIENTE,
          nodo: new Nodo({ tipo: NodoTipo.FORM }),
        }),
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )

      const idTramiteCertificacion = 'tc0001'
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const firmarCertificado = () =>
        service.ejecutar('firmar', {
          idTramiteCertificacion,
          session,
          undefined,
        })

      await expect(firmarCertificado()).rejects.toBeInstanceOf(
        BadRequestException
      )
      await expect(firmarCertificado()).rejects.toThrow(
        'firmar, no es una transición valida para el nodo actual (formulario)'
      )
    })
  })
})
