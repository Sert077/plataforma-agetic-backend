import { EntityManager } from 'typeorm'
import { ComponenteFormulario } from '../util/componente-formulario'
import { ErroresFormulario } from '../util/errores-formulario'

export interface Visitor {
  validarObjeto(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarTabla(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarSeccion(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarCampo(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarTextoEnriquecido(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarEncabezado(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarPiePagina(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  )
}
