import { capitalizarTexto } from '@/common/utils/mapper'
import { Operacion } from '../constant'
import { ConfiguracionTareaDto } from '../dto/nodo-tarea.dto'

export const obtenerCamposNodoTarea = (configTarea: ConfiguracionTareaDto) => {
  const { tratamiento, salidasDatos, lista } = configTarea

  // NOTE: Descomentar dependiendo el detalle de la actualizacionn de especificacion
  /*const camposTratamiento =
    tratamiento?.map((campo) => ({
      titulo: capitalizarTexto(campo.variable),
      nombre: campo.variable,
      tipo: campo.tipo,
      requerido: true,
      campos: [],
    })) ?? []*/

  const camposTratamiento =
    tratamiento?.map((campo) => ({
      titulo: campo.campo,
      nombre: campo.campo,
      tipo: 'string',
      requerido: true,
      campos: [],
    })) ?? []

  const camposCondicionales =
    salidasDatos?.map((campo) => ({
      titulo: capitalizarTexto(campo.variable),
      nombre: campo.variable,
      tipo: campo.tipo,
      requerido: true,
      campos: [],
    })) ?? []

  const camposListas =
    lista?.map((itemLista) => {
      const tieneTotal =
        itemLista.operacion === Operacion.FILTRAR ||
        itemLista.operacion === Operacion.FORMATEAR

      // La salida de listas formateo es de tipo string
      const campos =
        itemLista?.campos?.map((c) => ({
          titulo: c.titulo,
          nombre: c.nombre,
          tipo: itemLista.operacion === Operacion.FORMATEAR ? 'string' : c.tipo,
          requerido: c.requerido,
          campos: [],
        })) ?? []

      return {
        icono: 'uil:object-group',
        titulo: capitalizarTexto(itemLista.rutaListaDestino),
        nombre: itemLista.rutaListaDestino,
        tipo: 'object',
        requerido: true,
        campos: tieneTotal
          ? [
              {
                titulo: 'Total',
                nombre: 'total',
                tipo: 'number',
                requerido: true,
                campos: [],
              },
              {
                titulo: 'Filas',
                nombre: 'filas',
                tipo: 'array',
                requerido: true,
                campos: campos ?? [],
              },
            ]
          : campos ?? [],
      }
    }) ?? []

  return [...camposTratamiento, ...camposCondicionales, ...camposListas]
}
