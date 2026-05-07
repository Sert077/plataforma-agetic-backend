import { CampoDto } from '@/application/entidad/dtos'
import { TipoCampo } from '../constant'
import { TipoNodo } from '@/application/tramite/service/mapper/data-mapper.factory'

/**
 * Definición de tipos para campos de tipo selección
 *
 * Selección simple
 * Tipo 'string' para nodos presentadores (FORMULARIO, CERTIFICADO, MENSAJERIA)
 * Tipo 'string | number' para nodos evaluadores (DECISION, DERIVACION, TAREA, IOP, IOP_CIFRADO, PAGO)
 *
 * Seleccion multiple
 * Siempre sera de tipo 'string'
 *
 * */

const nodosEvaluadores: TipoNodo[] = [
  'decision',
  'derivador',
  'tarea',
  'iop',
  'iop_cifrado',
  'ppe',
]

export const obtenerTipoCampo = (
  estructura: CampoDto,
  tipoNodoDestino?: TipoNodo
): string => {
  const { tipo, seleccionConfig } = estructura
  const esCampoSeleccionable = tipo === 'seleccion'

  if (!tipoNodoDestino || !esCampoSeleccionable) {
    return TipoCampo[tipo] ?? 'object'
  }

  const esMultiple = seleccionConfig?.multiple ?? false
  const esNodoEvaluador = nodosEvaluadores.includes(tipoNodoDestino)

  if (esMultiple) return 'string'
  if (!esNodoEvaluador) return 'string'

  return seleccionConfig?.tipoValue ?? 'string'
}
