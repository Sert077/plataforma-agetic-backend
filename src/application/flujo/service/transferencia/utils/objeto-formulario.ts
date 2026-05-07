import { TipoCampo } from '@/application/entidad/constants'
import {
  EncabezadoDto,
  ObjetoDto,
  PieDePaginaDto,
} from '@/application/entidad/dtos'

//Referencia a peticiones e imagenes
const objetosConReferencias = ['objeto', 'tabla']

export const actualizarReferenciasObjeto = (
  objetoForm: ObjetoDto | EncabezadoDto | PieDePaginaDto,
  referencias: Record<string, string>
) => {
  const accionesActualizadas = objetoForm.acciones.map((accion) => {
    return {
      ...accion,
      peticion: referencias[accion.peticion],
    }
  })

  const estructuraActualizada = objetoForm.estructura.map((campo) => {
    const camposTipoImagen = [TipoCampo.IMAGEN, TipoCampo.LOGO]
    const esCampoSeleccion = campo.tipo === TipoCampo.SELECCION

    if (camposTipoImagen.includes(campo.tipo as TipoCampo)) {
      return {
        ...campo,
        valorDefecto: referencias[campo.valorDefecto],
      }
    }

    if (esCampoSeleccion) {
      const esDinamico = campo.seleccionConfig?.fuenteDatos === 'dinamico'
      const tieneObjetosDependientes =
        campo.condicion && campo.condicion.length > 0

      const condicionesActualizadas = tieneObjetosDependientes
        ? campo.condicion?.map((condicion) => ({
            ...condicion,
            objeto: actualizarReferenciasObjeto(condicion.objeto, referencias),
          }))
        : []

      return {
        ...campo,
        seleccionConfig: {
          ...campo.seleccionConfig,
          peticion: esDinamico
            ? referencias[campo?.seleccionConfig?.peticion ?? '']
            : undefined,
        },
        condicion: condicionesActualizadas,
      }
    }

    return campo
  })

  return {
    ...objetoForm,
    estructura: estructuraActualizada,
    acciones: accionesActualizadas,
  }
}

export const actualizarReferencias = (
  componentes: any,
  referencias: Record<string, string>
) => {
  return componentes.map((componente) => {
    if (objetosConReferencias.includes(componente.tipo)) {
      return actualizarReferenciasObjeto(componente, referencias)
    }
    if (componente.tipo === 'seccion') {
      return {
        ...componente,
        componentes: actualizarReferencias(componente.componentes, referencias),
      }
    }
    return componente
  })
}

export const obtenerIdsImagenesObjeto = (
  objetoForm: any,
  tipo: TipoCampo.IMAGEN | TipoCampo.LOGO
) => {
  const idsImagenes: string[] = objetoForm.estructura
    .filter((campo) => campo.tipo === tipo)
    .map((campo) => campo.valorDefecto)

  // Busqueda de imagenes en objetos dependientes
  const camposConObjetosDependientes = objetoForm.estructura.filter((campo) => {
    const esCampoConObjetosDependientes =
      campo.tipo === 'seleccion' && campo.condicion?.length > 0
    return esCampoConObjetosDependientes
  })

  camposConObjetosDependientes.forEach((campo) => {
    campo.condicion?.forEach((condicion) => {
      const ids = obtenerIdsImagenesObjeto(condicion.objeto, tipo)
      idsImagenes.push(...ids)
    })
  })

  return idsImagenes
}

export const obtenerIdsImagenes = (
  componentes: any,
  tipo: TipoCampo.IMAGEN | TipoCampo.LOGO
) => {
  const idsImagenes: string[] = []
  componentes.forEach((componente) => {
    if (objetosConReferencias.includes(componente.tipo)) {
      const ids = obtenerIdsImagenesObjeto(componente, tipo)
      idsImagenes.push(...ids)
    }
    if (componente.tipo === 'seccion') {
      const ids = obtenerIdsImagenes(componente.componentes, tipo)
      idsImagenes.push(...ids)
    }
  })
  return idsImagenes
}
