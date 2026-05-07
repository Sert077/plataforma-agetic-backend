import { NodoGrafo } from '../util/nodo-grafo'
import { Visitor } from '../interface/visitor.interface'
import { ErroresFlujo } from '../util/errores-flujo'
import { Injectable } from '@nestjs/common'
import { Messages } from '@/common/constants/response-messages'
import { ConfiguracionFormularioDto } from '../../dto/nodo-formulario.dto'
import { AsignacionPermisoService } from '../../service/asignacion-permiso.service'
import { EntityManager } from 'typeorm'

@Injectable()
export class SalidaVisitor implements Visitor {
  constructor(
    private readonly asignacionPermisoService: AsignacionPermisoService
  ) {}

  validarDerivador(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarTarea(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarDecision(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 50)
  }

  validarMensajeria(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarPago(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarIop(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarIopCifrado(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarInicio(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarFin(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 0)
  }

  async validarFormulario(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const configuracion = nodoGrafo.obtenerNodo()
      .configuracion as ConfiguracionFormularioDto

    const asignacion = await this.asignacionPermisoService.obtenerUnoPorIdNodo(
      nodoGrafo.obtenerId(),
      transaccion
    )

    if (asignacion) {
      const tiposConexiones = nodoGrafo
        .obtenerConexiones()
        .map((conexion) => conexion.tipo)

      if (
        asignacion.permisos.observar &&
        !tiposConexiones.includes('OBSERVAR')
      ) {
        erroresFlujo.agregarErrorValidacion(
          nodoGrafo.obtenerNodo(),
          Messages.OBSERVE_OUTPUT_INVALID
        )
      }

      if (
        asignacion.permisos.rechazar &&
        !tiposConexiones.includes('RECHAZAR')
      ) {
        erroresFlujo.agregarErrorValidacion(
          nodoGrafo.obtenerNodo(),
          Messages.REJECT_OUTPUT_INVALID
        )
      }

      if (
        asignacion.permisos.rechazar &&
        !tiposConexiones.includes('CONTINUAR')
      ) {
        erroresFlujo.agregarErrorValidacion(
          nodoGrafo.obtenerNodo(),
          Messages.CONTINUE_OUTPUT_INVALID
        )
      }
      configuracion.acciones
    }

    this.validarSalidas(nodoGrafo, erroresFlujo, 3)
  }

  validarCertificado(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    this.validarSalidas(nodoGrafo, erroresFlujo, 1)
  }

  validarSalidas(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    salidasPermitidas: number
  ) {
    if (nodoGrafo.obtenerNodosHijos().length > salidasPermitidas) {
      erroresFlujo.agregarErrorValidacion(
        nodoGrafo.obtenerNodo(),
        Messages.NODE_EXCEEDED_ALLOWED_OUTPUTS
      )
    }
  }
}
