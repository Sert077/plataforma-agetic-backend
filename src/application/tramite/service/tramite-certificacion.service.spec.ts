import { Test, TestingModule } from '@nestjs/testing'
import { TramiteCertificacionService } from './tramite-certificacion.service'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { FlujoRepository } from '@/application/flujo/repository'
import { CierreRepository } from '@/application/entidad/repository'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { GrupoRepository } from '@/core/usuario/repository/grupo.repository'
import { BitacoraTramiteService } from './bitacora-tramite.service'
import { TramitePasoService } from './tramite-paso.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { TramiteArchivoService } from './tramite-archivo.service'
import { FlujoService } from '@/application/flujo/service/flujo.service'
import { TramitePasoOperadorService } from './tramite-paso-operador.service'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { UsuarioRolService } from '@/core/authorization/service/usuario-rol.service'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { socktService } from '@/core/events/service/socket.service'
import { TramiteMotorService1 } from './motor/tramite-motor.service'
import { TramiteService } from './tramite.service'
import { TramiteObservacionService } from './tramite-obsercacion.service'
import { TramiteNotificacionService } from './tramite-notificacion.service'
import { QRService } from '@/core/external-services/qr-documentos-digitales/qr.service'
import { AsignacionAgenciaService } from './asignacion-agencia.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { NotFoundException } from '@nestjs/common'
import { RolEnum } from '@/core/authorization/rol.enum'
import { StatusBandejaTramitePaso } from '@/common/constants'
import {
  CaminoTramiteCertificacion,
  TramiteCertificacionTipo,
} from '../constants'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'
import { Rol } from '@/core/authorization/entity/rol.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Tramite } from '../entity/tramite.entity'
import { Entidad } from '@/application/entidad/entity'
import { TramitePaso } from '../entity/tramite-paso.entity'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { NodoTipo } from '@/application/flujo/constant'

// src/application/tramite/service/tramite-certificacion.service.test.ts

const mockRepo = {
  crear: jest.fn(),
  actualizar: jest.fn(),
  listar: jest.fn(),
  obtenerPorId: jest.fn(),
  buscarPorId: jest.fn(),
  buscarPorCodigoTransaccion: jest.fn(),
  runTransaction: jest.fn((op) => op({})),
  inactivarTramiteCertificacion: jest.fn(),
  bandejaMisSolicitudesSolicitante: jest.fn(),
  obtenerTramitesSolicitante: jest.fn(),
  obtenerTramitesOperador: jest.fn(),
  buscarFlujosPorIdTramite: jest.fn(),
  obtenerTramitesPendientesDerivadosAGrupos: jest.fn(),
  obtenerPasosNodos: jest.fn(),
  obtenerCantidadTramitesSolicitante: jest.fn(),
  obtenerCantidadTramitesSinAsignacion: jest.fn(),
  obtenerCantidadTramitesOperador: jest.fn(),
  obtenerTramiteCertificacionSeguimiento: jest.fn(),
  obtenerTramiteCertificacionFirmar: jest.fn(),
  obtenerInfoInicial: jest.fn(),
  obtenerArchivosPorTramiteCertificacion: jest.fn(),
  obtenerTramitesIOP: jest.fn(),
  obtenerTramitesPendientesNotificacion: jest.fn(),
}
const mockFlujoRepo = { buscarPorIdFlujo: jest.fn() }
const mockCierreRepo = {}
const mockUsuarioRolRepo = {
  obtenerPorIdUsuarioYrol: jest.fn(),
  buscarPorId: jest.fn(),
  obtenerPorIdUsuarioYrolYIdEntidad: jest.fn(),
}
const mockGrupoRepo = { listarGruposDeUnUsuario: jest.fn() }
const mockBitacoraTramiteService = {
  obtenerBitacoras: jest.fn(),
  crear: jest.fn(),
}
const mockTramitePasoService = {
  obtenerInfoPasoPorId: jest.fn(),
  obtenerPasosPorIdTramiteCertificacion: jest.fn(),
  listar: jest.fn(),
  obtenerTodosLosPasosPorIdTramiteCertificacionValidacion: jest.fn(),
  actualizar: jest.fn(),
  crear: jest.fn(),
  obtenerCantidadPasosPorTipo: jest.fn(),
  generarFormularioSolicitudPdf: jest.fn(),
  validacionAccesoAInformacion: jest.fn(),
  obtenerPasosCertificado: jest.fn(),
}
const mockFormularioService = { obtenerPorId: jest.fn() }
const mockEntidadService = {
  obtenerArbolEntidad: jest.fn(),
  esUnidadCertificadora: jest.fn(),
  sonEntidadesHijas: jest.fn(),
}
const mockNodoService = {
  obtenerNodoInicioDeUnFlujo: jest.fn(),
  buscarPorId: jest.fn(),
  listarSinConfiguraciones: jest.fn(),
  obtenerRecurso: jest.fn(),
}
const mockTramiteArchivoService = {
  obtenerArchivosPorTipoPorIdPaso: jest.fn(),
  obtenerArchivosDetalleDeUnTramitePaso: jest.fn(),
  obtenerFormDetallePorIdTramitePaso: jest.fn(),
  obtenerArchivosFormulario: jest.fn(),
  actualizar: jest.fn(),
  obtenerArchivosTipoCertificadoPorIdPaso: jest.fn(),
  obtenerArchivoPorCodigoTransaccion: jest.fn(),
}
const mockFlujoService = {
  buscarPorId: jest.fn(),
  buscarPorIdTramite: jest.fn(),
}
const mockTramitePasoOperadorService = {
  actualizarObservacionInactivar: jest.fn(),
  crear: jest.fn(),
}
const mockConexionService = { obtenerConexionesDeUnNodo: jest.fn() }
const mockUsuarioRolService = { obtenerPorIdUsuarioYRol: jest.fn() }
const mockEventEmitter = { emit: jest.fn() }
const mockSocketService = { emitir: jest.fn() }
const mockTramiteMotorService = {
  procesarInicio: jest.fn(),
  notificacionAsincrona: jest.fn(),
}
const mockTramiteService = { buscarPorId: jest.fn() }
const mockTramiteObservacionService = { tieneObservacionesActivas: jest.fn() }
const mockTramiteNotificacionService = { validarEstructura: jest.fn() }
const mockQRService = { anularQR: jest.fn() }
const mockAsignacionAgenciaService = {
  obtenerAsignaciones: jest.fn(),
  desasignar: jest.fn(),
  asignar: jest.fn(),
}
const mockEntidadArbolService = { obtenerEntidadPadre: jest.fn() }
const mockUsuarioService = { obtenerPorId: jest.fn() }

describe('TramiteCertificacionService', () => {
  let service: TramiteCertificacionService

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteCertificacionService,
        { provide: TramiteCertificacionRepository, useValue: mockRepo },
        { provide: FlujoRepository, useValue: mockFlujoRepo },
        { provide: CierreRepository, useValue: mockCierreRepo },
        { provide: UsuarioRolRepository, useValue: mockUsuarioRolRepo },
        { provide: GrupoRepository, useValue: mockGrupoRepo },
        {
          provide: BitacoraTramiteService,
          useValue: mockBitacoraTramiteService,
        },
        { provide: TramitePasoService, useValue: mockTramitePasoService },
        { provide: FormularioService, useValue: mockFormularioService },
        { provide: EntidadService, useValue: mockEntidadService },
        { provide: NodoService, useValue: mockNodoService },
        { provide: TramiteArchivoService, useValue: mockTramiteArchivoService },
        { provide: FlujoService, useValue: mockFlujoService },
        {
          provide: TramitePasoOperadorService,
          useValue: mockTramitePasoOperadorService,
        },
        { provide: ConexionService, useValue: mockConexionService },
        { provide: UsuarioRolService, useValue: mockUsuarioRolService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
        { provide: socktService, useValue: mockSocketService },
        { provide: TramiteMotorService1, useValue: mockTramiteMotorService },
        { provide: TramiteService, useValue: mockTramiteService },
        {
          provide: TramiteObservacionService,
          useValue: mockTramiteObservacionService,
        },
        {
          provide: TramiteNotificacionService,
          useValue: mockTramiteNotificacionService,
        },
        { provide: QRService, useValue: mockQRService },
        {
          provide: AsignacionAgenciaService,
          useValue: mockAsignacionAgenciaService,
        },
        { provide: EntidadArbolService, useValue: mockEntidadArbolService },
        { provide: UsuarioService, useValue: mockUsuarioService },
      ],
    }).compile()

    service = module.get<TramiteCertificacionService>(
      TramiteCertificacionService
    )
  })

  it('crear: debería crear un trámite de certificación y emitir un evento', async () => {
    mockTramiteService.buscarPorId.mockResolvedValue({
      id: 't1',
      idEntidad: 'e1',
    })
    mockFlujoService.buscarPorIdTramite.mockResolvedValue({
      id: 'f1',
      idTramite: 't1',
    })
    mockNodoService.obtenerNodoInicioDeUnFlujo.mockResolvedValue({ id: 'n1' })
    mockRepo.crear.mockResolvedValue({ id: 'tc1' })
    mockRepo.buscarPorId.mockResolvedValue({
      id: 'tc1',
      tramite: {
        idEntidad: 'e1',
        entidad: {
          id: 'e1',
          nombre: 'Entidad de prueba',
        },
      },
      idFlujo: 'f1',
    })
    mockFlujoRepo.buscarPorIdFlujo.mockResolvedValue({ id: 'f1' })
    mockEntidadService.obtenerArbolEntidad.mockResolvedValue({
      idRaiz: 'e1',
      entidad: { id: 'e1' },
    })
    mockTramiteMotorService.procesarInicio.mockResolvedValue({
      tramiteCertificacion: { id: 'tc1' },
      idNodoSiguiente: 'n2',
    })
    mockRepo.runTransaction.mockImplementation((op) => op({}))

    const result = await service.crear(
      't1',
      { tipo: TramiteCertificacionTipo.PRODUCCION, idFlujo: 'f1' },
      {
        usuarioAuditoria: 'u1',
        nombreRol: RolEnum.SOLICITANTE,
        idEntidad: 'e1',
        idRol: 'r1',
      }
    )
    expect(result).toBe('tc1')
    expect(mockEventEmitter.emit).toHaveBeenCalled()
  })

  it('actualizar: debería llamar al repository.actualizar', async () => {
    mockRepo.actualizar.mockResolvedValue({ affected: 1 })
    const result = await service.actualizar('tc1', { estado: 'BORRADOR' }, 'u1')
    expect(mockRepo.actualizar).toHaveBeenCalled()
    expect(result).toEqual({ affected: 1 })
  })

  it('listar: debería retornar resultados o [[], 0] si no hay datos', async () => {
    mockRepo.listar.mockResolvedValueOnce([[{ id: 1 }], 1])
    let result = await service.listar({} as any, 't1')
    expect(result).toEqual([[{ id: 1 }], 1])
    mockRepo.listar.mockResolvedValueOnce([])
    result = await service.listar({} as any, 't1')
    expect(result).toEqual([[], 0])
  })

  it('obtenerPorId: debería retornar el trámite de certificación', async () => {
    mockRepo.obtenerPorId.mockResolvedValue({ id: 'tc1' })
    const result = await service.obtenerPorId('tc1')
    expect(result).toEqual({ id: 'tc1' })
  })

  it('buscarPorId: debería retornar o lanzar excepción si no se encuentra', async () => {
    mockRepo.buscarPorId.mockResolvedValue({ id: 'tc1' })
    const result = await service.buscarPorId('tc1')
    expect(result).toEqual({ id: 'tc1' })
    mockRepo.buscarPorId.mockResolvedValue(undefined)
    await expect(service.buscarPorId('tc1')).rejects.toThrow(NotFoundException)
  })

  it('buscarPorCodigoTransaccion: debería retornar o lanzar excepción si no se encuentra', async () => {
    mockRepo.buscarPorCodigoTransaccion.mockResolvedValue({ id: 'tc1' })
    const result = await service.buscarPorCodigoTransaccion('code')
    expect(result).toEqual({ id: 'tc1' })
    mockRepo.buscarPorCodigoTransaccion.mockResolvedValue(undefined)
    await expect(service.buscarPorCodigoTransaccion('code')).rejects.toThrow(
      NotFoundException
    )
  })

  it('eliminar: debería inactivar el trámite de certificación y emitir evento', async () => {
    mockRepo.buscarPorId.mockResolvedValue({
      id: 'tc1',
      idUsuarioSolicitante: 'u1',
    })
    mockRepo.inactivarTramiteCertificacion.mockResolvedValue({ affected: 1 })
    mockRepo.runTransaction.mockImplementation((op) => op({}))
    const result = await service.eliminar('tc1', 'u1')
    expect(result).toEqual({ id: 'tc1' })
    expect(mockSocketService.emitir).toHaveBeenCalled()
  })

  it('obtenerTramitesSolictanteBandeja: debería retornar datos formateados del solicitante', async () => {
    mockUsuarioRolRepo.obtenerPorIdUsuarioYrol.mockResolvedValue({ id: 'ur1' })
    mockRepo.bandejaMisSolicitudesSolicitante.mockResolvedValue([
      [
        {
          usuario: { persona: {} },
          tramitePasoActual: { idUsuarioRol: 'ur1' },
          flujo: {
            tramite: {
              entidad: {
                cierresDescendientes: [{ raiz: { nombre: 'Entidad' } }],
              },
            },
          },
        },
      ],
      1,
    ])
    const result = await service.obtenerTramitesSolictanteBandeja({} as any, {
      usuarioAuditoria: 'u1',
      nombreRol: RolEnum.SOLICITANTE,
      idRol: 'r1',
    })
    expect(result[0][0]).toHaveProperty('nombreEntidad', 'Entidad')
  })

  it('obtenerEstadoDelTramite: debería retornar el estado correcto del trámite', () => {
    const tc = { estado: 'BORRADOR' }
    expect(service.obtenerEstadoDelTramite(tc as any, null)).toBe('BORRADOR')
    expect(
      service.obtenerEstadoDelTramite({ estado: 'OTRO' } as any, null)
    ).toBe('ERROR')
    expect(
      service.obtenerEstadoDelTramite(
        { estado: 'OTRO' } as any,
        {
          estadoCustom: 'C',
          estadoEditable: 'E',
        } as any
      )
    ).toBe('C')
    expect(
      service.obtenerEstadoDelTramite(
        { estado: 'OTRO' } as any,
        {
          estadoEditable: 'E',
        } as any
      )
    ).toBe('E')
  })

  it('obtenerTramitesPendientesBandeja: debería llamar al método correcto según el rol', async () => {
    service.obtenerTramitesOperador = jest.fn().mockResolvedValue([[], 0])
    service.obtenerTramitesSolicitante = jest.fn().mockResolvedValue([[], 0])
    let session = { nombreRol: RolEnum.OPERADOR }
    await service.obtenerTramitesPendientesBandeja({} as any, session as any)
    expect(service.obtenerTramitesOperador).toHaveBeenCalled()
    session = { nombreRol: RolEnum.SOLICITANTE }
    await service.obtenerTramitesPendientesBandeja({} as any, session as any)
    expect(service.obtenerTramitesSolicitante).toHaveBeenCalled()
  })

  it('tieneCertificado: debería retornar true si el trámite tiene certificación exitosa', () => {
    const tc = {
      tramitePasos: [
        {
          estadoEditable: 'CERTIFICACION_EXITOSA',
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        },
      ],
      estado: 'BORRADOR',
    }
    expect((service as any).tieneCertificado(tc)).toBe(true)
    tc.estado = 'ANULADO'
    expect((service as any).tieneCertificado(tc)).toBe(false)
  })

  it('obtenerInfoTramiteCertificacion: debería retornar información o lanzar excepción', async () => {
    mockRepo.buscarPorId.mockResolvedValue({
      id: 'tc1',
      tramite: { idEntidad: 'e1', entidad: {} },
      idFlujo: 'f1',
    })
    mockFlujoRepo.buscarPorIdFlujo.mockResolvedValue({ id: 'f1' })
    mockEntidadService.obtenerArbolEntidad.mockResolvedValue({ idRaiz: 'e1' })
    const result = await service.obtenerInfoTramiteCertificacion('tc1')
    expect(result).toHaveProperty('idEntidadRaiz', 'e1')
    mockRepo.buscarPorId.mockResolvedValue(undefined)
    await expect(
      service.obtenerInfoTramiteCertificacion('tc1')
    ).rejects.toThrow(NotFoundException)
  })

  it('obtenerArchivosFormularioPDF: debería llamar al servicio de archivos del trámite', async () => {
    mockTramiteArchivoService.obtenerArchivosFormulario.mockResolvedValue(['a'])
    const result = await service.obtenerArchivosFormularioPDF('tc1')
    expect(result).toEqual(['a'])
  })

  it('obtenerCertificadoPorCodigoTransaccion: debería retornar el documento base64 del certificado', async () => {
    mockTramiteArchivoService.obtenerArchivoPorCodigoTransaccion.mockResolvedValue(
      { documento: 'base64' }
    )
    const result = await service.obtenerCertificadoPorCodigoTransaccion('code')
    expect(result).toEqual({ documento: 'base64' })
  })

  it('obtenerRefTramite: debería retornar el objeto de referencia del trámite', async () => {
    mockEntidadArbolService.obtenerEntidadPadre.mockResolvedValue({
      idEntidadGobBo: 'gob1',
    })
    mockUsuarioService.obtenerPorId.mockResolvedValue({ persona: { id: 'p1' } })
    const tramiteCertificacion = {
      id: 'tc1',
      codigo: 'cod1',
      tramite: { idEntidad: 'e1', catalogoTramite: { idTramite: 'ct1' } },
      usuario: { persona: { tipoDocumento: 'CI', nroDocumento: '123-1' } },
    }
    const result = await service.obtenerRefTramite(
      tramiteCertificacion as any,
      true,
      'user'
    )
    expect(result).toHaveProperty('idSolicitud', 'tc1')
    expect(result.personas[0]).toHaveProperty('tipoId', 'CI')
  })

  describe('obtenerPasoActual', () => {
    it('debería retornar la informacíon del trámite con sus pasos', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp1',
        idUsuarioRol: 'ur1',
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        nodo: new Nodo({ id: 'n1' }),
      })
      const tramite = new Tramite({
        id: 't1',
        nombre: 'Trámite de prueba',
        descripcion: 'Descripción',
        entidad: new Entidad({ id: 'e1' }),
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc1',
        tramite,
        tramitePasoActual,
        tipo: TramiteCertificacionTipo.PRODUCCION,
        camino: CaminoTramiteCertificacion.NORMAL,
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur1',
        rol: new Rol({ rol: 'OPERADOR' }),
      })
      jest.spyOn(service, 'validarAccesoAtramite').mockResolvedValue({
        usuarioRol,
        tramiteCertificacion,
      })
      jest.spyOn(service, 'obtenerPasosConcluidos').mockResolvedValue([])
      jest
        .spyOn(service, 'obtenerPasosFuturos')
        .mockResolvedValue({ nodosFuturos: [], esUltimoNodo: true })
      mockTramiteObservacionService.tieneObservacionesActivas.mockResolvedValue(
        false
      )

      const session = { nombreRol: 'OPERADOR' } as SesionDto
      const result = await service.obtenerPasoActual(session, 'tc1')

      expect(result).toEqual({
        idTramiteCertififcacion: 'tc1',
        camino: CaminoTramiteCertificacion.NORMAL,
        esTest: false,
        pasosAnteriores: [],
        tieneObservaciones: false,
        tramite: {
          id: 't1',
          nombre: 'Trámite de prueba',
          descripcion: 'Descripción',
          idEntidadRaiz: 'e1',
        },
        tramitePasoActual: {
          tramitePaso: tramitePasoActual,
          tramiteArchivos: null,
          componente: null,
          detalle: null,
          editable: true,
        },
        nodosFuturos: [],
      })
    })
  })

  describe('obtenerPasosFuturos', () => {
    it('debería retornar un array vacio en caso de que el número de conexiones sea mayor a uno', async () => {
      const conexiones = [
        new Conexion({ destino: 'n2' }),
        new Conexion({ destino: 'n3' }),
      ]
      mockConexionService.obtenerConexionesDeUnNodo.mockResolvedValue(
        conexiones
      )
      const usuarioRol = new UsuarioRol({
        id: 'ur1',
        rol: new Rol({ rol: 'OPERADOR' }),
      })
      const result = await service.obtenerPasosFuturos('n1', usuarioRol)

      expect(result).toEqual({ nodosFuturos: [], esUltimoNodo: false })
    })

    it('debería retornar un array vacio en caso de que el número de conexiones sea 0', async () => {
      const conexiones = []
      mockConexionService.obtenerConexionesDeUnNodo.mockResolvedValue(
        conexiones
      )
      const usuarioRol = new UsuarioRol({
        id: 'ur1',
        rol: new Rol({ rol: 'OPERADOR' }),
      })
      const result = await service.obtenerPasosFuturos('n1', usuarioRol)

      expect(result).toEqual({ nodosFuturos: [], esUltimoNodo: true })
    })

    it('debería retornar un array con un nodo futuro en caso de que el número de conexiones sea 1', async () => {
      const conexiones = [new Conexion({ destino: 'n3' })]
      mockConexionService.obtenerConexionesDeUnNodo
        .mockResolvedValueOnce(conexiones)
        .mockResolvedValueOnce([])
      mockNodoService.buscarPorId.mockResolvedValue({
        id: 'n3',
        tipo: NodoTipo.FORM,
      })
      mockConexionService.obtenerConexionesDeUnNodo.mockResolvedValue([])

      const usuarioRol = new UsuarioRol({
        id: 'ur1',
        rol: new Rol({ rol: 'OPERADOR' }),
      })
      const result = await service.obtenerPasosFuturos('n1', usuarioRol)

      expect(result).toEqual({
        nodosFuturos: [
          {
            id: 'n3',
            tipo: NodoTipo.FORM,
          },
        ],
        esUltimoNodo: true,
      })
    })
  })
})
