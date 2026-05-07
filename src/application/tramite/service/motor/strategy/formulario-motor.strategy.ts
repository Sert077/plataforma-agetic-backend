import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { EntityManager } from 'typeorm'
import { NodoMotor } from '../interface/motor.interface'
import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '@/common/base'
import { TramitePasoService } from '../../tramite-paso.service'
import {
  ESTADO_EDITABLE_INICIAL,
  SOCKET_EVENTS,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { AsignacionPermisoService } from '@/application/flujo/service/asignacion-permiso.service'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { RolEnum } from '@/core/authorization/rol.enum'
import { TipoAsignacionPermisoEnum } from '@/application/flujo/constant'
import {
  EstadoFormulario,
  TramiteCertificacionEstado,
} from '@/application/tramite/constants'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { MapperService } from '../../mapper/mapper.service'
import { FormularioEntradaType } from '../../mapper/types/entradaNodos'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { fucionarDosDetallesFormulario } from '@/common/utils/mapper'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { interpretarEstadoCustom } from '@/common/utils/interprete-estados'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Messages } from '@/common/constants/response-messages'
import { socktService } from '@/core/events/service/socket.service'
import { ActualizarTramitePasoDto } from '@/application/tramite/dto'
import dayjs from 'dayjs'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'

@Injectable()
export class FormularioPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private tramitePasoService: TramitePasoService,
    private asignacionPermisoService: AsignacionPermisoService,
    private usuarioRolRepository: UsuarioRolRepository,
    private tramiteCertificacionRepository: TramiteCertificacionRepository,
    private mapperService: MapperService,
    private tramiteArchivoService: TramiteArchivoService,
    private iopService: IOPService,
    private formularioService: FormularioService,
    private socketService: socktService,
    private asignacionAgenciaService: AsignacionAgenciaService
  ) {
    super()
  }
  async crearTramitePaso(
    idNodo: string,
    idTramiteCertificacion: string,
    transaccion?: EntityManager,
    esReintento?: boolean,
    idPasoPisado?: string
  ): Promise<TramitePaso> {
    const pasoTramite = await this.tramitePasoService.crear(
      {
        idNodo: idNodo,
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        idTramiteCertificacion: idTramiteCertificacion,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
        esReintento,
        idPasoPisado,
        fechaInicioAtencion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )
    return pasoTramite
  }

  async ejecutarNodo(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager,
    idTramitePasoProcesado?: string
  ) {
    let response = false
    this.logger.info([
      '------------ Se Ejecutara Nodo Formulario Strategy ----------',
    ])
    try {
      const formulario = await this.formularioService.obtenerAtributosPorId(
        nodo.idRecurso || '',
        transaccion
      )
      if (!formulario) {
        throw new PreconditionFailedException('No existe el recurso formulario')
      }

      const cite = await this.tramitePasoService.generarCitePaso(
        tramiteCertificacion.tramite.idEntidad,
        formulario,
        nodo.id,
        transaccion
      )
      const permisosDeUnNodo =
        await this.asignacionPermisoService.obtenerPorIdNodo(
          nodo.id,
          transaccion
        )

      if (permisosDeUnNodo.length === 0) {
        throw new PreconditionFailedException(
          'El formulario no tiene asignado un grupo'
        )
      }
      this.logger.info([
        '------------------------esto esta en las configuraciones del nodo-------------------',
        nodo.configuracion,
      ])
      const esSolicitante = permisosDeUnNodo[0].grupo.esSolicitante
      const updateDataPasoTramite: ActualizarTramitePasoDto = {
        cite: cite,
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        estadoEditable: EstadoFormulario.PENDIENTE,
        estadoCustom: interpretarEstadoCustom(
          nodo.configuracion,
          StatusBandejaTramitePaso.PARA
        ),
      }

      if (
        !esSolicitante &&
        tramiteCertificacion.estado === TramiteCertificacionEstado.BORRADOR
      ) {
        await this.tramiteCertificacionRepository.actualizar(
          tramiteCertificacion.id,
          { estado: TramiteCertificacionEstado.ACTIVO },
          USUARIO_SISTEMA,
          transaccion
        )
      }

      if (esSolicitante) {
        const UsuarioRolSolicitante = await this.obtenerIdUsuarioRolSolicitante(
          tramiteCertificacion.idUsuarioSolicitante,
          transaccion
        )

        updateDataPasoTramite.idUsuarioRol = UsuarioRolSolicitante.id
        updateDataPasoTramite.estadoEditable = EstadoFormulario.EN_PROCESO
        updateDataPasoTramite.estadoBandeja = StatusBandejaTramitePaso.EN_CURSO
      }

      if (permisosDeUnNodo[0].tipo === TipoAsignacionPermisoEnum.TODOS) {
        updateDataPasoTramite.idGrupo = permisosDeUnNodo[0].grupo.id
      }

      if (idTramitePasoProcesado) {
        const pasoProcesado = await this.tramitePasoService.obtenerPorId(
          idTramitePasoProcesado,
          transaccion
        )

        //derivamos al que proceso el paso si esta check el autoderivar
        if (nodo.configuracion?.autoDerivar) {
          updateDataPasoTramite.estadoBandeja =
            StatusBandejaTramitePaso.EN_CURSO
          updateDataPasoTramite.estadoCustom = interpretarEstadoCustom(
            nodo.configuracion,
            StatusBandejaTramitePaso.EN_CURSO
          )
          updateDataPasoTramite.estadoEditable = EstadoFormulario.EN_PROCESO
          updateDataPasoTramite.idUsuarioRol = esSolicitante
            ? updateDataPasoTramite.idUsuarioRol
            : pasoProcesado.idUsuarioRol
        }

        const usuarioRol = await this.usuarioRolRepository.buscarPorId(
          pasoProcesado.idUsuarioRol!,
          transaccion
        )
        if (
          nodo.configuracion?.autoDerivar ||
          esSolicitante ||
          nodo.configuracion?.observacion?.recuperar
        ) {
          await this.guardarDatosInicialesFormulario(
            pasoProcesado.idTramiteCertificacion,
            nodo,
            idTramitePaso,
            esSolicitante
              ? tramiteCertificacion.idUsuarioSolicitante
              : nodo.configuracion?.autoDerivar
                ? usuarioRol?.idUsuario
                : undefined,
            idTramitePasoProcesado,
            transaccion
          )
        }
      }

      if (!idTramitePasoProcesado && esSolicitante) {
        await this.guardarDatosInicialesFormulario(
          tramiteCertificacion.id,
          nodo,
          idTramitePaso,
          tramiteCertificacion.idUsuarioSolicitante,
          undefined,
          transaccion
        )
      }

      this.logger.info([
        '--------esto esta en el actualizar datos--------------',
        updateDataPasoTramite,
      ])
      //Actualizamos los datos de paso
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        updateDataPasoTramite,
        USUARIO_SISTEMA,
        transaccion
      )

      const agenciasAtencion =
        await this.asignacionAgenciaService.obtenerAsignaciones(
          tramiteCertificacion.id,
          transaccion
        )

      //Nofiticación
      if (!esSolicitante) {
        if (agenciasAtencion.length > 0) {
          agenciasAtencion.forEach((agencia) => {
            this.socketService.emitir(SOCKET_EVENTS.TRAMITE.LIBERADO, {
              iuc: agencia.idEntidad,
            })
          })
        } else {
          this.socketService.emitir(SOCKET_EVENTS.TRAMITE.LIBERADO, {
            iuc: tramiteCertificacion.tramite.idEntidad,
          })
        }
      }

      response = true
    } catch (error) {
      this.logger.error('Falló al ejecutar el Nodo Formulario', error)
      response = false
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.ERROR,
          estadoEditable: StatusBandejaTramitePaso.ERROR,
        },
        USUARIO_SISTEMA,
        transaccion
      )
      await this.iopService.crear(
        {
          endpoint: 'Formulario',
          entrada: {
            idTramitePaso: idTramitePaso,
            nodo: nodo,
            idTramiteCertificacion: tramiteCertificacion.id,
          },
          respuesta: {
            mensaje: error.message,
            nombre: error.name,
            stack: error.stack ?? undefined,
          },
          idTramitePaso: idTramitePaso,
          servicio: 'Formulario-motor-strategy',
        },
        USUARIO_SISTEMA,
        transaccion
      )
    }
    return response
  }

  async obtenerIdNodoSiguiente() {
    return await Promise.resolve('Not implemented')
  }

  private async obtenerIdUsuarioRolSolicitante(
    idUsuarioSolicitante: string,
    transaccion?: EntityManager
  ) {
    const usuarioRolDelSolicitante =
      await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
        idUsuarioSolicitante,
        RolEnum.SOLICITANTE,
        transaccion
      )
    if (!usuarioRolDelSolicitante) {
      throw new NotFoundException('El solicitante no tiene el rol solicitante')
    }

    return usuarioRolDelSolicitante
  }

  private async guardarDatosInicialesFormulario(
    idTramiteCertificacion: string,
    nodo: Nodo,
    idTramitePaso: string,
    idUsuarioOperador?: string,
    idPasoProcesado?: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    const { formularioDetalle, integridadFormDetalle } =
      (await this.mapperService.obtenerDatosEntrada(
        idTramiteCertificacion,
        nodo,
        {
          idUsuarioSolicitante: tramiteCertificacion!.idUsuarioSolicitante,
          ...(idUsuarioOperador
            ? { idUsuarioOperador: idUsuarioOperador }
            : {}),
        },
        transaccion
      )) as FormularioEntradaType

    //recuperación del detalle del paso procesado
    if (idPasoProcesado && nodo.configuracion?.observacion?.recuperar) {
      const archivoPaso =
        await this.tramiteArchivoService.obtenerArchivosDetalleDeUnTramitePaso(
          idPasoProcesado,
          transaccion
        )

      if (archivoPaso) {
        //solo si existe el detalle anterior obtenemos el detalle
        const formularioDetallePasoProcesado =
          await this.tramiteArchivoService.obtenerFormDetallePorIdTramitePaso(
            idPasoProcesado,
            transaccion
          )
        //Macheamos la información con los nuevos datos
        const newFormDetalle = fucionarDosDetallesFormulario(
          formularioDetallePasoProcesado,
          formularioDetalle
        )

        const existeFormDetalle = Object.keys(newFormDetalle).length > 0
        if (!existeFormDetalle) return

        await this.tramiteArchivoService.guardarFormDetalle(
          {
            idTramiteCertificacion,
            idTramitePaso,
            idEntidad: tramiteCertificacion?.tramite?.entidad //Id entidad raíz
              ?.cierresDescendientes[0].idRaiz as string,
            formDetalle: newFormDetalle,
          },
          USUARIO_SISTEMA,
          transaccion
        )
        return
      }
    }

    const existeFormDetalle = Object.keys(formularioDetalle).length > 0
    if (!existeFormDetalle) return

    await this.tramiteArchivoService.guardarFormDetalle(
      {
        idTramiteCertificacion,
        idTramitePaso,
        idEntidad: tramiteCertificacion?.tramite?.entidad
          ?.cierresDescendientes[0].idRaiz as string, //Id entidad raíz
        formDetalle: formularioDetalle,
        integridadFormDetalle,
      },
      USUARIO_SISTEMA,
      transaccion
    )
  }

  // eslint-disable-next-line require-await
  async forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    session: SesionDto,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info([
      'forzando nodo Formulario con los siguientes datos:',
      `IdTramitePaso: ${idTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `body: ${body}`,
      `session: ${session}`,
    ])
    throw new NotFoundException(Messages.PASO_NO_HABILITADO)
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager,
    idTramitePasoProcesado?: string
  ): Promise<boolean> {
    let response = false
    this.logger.info(
      '-----------------------------------------------TEST NODO FORMULARIO---------------------------'
    )
    this.logger.info([
      '------------ Se Ejecutara Nodo Formulario Strategy TEST ----------',
    ])
    try {
      const formulario = await this.formularioService.obtenerAtributosPorId(
        nodo.idRecurso || '',
        transaccion
      )
      if (!formulario) {
        throw new PreconditionFailedException('No existe el recurso formulario')
      }

      const cite = await this.tramitePasoService.generarCitePaso(
        tramiteCertificacion.tramite.idEntidad,
        formulario,
        nodo.id,
        transaccion
      )
      const permisosDeUnNodo =
        await this.asignacionPermisoService.obtenerPorIdNodo(
          nodo.id,
          transaccion
        )

      if (permisosDeUnNodo.length === 0) {
        throw new PreconditionFailedException(
          'El formulario no tiene asignado un grupo'
        )
      }
      this.logger.info([
        '------------------------esto esta en las configuraciones del nodo-------------------',
        nodo.configuracion,
      ])
      const updateDataPasoTramite: ActualizarTramitePasoDto = {
        cite: `${cite}-TEST`,
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        estadoEditable: EstadoFormulario.PENDIENTE,
        estadoCustom: interpretarEstadoCustom(
          nodo.configuracion,
          StatusBandejaTramitePaso.PARA
        ),
      }

      if (tramiteCertificacion.estado === TramiteCertificacionEstado.BORRADOR) {
        await this.tramiteCertificacionRepository.actualizar(
          tramiteCertificacion.id,
          { estado: TramiteCertificacionEstado.ACTIVO },
          USUARIO_SISTEMA,
          transaccion
        )
      }
      const UsuarioRolTest =
        await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
          tramiteCertificacion.idUsuarioSolicitante,
          RolEnum.ADMINISTRADOR_UNIDAD,
          transaccion
        )
      if (!UsuarioRolTest) {
        throw new NotFoundException('El usuario no existe')
      }

      updateDataPasoTramite.idUsuarioRol = UsuarioRolTest.id
      updateDataPasoTramite.estadoBandeja = StatusBandejaTramitePaso.EN_CURSO
      updateDataPasoTramite.estadoEditable = EstadoFormulario.EN_PROCESO

      if (permisosDeUnNodo[0].tipo === TipoAsignacionPermisoEnum.TODOS) {
        updateDataPasoTramite.idGrupo = permisosDeUnNodo[0].grupo.id
      }

      await this.guardarDatosInicialesFormulario(
        tramiteCertificacion.id,
        nodo,
        idTramitePaso,
        UsuarioRolTest.idUsuario,
        idTramitePasoProcesado,
        transaccion
      )

      //Actualizamos los datos de paso
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        updateDataPasoTramite,
        USUARIO_SISTEMA,
        transaccion
      )
      response = true
    } catch (error) {
      this.logger.error('Falló al ejecutar el nodo formulario', error)
      response = false
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.ERROR,
          estadoEditable: StatusBandejaTramitePaso.ERROR,
        },
        USUARIO_SISTEMA,
        transaccion
      )
      await this.iopService.crear(
        {
          endpoint: 'Formulario',
          entrada: {
            idTramitePaso: idTramitePaso,
            nodo: nodo,
            idTramiteCertificacion: tramiteCertificacion.id,
          },
          respuesta: {
            mensaje: error.message,
            nombre: error.name,
            stack: error.stack ?? undefined,
          },
          idTramitePaso: idTramitePaso,
          servicio: 'Formulario-motor-strategy',
        },
        USUARIO_SISTEMA,
        transaccion
      )
    }
    return response
  }
}
