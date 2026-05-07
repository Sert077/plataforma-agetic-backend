import { TipoPeticionEnum } from '@/application/entidad/constants'
import { PeticionAccionDto } from '@/application/entidad/dtos'
import { RefDto } from '@/application/entidad/dtos/cifrado.dto'
import { Cierre, Entidad, Peticion } from '@/application/entidad/entity'
import { FormPeticionService } from '@/application/entidad/service/form-peticion.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { ValidarFormularioService } from '@/application/entidad/service/validar-formulario.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { NodoService } from '@/application/flujo/service/nodo.service'
import {
  EstadoFormulario,
  TipoTramiteArchivoEnum,
  TramiteAprobacionEstado,
  TramiteArchivoEstado,
  TramiteCertificacionEstado,
  TramiteCertificacionTipo,
} from '@/application/tramite/constants'
import { TramiteAprobacion } from '@/application/tramite/entity/tramite-aprobacion.entity'
import { TramiteArchivo } from '@/application/tramite/entity/tramite-archivo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramiteObservacion } from '@/application/tramite/entity/tramite-observacion.entity'
import { TramitePasoOperador } from '@/application/tramite/entity/tramite-paso-operador.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
import { StatusBandejaTramitePaso } from '@/common/constants'
import { SesionDto } from '@/common/dto/sesion.dto'
import { sha256 } from '@/common/utils/file-upload.utils'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { socktService } from '@/core/events/service/socket.service'
import { AprobacionCDService } from '@/core/external-services/aprobacionCD/aprobacionCD.service'
import { IRespuestaSolicitud } from '@/core/external-services/aprobacionCD/types'
import { ResultValidadorDto } from '@/core/external-services/firmador/dto/validador.dto'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { Grupo } from '@/core/usuario/entity/grupo.entity'
import { Persona } from '@/core/usuario/entity/persona.entity'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { BadRequestException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { EntityManager } from 'typeorm'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import { MapperService } from '../../mapper/mapper.service'
import { TramiteAprobacionService } from '../../tramite-aprobacion.service'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramiteObservacionService } from '../../tramite-obsercacion.service'
import { TramitePasoOperadorService } from '../../tramite-paso-operador.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramiteFormularioService } from './tramite-formulario.service'

const fakeEntityManager = {} as EntityManager
const opMock = async (op) => {
  return await op(fakeEntityManager)
}

describe('TramiteFormularioService', () => {
  let service: TramiteFormularioService
  let formularioService: jest.Mocked<FormularioService>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let nodoService: jest.Mocked<NodoService>
  let tramiteArchivoService: jest.Mocked<TramiteArchivoService>
  let tramiteCertificacionService: jest.Mocked<TramiteCertificacionService>
  let aprobacionCDService: jest.Mocked<AprobacionCDService>
  let tramiteAprobacionService: jest.Mocked<TramiteAprobacionService>
  let grupoService: jest.Mocked<GrupoService>
  let tramiteObservacionService: jest.Mocked<TramiteObservacionService>
  let tramitePasoOperadorService: jest.Mocked<TramitePasoOperadorService>
  let socket: jest.Mocked<socktService>
  let firmadorService: jest.Mocked<FirmadorService>
  let usuarioService: jest.Mocked<UsuarioService>
  let validarFormularioService: jest.Mocked<ValidarFormularioService>
  let asignacionAgenciaService: jest.Mocked<AsignacionAgenciaService>
  let peticionService: jest.Mocked<PeticionService>
  let formPeticionService: jest.Mocked<FormPeticionService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteFormularioService,
        {
          provide: TramitePasoService,
          useValue: {
            validacionAccesoAInformacion: jest.fn(),
            actualizar: jest.fn(),
            generarFormularioSolicitudPdf: jest.fn(),
          },
        },
        {
          provide: FormularioService,
          useValue: {
            obtenerFormularioPorId: jest.fn(),
            guardarDetalleFormulario: jest.fn(),
            obtenerAtributosPorId: jest.fn(),
          },
        },
        {
          provide: NodoService,
          useValue: {
            buscarPorId: jest.fn(),
          },
        },
        {
          provide: TramiteArchivoService,
          useValue: {
            obtenerArchivosDetalleDeUnTramitePaso: jest.fn(),
            actualizar: jest.fn(),
            crear: jest.fn(),
            obtenerArchivosPorTipoPorIdPaso: jest.fn(),
            obtenerArchivoPorTipoPorIdPaso: jest.fn(),
            guardarDocumentoFirmado: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionService,
          useValue: {
            buscarPorId: jest.fn(),
            actualizar: jest.fn(),
            obtenerInfoInicial: jest.fn(),
            runTransaction: jest.fn(),
            obtenerRefTramite: jest.fn(),
          },
        },
        {
          provide: AprobacionCDService,
          useValue: {
            solicitarMultiple: jest.fn(),
          },
        },
        {
          provide: TramiteAprobacionService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: GrupoService,
          useValue: {
            listarGruposPorIdUsuario: jest.fn(),
          },
        },
        {
          provide: MapperService,
          useValue: {},
        },
        {
          provide: TramiteObservacionService,
          useValue: {
            crearObservacion: jest.fn(),
          },
        },
        {
          provide: TramitePasoOperadorService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: socktService,
          useValue: {
            emitir: jest.fn(),
          },
        },
        {
          provide: FirmadorService,
          useValue: {
            validarFirmaPdf: jest.fn(),
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            obtenerPorId: jest.fn(),
          },
        },
        {
          provide: ValidarFormularioService,
          useValue: {
            validarReglas: jest.fn(),
          },
        },
        {
          provide: AsignacionAgenciaService,
          useValue: {
            obtenerAsignaciones: jest.fn(),
            validarAsignacion: jest.fn(),
          },
        },
        {
          provide: PeticionService,
          useValue: {
            obtenerPorId: jest.fn(),
          },
        },
        {
          provide: FormPeticionService,
          useValue: {
            ejecutarAccionNormal: jest.fn(),
            obtenerOpcionesNormal: jest.fn(),
            ejecutarAccionCifrado: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<TramiteFormularioService>(TramiteFormularioService)
    tramitePasoService = module.get(TramitePasoService)
    formularioService = module.get(FormularioService)
    nodoService = module.get(NodoService)
    tramiteArchivoService = module.get(TramiteArchivoService)
    tramiteCertificacionService = module.get(TramiteCertificacionService)
    aprobacionCDService = module.get(AprobacionCDService)
    tramiteAprobacionService = module.get(TramiteAprobacionService)
    grupoService = module.get(GrupoService)
    tramiteObservacionService = module.get(TramiteObservacionService)
    tramitePasoOperadorService = module.get(TramitePasoOperadorService)
    socket = module.get(socktService)
    firmadorService = module.get(FirmadorService)
    usuarioService = module.get(UsuarioService)
    validarFormularioService = module.get(ValidarFormularioService)
    asignacionAgenciaService = module.get(AsignacionAgenciaService)
    peticionService = module.get(PeticionService)
    formPeticionService = module.get(FormPeticionService)
  })

  describe('reclamarTramite', () => {
    it('debería retornar el idTramiteCertificacion del trámite reclamado', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        idGrupo: 'g0001',
        nodo: new Nodo({
          id: 'n0001',
          tipo: NodoTipo.FORM,
          idRecurso: 'f0001',
          configuracion: {},
        }),
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual,
        tramite: new Tramite({ id: 't0001', idEntidad: 'e0001' }),
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      const grupos = [new Grupo({ id: 'g0001' })]

      const tramitePasoOperador = new TramitePasoOperador({
        id: 'tpo0001',
      })
      const spyGuardarDatosInicialesFormulario = jest
        .spyOn(service as any, 'guardarDatosInicialesFormulario')
        .mockResolvedValue(undefined)

      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      asignacionAgenciaService.obtenerAsignaciones.mockResolvedValue([])
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })
      grupoService.listarGruposPorIdUsuario.mockResolvedValue(grupos)
      tramitePasoOperadorService.crear.mockResolvedValue(tramitePasoOperador)
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tp0001' })
      socket.emitir.mockReturnValue(true)

      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const result = await service.reclamarTramite('tc0001', session)

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(asignacionAgenciaService.obtenerAsignaciones).toHaveBeenCalled()
      expect(tramitePasoService.validacionAccesoAInformacion).toHaveBeenCalled()
      expect(grupoService.listarGruposPorIdUsuario).toHaveBeenCalled()
      expect(tramitePasoOperadorService.crear).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        tramitePasoActual.id,
        {
          idUsuarioRol: usuarioRol.id,
          estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        },
        session.usuarioAuditoria,
        undefined
      )
      expect(spyGuardarDatosInicialesFormulario).toHaveBeenCalled()
      expect(socket.emitir).toHaveBeenCalled()
      expect(result).toEqual({
        idTramiteCertificacion: tramiteCertificacion.id,
      })
    })
  })

  describe('guardaFormulario', () => {
    it('debería guardar los datos parciales del formulario', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.EN_PROCESO,
        idGrupo: 'g0001',
        nodo: new Nodo({
          id: 'n0001',
          tipo: NodoTipo.FORM,
          idRecurso: 'f0001',
          configuracion: {},
        }),
      })
      const nodoFormulario = new Nodo({})
      const tramiteArchivo = new TramiteArchivo({ id: 'ta0001' })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual,
        tramite: new Tramite({
          id: 't0001',
          entidad: new Entidad({ id: 'e0001' }),
          idEntidad: 'e0001',
        }),
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      const idTramiteArchivo = 'ta0001'
      const respuestaArchivoGuardado = {
        hash: 'hash',
        idEntidadRaiz: 'er0001',
      }
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })
      nodoService.buscarPorId.mockResolvedValue(nodoFormulario)
      formularioService.obtenerFormularioPorId.mockResolvedValue({} as any)
      tramiteArchivoService.obtenerArchivosDetalleDeUnTramitePaso.mockResolvedValue(
        tramiteArchivo
      )
      validarFormularioService.validarReglas.mockResolvedValue()
      formularioService.guardarDetalleFormulario.mockResolvedValue(
        respuestaArchivoGuardado
      )
      tramiteArchivoService.actualizar.mockResolvedValue({
        id: idTramiteArchivo,
      })

      const formDetalle = {
        ABC: {
          valores: [
            {
              nombre: 'Juan Perez',
            },
          ],
        },
      }
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const validar = false
      await service.guardaFormulario('tc0001', formDetalle, session, validar)

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(tramitePasoService.validacionAccesoAInformacion).toHaveBeenCalled()
      expect(nodoService.buscarPorId).toHaveBeenCalled()
      expect(formularioService.obtenerFormularioPorId).toHaveBeenCalled()
      expect(
        tramiteArchivoService.obtenerArchivosDetalleDeUnTramitePaso
      ).toHaveBeenCalled()
      expect(validarFormularioService.validarReglas).toHaveBeenCalled()
      expect(formularioService.guardarDetalleFormulario).toHaveBeenCalledWith(
        idTramiteArchivo,
        formDetalle,
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idEntidad: tramiteCertificacion.tramite.idEntidad,
        },
        undefined
      )
      expect(tramiteArchivoService.actualizar).toHaveBeenCalledWith(
        idTramiteArchivo,
        {
          estado: TramiteArchivoEstado.ACTIVO,
          hash: respuestaArchivoGuardado.hash,
        },
        session.usuarioAuditoria,
        undefined
      )
    })

    it('debería lanzar un error si el estado actual del paso no es un estado valido de edición', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.FIRMADO,
        idGrupo: 'g0001',
        nodo: new Nodo({
          id: 'n0001',
          tipo: NodoTipo.FORM,
          idRecurso: 'f0001',
          configuracion: {},
        }),
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual,
        tramite: new Tramite({
          id: 't0001',
          entidad: new Entidad({ id: 'e0001' }),
          idEntidad: 'e0001',
        }),
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })

      const formDetalle = {}
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const validar = false

      const guardarFormulario = () =>
        service.guardaFormulario('tc0001', formDetalle, session, validar)

      await expect(guardarFormulario()).rejects.toBeInstanceOf(
        BadRequestException
      )
      await expect(guardarFormulario()).rejects.toThrow(
        `Guardar, no es una acción valida desde el estado ${tramitePasoActual.estadoEditable}`
      )
    })
  })

  describe('observarFormulario', () => {
    it('debería guardar las observaciones de un trámite', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.EN_PROCESO,
        idGrupo: 'g0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idTramitePasoActual: 'tp0001',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })

      tramiteObservacionService.crearObservacion.mockResolvedValue(
        {} as TramiteObservacion
      )
      tramiteCertificacionService.actualizar.mockResolvedValue({} as any)

      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const observaciones = [{ valor: 'Observacion uno', codigo: 'o1' }]
      const tipo = 'observacion'
      await service.observarFormulario('tc0001', session, observaciones, tipo)

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(tramitePasoService.validacionAccesoAInformacion).toHaveBeenCalled()
      expect(tramiteObservacionService.crearObservacion).toHaveBeenCalledWith(
        { observacion: observaciones, tipo },
        tramitePasoActual.id,
        session.usuarioAuditoria,
        undefined
      )
      expect(tramiteCertificacionService.actualizar).toHaveBeenCalledWith(
        tramiteCertificacion.id,
        { estado: TramiteCertificacionEstado.OBSERVADO },
        session.usuarioAuditoria,
        undefined
      )
    })
  })

  describe('rechazarFormulario', () => {
    it('debería guardar los motivos de rechazo de un trámite', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.EN_PROCESO,
        idGrupo: 'g0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idTramitePasoActual: 'tp0001',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })

      tramiteObservacionService.crearObservacion.mockResolvedValue(
        {} as TramiteObservacion
      )
      tramiteCertificacionService.actualizar.mockResolvedValue({} as any)
      socket.emitir.mockReturnValue(true)

      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const observaciones = [{ valor: 'Observacion uno', codigo: 'o1' }]
      const tipo = 'rechazo'
      await service.rechazarFormulario('tc0001', session, observaciones, tipo)

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(tramitePasoService.validacionAccesoAInformacion).toHaveBeenCalled()
      expect(tramiteObservacionService.crearObservacion).toHaveBeenCalledWith(
        { observacion: observaciones, tipo },
        tramitePasoActual.id,
        session.usuarioAuditoria,
        undefined
      )
      expect(tramiteCertificacionService.actualizar).toHaveBeenCalledWith(
        tramiteCertificacion.id,
        { estado: TramiteCertificacionEstado.RECHAZADO },
        session.usuarioAuditoria,
        undefined
      )
      expect(socket.emitir).toHaveBeenCalled()
    })
  })

  describe('continuarFormulario', () => {
    it('debería guardar los datos del formulario', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.EN_PROCESO,
        idGrupo: 'g0001',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idTramitePasoActual: 'tp0001',
        tramite: new Tramite({
          id: 't0001',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [
              new Cierre({ id: 'c0001', idRaiz: 'r0001' }),
            ],
          }),
        }),
      })
      const tramiteArchivo = new TramiteArchivo({
        id: 'ta0001',
      })
      const documento = {
        nombre: 'Formulario',
        formularioPdf: {
          base64: 'base64',
          hash: 'hashDocumento',
        },
      }
      tramiteCertificacionService.actualizar.mockResolvedValue({} as any)
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })
      tramiteArchivoService.obtenerArchivosPorTipoPorIdPaso.mockResolvedValue(
        null
      )
      tramiteCertificacionService.obtenerInfoInicial.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.generarFormularioSolicitudPdf.mockResolvedValue(
        documento
      )
      tramiteArchivoService.crear.mockResolvedValue(tramiteArchivo)

      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      await service.continuarFormulario('tc0001', session)

      expect(tramiteCertificacionService.obtenerInfoInicial).toHaveBeenCalled()
      expect(
        tramitePasoService.generarFormularioSolicitudPdf
      ).toHaveBeenCalled()
      expect(tramiteCertificacionService.actualizar).toHaveBeenCalled()
      expect(tramiteArchivoService.crear).toHaveBeenCalledWith(
        {
          id: expect.any(String),
          idEntidad:
            tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: tramitePasoActual.id,
          tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF,
          hash: documento.formularioPdf.hash,
          nombre: `${documento.nombre}.pdf`,
        },
        session.usuarioAuditoria,
        undefined
      )
    })
  })

  describe('solicitarAprobacionFormulario', () => {
    it('debería guardar los datos del formulario y solicitar la aprobación del documento', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.EN_PROCESO,
        idGrupo: 'g0001',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idTramitePasoActual: 'tp0001',
        tramite: new Tramite({
          id: 't0001',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [
              new Cierre({ id: 'c0001', idRaiz: 'r0001' }),
            ],
          }),
        }),
      })
      const tramiteArchivo = new TramiteArchivo({
        id: 'ta0001',
      })
      const documento = {
        nombre: 'Formulario',
        formularioPdf: {
          base64: 'base64',
          hash: 'hashDocumento',
        },
      }
      const tramiteAprobacion = new TramiteAprobacion({
        id: 'ta0001',
      })
      const resAprobador: IRespuestaSolicitud = {
        link: 'https://aprobador.com',
      }

      tramiteCertificacionService.obtenerInfoInicial.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })
      tramiteArchivoService.obtenerArchivoPorTipoPorIdPaso.mockResolvedValue(
        undefined
      )
      tramitePasoService.generarFormularioSolicitudPdf.mockResolvedValue(
        documento
      )
      tramiteArchivoService.crear.mockResolvedValue(tramiteArchivo)
      tramiteAprobacionService.crear.mockResolvedValue(tramiteAprobacion)
      aprobacionCDService.solicitarMultiple.mockResolvedValue(resAprobador)

      const accessToken = 'accessToken'
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      await service.solicitarAprobacionFormulario(
        'tc0001',
        accessToken,
        session
      )

      const datosSolicitudAprobacion = {
        idTramite: expect.any(String),
        accessToken,
        documentos: [
          {
            tipoDocumento: 'PDF',
            hashDocumento: sha256(documento.formularioPdf.base64),
            descripcion: expect.any(String),
            documento: documento.formularioPdf.base64,
            uuidDocumento: expect.any(String),
          },
        ],
      }
      expect(tramiteCertificacionService.obtenerInfoInicial).toHaveBeenCalled()
      expect(tramitePasoService.validacionAccesoAInformacion).toHaveBeenCalled()
      expect(
        tramiteArchivoService.obtenerArchivoPorTipoPorIdPaso
      ).toHaveBeenCalled()
      expect(
        tramitePasoService.generarFormularioSolicitudPdf
      ).toHaveBeenCalled()
      expect(tramiteArchivoService.crear).toHaveBeenCalledWith(
        {
          id: expect.any(String),
          idEntidad:
            tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: tramitePasoActual.id,
          tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF,
          hash: documento.formularioPdf.hash,
          nombre: `${documento.nombre}.pdf`,
        },
        session.usuarioAuditoria,
        undefined
      )
      expect(tramiteAprobacionService.crear).toHaveBeenCalled()
      expect(aprobacionCDService.solicitarMultiple).toHaveBeenCalledWith(
        datosSolicitudAprobacion
      )
    })
  })

  describe('procesarNotificacion', () => {
    it('debería procesar la notificación del servicio de aprobación de ciudadania', async () => {
      tramiteAprobacionService.actualizar.mockResolvedValue()
      tramiteArchivoService.actualizar.mockResolvedValue({ id: 'ta0001' })
      tramiteCertificacionService.runTransaction.mockImplementation(opMock)

      const item = {
        codigoOperacion: 'co0001',
        transactionId: 'tid0001',
        mensaje: 'Aprobación exitosa',
      }
      const tramiteAprobacion = new TramiteAprobacion({
        id: 'ta0001',
        idTramiteArchivo: 'ta0001',
      })
      const estado = TramiteAprobacionEstado.APROBADO
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      await service.procesarNotificacion(
        'tc0001',
        item,
        tramiteAprobacion,
        estado,
        session,
        fakeEntityManager
      )

      expect(tramiteAprobacionService.actualizar).toHaveBeenCalledWith(
        tramiteAprobacion.id,
        {
          codigoOperacion: item.codigoOperacion,
          transaccionId: item.transactionId,
          observacion: item.mensaje,
          estado,
        },
        session.usuarioAuditoria,
        fakeEntityManager
      )
      expect(tramiteArchivoService.actualizar).toHaveBeenCalledWith(
        tramiteAprobacion.idTramiteArchivo,
        { aprobado: true },
        session.usuarioAuditoria,
        fakeEntityManager
      )
    })
  })

  describe('validarFirmaDocumento', () => {
    it('debería validar las firmas del documento', async () => {
      const usuario = new Usuario({
        id: 'u0001',
        persona: new Persona({
          nombres: 'Juan',
          primerApellido: 'Perez',
          nroDocumento: '12345678',
        }),
      })
      const firmas = [
        {
          certificado: {
            nombreSignatario: 'Juan Perez',
            ci: '12345678',
          },
        },
      ] as ResultValidadorDto[]
      usuarioService.obtenerPorId.mockResolvedValue(usuario)
      firmadorService.validarFirmaPdf.mockResolvedValue(firmas)

      const fakeFile = {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('fake'),
      } as Express.Multer.File
      const usuarioAuditoria = 'u0001'
      await service.validarFirmaDocumento(fakeFile, usuarioAuditoria)

      expect(usuarioService.obtenerPorId).toHaveBeenCalledWith(
        usuarioAuditoria,
        undefined
      )
      expect(firmadorService.validarFirmaPdf).toHaveBeenCalledWith({
        base64: fakeFile.buffer.toString('base64'),
      })
    })

    it('debería lanzar un error si el documento no tiene signatarios', async () => {
      const usuario = new Usuario({
        id: 'u0001',
        persona: new Persona({
          nombres: 'Ana',
          primerApellido: 'Torrez',
          nroDocumento: '987654321',
        }),
      })
      const firmas = [] as ResultValidadorDto[]
      usuarioService.obtenerPorId.mockResolvedValue(usuario)
      firmadorService.validarFirmaPdf.mockResolvedValue(firmas)

      const fakeFile = {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('fake'),
      } as Express.Multer.File
      const usuarioAuditoria = 'u0001'
      const validarDocumento = () =>
        service.validarFirmaDocumento(fakeFile, usuarioAuditoria)

      await expect(validarDocumento()).rejects.toBeInstanceOf(
        BadRequestException
      )
      await expect(validarDocumento()).rejects.toThrow(
        'El documento no está firmado correctamente'
      )
    })

    it('debería lanzar un error si los signatarios del documento no coinciden con la persona que valida el documento', async () => {
      const usuario = new Usuario({
        id: 'u0001',
        persona: new Persona({
          nombres: 'Ana',
          primerApellido: 'Torrez',
          nroDocumento: '987654321',
        }),
      })
      const firmas = [
        {
          certificado: {
            nombreSignatario: 'Juan Perez',
            ci: '12345678',
          },
        },
      ] as ResultValidadorDto[]
      usuarioService.obtenerPorId.mockResolvedValue(usuario)
      firmadorService.validarFirmaPdf.mockResolvedValue(firmas)

      const fakeFile = {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('fake'),
      } as Express.Multer.File
      const usuarioAuditoria = 'u0001'
      const validarDocumento = () =>
        service.validarFirmaDocumento(fakeFile, usuarioAuditoria)

      await expect(validarDocumento()).rejects.toBeInstanceOf(
        BadRequestException
      )
      await expect(validarDocumento()).rejects.toThrow(
        'La firma digital no coincide con el usuario que procesa la solicitud de registro'
      )
    })
  })

  describe('firmaFormulario', () => {
    it('debería guardar los documento firmados', async () => {
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
        estadoEditable: EstadoFormulario.EN_PROCESO,
        idGrupo: 'g0001',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idUsuario: 'u0001',
        idRol: 'r0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idTramitePasoActual: 'tp0001',
        tramite: new Tramite({
          id: 't0001',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [
              new Cierre({ id: 'c0001', idRaiz: 'r0001' }),
            ],
          }),
        }),
      })
      const resGuardarDocumentoFirmado = {
        estado: true,
        hash: 'hash',
        mensaje: 'Guardado',
      }
      const tramiteArchivo = new TramiteArchivo({
        id: 'ta0001',
      })
      const spyValidarFirmaDocumento = jest
        .spyOn(service, 'validarFirmaDocumento')
        .mockResolvedValue()
      tramiteCertificacionService.obtenerInfoInicial.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol,
        tramitePaso: tramitePasoActual,
      })
      tramiteArchivoService.guardarDocumentoFirmado.mockResolvedValue(
        resGuardarDocumentoFirmado
      )
      tramiteArchivoService.crear.mockResolvedValue(tramiteArchivo)

      const fakeFile = {
        originalname: 'test-firmado.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('fake'),
      } as Express.Multer.File
      const session = {
        usuarioAuditoria: 'u0001',
      } as SesionDto
      await service.firmaFormulario('tc0001', fakeFile, session)

      expect(spyValidarFirmaDocumento).toHaveBeenCalled()
      expect(tramiteCertificacionService.obtenerInfoInicial).toHaveBeenCalled()
      expect(tramitePasoService.validacionAccesoAInformacion).toHaveBeenCalled()
      expect(
        tramiteArchivoService.guardarDocumentoFirmado
      ).toHaveBeenCalledWith(
        fakeFile.buffer.toString('base64'),
        tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
        tramiteCertificacion.id,
        expect.any(String)
      )
      expect(tramiteArchivoService.crear).toHaveBeenCalledWith(
        {
          id: expect.any(String),
          idEntidad:
            tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: tramitePasoActual.id,
          tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF,
          hash: resGuardarDocumentoFirmado.hash,
          nombre: fakeFile.originalname,
          firmado: true,
        },
        session.usuarioAuditoria,
        undefined
      )
    })
  })

  describe('ejecutarAccionDinamica', () => {
    it('debería ejecutar la acción de un formulario', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.FORM }),
        }),
      })
      const peticion = new Peticion({
        id: 'p0001',
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      const resEjecucion = {
        mensaje: 'Contrastación exitosa',
        iop: 'idIOP',
        resultado: {
          mensaje: 'ok',
        },
      }
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      formPeticionService.ejecutarAccionNormal.mockResolvedValue(resEjecucion)

      const request = {} as PeticionAccionDto
      const usuarioAuditoria = 'u0001'
      const result = await service.ejecutarAccionDinamica(
        'p0001',
        'tc0001',
        request,
        usuarioAuditoria
      )

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(peticionService.obtenerPorId).toHaveBeenCalled()
      expect(formPeticionService.ejecutarAccionNormal).toHaveBeenCalledWith(
        peticion,
        request,
        usuarioAuditoria,
        undefined
      )
      expect(result).toEqual(resEjecucion)
    })

    it('debería ejecutar la acción cifrada de un formulario', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.FORM }),
        }),
      })
      const peticion = new Peticion({
        id: 'p0001',
        tipo: TipoPeticionEnum.CIFRADO,
        configuracion: {
          iop: {
            consultaDatosSolicitante: false,
          },
        },
      })
      const refTramite: RefDto = {
        idSolicitud: 's0001',
        codTramite: 'MINEDY/KAJDFA/2025',
        nroTramite: '56',
        usuario: 'usuario.ejemplo',
        idEntidadConsumidora: '59',
        personas: [],
      }
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      const resEjecucion = {
        mensaje: 'Contrastación exitosa',
        iop: 'idIOP',
        resultado: {
          mensaje: 'ok',
        },
      }
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      tramiteCertificacionService.obtenerRefTramite.mockResolvedValue(
        refTramite
      )
      formPeticionService.ejecutarAccionCifrado.mockResolvedValue(resEjecucion)

      const request = {} as PeticionAccionDto
      const usuarioAuditoria = 'u0001'
      const result = await service.ejecutarAccionDinamica(
        'p0001',
        'tc0001',
        request,
        usuarioAuditoria
      )

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(peticionService.obtenerPorId).toHaveBeenCalled()
      expect(tramiteCertificacionService.obtenerRefTramite).toHaveBeenCalled()
      expect(formPeticionService.ejecutarAccionCifrado).toHaveBeenCalledWith(
        peticion,
        {
          ...request,
          ref: refTramite,
        },
        usuarioAuditoria,
        undefined
      )
      expect(result).toEqual(resEjecucion)
    })

    it('debería lanzar un error si el paso actual no es de tipo formulario', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.PPE }),
        }),
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )

      const request = {} as PeticionAccionDto
      const usuarioAuditoria = 'u0001'
      const ejecutarAccion = () =>
        service.ejecutarAccionDinamica(
          'p0001',
          'tc0001',
          request,
          usuarioAuditoria
        )

      await expect(ejecutarAccion()).rejects.toBeInstanceOf(BadRequestException)
      await expect(ejecutarAccion()).rejects.toThrow(
        'El trámite no se encuentra en un formulario.'
      )
    })
  })

  describe('ejecutarOpcionDinamica', () => {
    it('debería obtener una lista de opciones', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.FORM }),
        }),
      })
      const peticion = new Peticion({
        id: 'p0001',
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      const resOpciones = [
        { label: 'Masculino', value: 'M' },
        { label: 'Femenino', value: 'F' },
      ]
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      formPeticionService.obtenerOpcionesNormal.mockResolvedValue(resOpciones)

      const request = {} as PeticionAccionDto
      const usuarioAuditoria = 'u0001'
      await service.obtenerOpcionesDinamicas(
        'p0001',
        'tc0001',
        request,
        usuarioAuditoria
      )

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(peticionService.obtenerPorId).toHaveBeenCalled()
      expect(formPeticionService.obtenerOpcionesNormal).toHaveBeenCalledWith(
        peticion,
        request
      )
      expect(resOpciones).toEqual(resOpciones)
    })
  })
})
