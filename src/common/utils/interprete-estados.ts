import { StatusBandejaTramitePaso } from '../constants'

export const interpretarEstadoCustom = (
  configuracionNodo: Record<string, any>,
  estadoBandeja: StatusBandejaTramitePaso
): string | undefined => {
  if (
    configuracionNodo.habilitarEstados === 'true' ||
    configuracionNodo.habilitarEstados === true
  ) {
    if (
      estadoBandeja === StatusBandejaTramitePaso.PARA &&
      configuracionNodo.estados?.entrada
    ) {
      return configuracionNodo.estados?.entrada
    }

    if (
      estadoBandeja === StatusBandejaTramitePaso.EN_CURSO &&
      configuracionNodo.estados?.proceso
    ) {
      return configuracionNodo.estados?.proceso
    }

    if (
      estadoBandeja === StatusBandejaTramitePaso.CONCLUIDO &&
      configuracionNodo.estados?.salida
    ) {
      return configuracionNodo.estados?.salida
    }
  }

  return undefined
}
