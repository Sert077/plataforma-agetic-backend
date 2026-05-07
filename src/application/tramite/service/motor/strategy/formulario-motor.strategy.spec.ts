import { Cierre, Entidad, Formulario } from '@/application/entidad/entity'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import {
  NodoTipo,
  TipoAsignacionPermisoEnum,
} from '@/application/flujo/constant'
import { AsignacionPermiso, Nodo } from '@/application/flujo/entity'
import { AsignacionPermisoService } from '@/application/flujo/service/asignacion-permiso.service'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { socktService } from '@/core/events/service/socket.service'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Test, TestingModule } from '@nestjs/testing'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { FormularioPasoStrategy } from './formulario-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'
import { Grupo } from '@/core/usuario/entity/grupo.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
import { RolEnum } from '@/core/authorization/rol.enum'
import { ActualizarTramitePasoDto } from '@/application/tramite/dto'
import { EstadoFormulario } from '@/application/tramite/constants'

const nodoMock = new Nodo({
  id: 'n0001',
  nombre: 'Enviar formulario',
  tipo: NodoTipo.FORM,
  configuracion: {
    mapeoConfig: [
      {
        origen: 'SEP.persona.telefono',
        estatico: false,
        destino: 'Y1Z99CPNNU.ssndtTelefono',
      },
    ],
  },
  idRecurso: 'f0001',
})

describe('FormularioPasoStrategy', () => {
  let service: FormularioPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let asignacionPermisoService: jest.Mocked<AsignacionPermisoService>
  let usuarioRolRepository: jest.Mocked<UsuarioRolRepository>
  let tramiteCertificacionRepository: jest.Mocked<TramiteCertificacionRepository>
  let mapperService: jest.Mocked<MapperService>
  let tramiteArchivoService: jest.Mocked<TramiteArchivoService>
  let formularioService: jest.Mocked<FormularioService>
  let asignacionAgenciaService: jest.Mocked<AsignacionAgenciaService>

  const nodoForm = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FormularioPasoStrategy,
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
            obtenerPorId: jest.fn(),
            generarCitePaso: jest.fn(),
          },
        },
        {
          provide: AsignacionPermisoService,
          useValue: {
            obtenerPorIdNodo: jest.fn(),
          },
        },
        {
          provide: UsuarioRolRepository,
          useValue: {
            obtenerPorIdUsuarioYrol: jest.fn(),
            buscarPorId: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {
            actualizar: jest.fn(),
            buscarPorId: jest.fn(),
          },
        },
        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: TramiteArchivoService,
          useValue: {
            obtenerArchivosDetalleDeUnTramitePaso: jest.fn(),
            obtenerFormDetallePorIdTramitePaso: jest.fn(),
            guardarFormDetalle: jest.fn(),
          },
        },
        {
          provide: IOPService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: FormularioService,
          useValue: {
            obtenerAtributosPorId: jest.fn(),
          },
        },

        {
          provide: AsignacionAgenciaService,
          useValue: {
            obtenerAsignaciones: jest.fn(),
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

    service = module.get<FormularioPasoStrategy>(FormularioPasoStrategy)
    asignacionPermisoService = module.get(AsignacionPermisoService)
    tramitePasoService = module.get(TramitePasoService)
    usuarioRolRepository = module.get(UsuarioRolRepository)
    tramiteCertificacionRepository = module.get(TramiteCertificacionRepository)
    mapperService = module.get(MapperService)
    tramiteArchivoService = module.get(TramiteArchivoService)
    formularioService = module.get(FormularioService)
    asignacionAgenciaService = module.get(AsignacionAgenciaService)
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
    it('debería retornar true si la inicialización del formulario fue exitosa', async () => {
      const formulario = new Formulario({})
      const cite = 'MINEDU/FHDK2D/2025'
      const asignaciones = [
        {
          ...new AsignacionPermiso({
            tipo: TipoAsignacionPermisoEnum.TODOS,
            grupo: new Grupo({
              id: 'g0001',
              esSolicitante: true,
            }),
          }),
          usuariosAsignados: [],
        },
      ]
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Legalización de documentos',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [new Cierre({ idRaiz: 'r0001' })],
          }),
          idEntidad: 'e0001',
        }),
        idUsuarioSolicitante: 'us0001',
      })
      const idTramitePaso = 'tp0001'
      const datosEntrada = {
        formularioDetalle: {
          Y1Z99CPNNU: {
            componente: 'personaNatural',
            multiple: false,
            tipo: 'objeto',
            valores: [
              {
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
              },
            ],
          },
        },
        integridadFormDetalle: {},
      }
      formularioService.obtenerAtributosPorId.mockResolvedValue(formulario)
      tramitePasoService.generarCitePaso.mockResolvedValue(cite)
      asignacionPermisoService.obtenerPorIdNodo.mockResolvedValue(asignaciones)
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      tramiteArchivoService.guardarFormDetalle.mockResolvedValue()
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })
      asignacionAgenciaService.obtenerAsignaciones.mockResolvedValue([])

      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoForm,
        tramiteCertificacion
      )

      const tramitePasoActualizadoEsperado: ActualizarTramitePasoDto = {
        cite: cite,
        idUsuarioRol: usuarioRol.id,
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        estadoEditable: EstadoFormulario.EN_PROCESO,
        estadoCustom: undefined,
        idGrupo: asignaciones[0].grupo.id,
      }
      expect(formularioService.obtenerAtributosPorId).toHaveBeenCalled()
      expect(tramitePasoService.generarCitePaso).toHaveBeenCalledWith(
        tramiteCertificacion.tramite.idEntidad,
        formulario,
        nodoForm.id,
        undefined
      )
      expect(asignacionPermisoService.obtenerPorIdNodo).toHaveBeenCalled()
      expect(usuarioRolRepository.obtenerPorIdUsuarioYrol).toHaveBeenCalledWith(
        tramiteCertificacion.idUsuarioSolicitante,
        RolEnum.SOLICITANTE,
        undefined
      )
      expect(tramiteCertificacionRepository.buscarPorId).toHaveBeenCalled()
      expect(mapperService.obtenerDatosEntrada).toHaveBeenCalled()
      expect(tramiteArchivoService.guardarFormDetalle).toHaveBeenCalledWith(
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: idTramitePaso,
          idEntidad:
            tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
          formDetalle: datosEntrada.formularioDetalle,
          integridadFormDetalle: datosEntrada.integridadFormDetalle,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        {
          ...tramitePasoActualizadoEsperado,
          estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(asignacionAgenciaService.obtenerAsignaciones).toHaveBeenCalled()
      expect(result).toBeTruthy()
    })

    it('debería retornar true si la inicialización del formulario fue exitosa, viniendo de un paso observado', async () => {
      const nodoForm = new Nodo({
        id: 'n0001',
        nombre: 'Enviar formulario',
        tipo: NodoTipo.FORM,
        configuracion: {
          autoDerivar: true,
          observacion: {
            recuperar: true,
          },
          mapeoConfig: [
            {
              origen: 'SEP.persona.telefono',
              estatico: false,
              destino: 'Y1Z99CPNNU.ssndtTelefono',
            },
          ],
        },
        idRecurso: 'f0001',
      })
      const formulario = new Formulario({})
      const cite = 'MINEDU/FHDK2D/2025'
      const asignaciones = [
        {
          ...new AsignacionPermiso({
            tipo: TipoAsignacionPermisoEnum.TODOS,
            grupo: new Grupo({
              id: 'g0001',
              esSolicitante: true,
            }),
          }),
          usuariosAsignados: [],
        },
      ]
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Legalización de documentos',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [new Cierre({ idRaiz: 'r0001' })],
          }),
          idEntidad: 'e0001',
        }),
        idUsuarioSolicitante: 'us0001',
      })
      const idTramitePaso = 'tp0001'
      const tramitePasoProcesado = new TramitePaso({
        id: 'tp0002',
        idUsuarioRol: 'ur0001',
        idTramiteCertificacion: 'tc0001',
      })
      const datosEntrada = {
        formularioDetalle: {
          Y1Z99CPNNU: {
            componente: 'personaNatural',
            multiple: false,
            tipo: 'objeto',
            valores: [
              {
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
              },
            ],
          },
        },
        integridadFormDetalle: {},
      }
      formularioService.obtenerAtributosPorId.mockResolvedValue(formulario)
      tramitePasoService.generarCitePaso.mockResolvedValue(cite)
      asignacionPermisoService.obtenerPorIdNodo.mockResolvedValue(asignaciones)
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)
      tramitePasoService.obtenerPorId.mockResolvedValue(tramitePasoProcesado)
      usuarioRolRepository.buscarPorId.mockResolvedValue(usuarioRol)
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      tramiteArchivoService.guardarFormDetalle.mockResolvedValue()
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })
      asignacionAgenciaService.obtenerAsignaciones.mockResolvedValue([])

      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoForm,
        tramiteCertificacion,
        undefined,
        tramitePasoProcesado.id
      )

      const tramitePasoActualizadoEsperado: ActualizarTramitePasoDto = {
        cite: cite,
        idUsuarioRol: usuarioRol.id,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoEditable: EstadoFormulario.EN_PROCESO,
        estadoCustom: undefined,
        idGrupo: asignaciones[0].grupo.id,
      }
      expect(formularioService.obtenerAtributosPorId).toHaveBeenCalled()
      expect(tramitePasoService.generarCitePaso).toHaveBeenCalledWith(
        tramiteCertificacion.tramite.idEntidad,
        formulario,
        nodoForm.id,
        undefined
      )
      expect(asignacionPermisoService.obtenerPorIdNodo).toHaveBeenCalled()
      expect(usuarioRolRepository.obtenerPorIdUsuarioYrol).toHaveBeenCalledWith(
        tramiteCertificacion.idUsuarioSolicitante,
        RolEnum.SOLICITANTE,
        undefined
      )
      expect(tramiteCertificacionRepository.buscarPorId).toHaveBeenCalled()
      expect(mapperService.obtenerDatosEntrada).toHaveBeenCalled()
      expect(tramiteArchivoService.guardarFormDetalle).toHaveBeenCalledWith(
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: idTramitePaso,
          idEntidad:
            tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
          formDetalle: datosEntrada.formularioDetalle,
          integridadFormDetalle: datosEntrada.integridadFormDetalle,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        tramitePasoActualizadoEsperado,
        USUARIO_SISTEMA,
        undefined
      )
      expect(asignacionAgenciaService.obtenerAsignaciones).toHaveBeenCalled()
      expect(result).toBeTruthy()
    })

    it('debería retornar false si ocurrio un error en la inicialización del formulario', async () => {
      const formulario = new Formulario({})
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
      })
      const idTramitePaso = 'tp0001'
      formularioService.obtenerAtributosPorId.mockResolvedValue(formulario)
      tramitePasoService.generarCitePaso.mockImplementation(() => {
        throw new Error('Ocurrio un error al generar el cite')
      })

      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoForm,
        tramiteCertificacion
      )

      expect(result).toBeFalsy()
    })
  })

  describe('ejecutarNodoTest', () => {
    it('debería retornar true si la inicialización del formulario fue exitosa en modo test', async () => {
      const formulario = new Formulario({})
      const cite = 'MINEDU/FHDK2D/2025'
      const asignaciones = [
        {
          ...new AsignacionPermiso({
            tipo: TipoAsignacionPermisoEnum.TODOS,
            grupo: new Grupo({
              id: 'g0001',
              esSolicitante: true,
            }),
          }),
          usuariosAsignados: [],
        },
      ]
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Legalización de documentos',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [new Cierre({ idRaiz: 'r0001' })],
          }),
          idEntidad: 'e0001',
        }),
        idUsuarioSolicitante: 'us0001',
      })
      const idTramitePaso = 'tp0001'
      const datosEntrada = {
        formularioDetalle: {
          Y1Z99CPNNU: {
            componente: 'personaNatural',
            multiple: false,
            tipo: 'objeto',
            valores: [
              {
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
              },
            ],
          },
        },
        integridadFormDetalle: {},
      }
      formularioService.obtenerAtributosPorId.mockResolvedValue(formulario)
      tramitePasoService.generarCitePaso.mockResolvedValue(cite)
      asignacionPermisoService.obtenerPorIdNodo.mockResolvedValue(asignaciones)
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      tramiteArchivoService.guardarFormDetalle.mockResolvedValue()
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })

      const result = await service.ejecutarNodoTest(
        idTramitePaso,
        nodoForm,
        tramiteCertificacion
      )

      const tramitePasoActualizadoEsperado: ActualizarTramitePasoDto = {
        cite: `${cite}-TEST`,
        idUsuarioRol: usuarioRol.id,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoEditable: EstadoFormulario.EN_PROCESO,
        estadoCustom: undefined,
        idGrupo: asignaciones[0].grupo.id,
      }
      expect(formularioService.obtenerAtributosPorId).toHaveBeenCalled()
      expect(tramitePasoService.generarCitePaso).toHaveBeenCalledWith(
        tramiteCertificacion.tramite.idEntidad,
        formulario,
        nodoForm.id,
        undefined
      )
      expect(asignacionPermisoService.obtenerPorIdNodo).toHaveBeenCalled()
      expect(usuarioRolRepository.obtenerPorIdUsuarioYrol).toHaveBeenCalledWith(
        tramiteCertificacion.idUsuarioSolicitante,
        RolEnum.ADMINISTRADOR_UNIDAD,
        undefined
      )
      expect(tramiteCertificacionRepository.buscarPorId).toHaveBeenCalled()
      expect(mapperService.obtenerDatosEntrada).toHaveBeenCalled()
      expect(tramiteArchivoService.guardarFormDetalle).toHaveBeenCalledWith(
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: idTramitePaso,
          idEntidad:
            tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
          formDetalle: datosEntrada.formularioDetalle,
          integridadFormDetalle: datosEntrada.integridadFormDetalle,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        tramitePasoActualizadoEsperado,
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })
})
