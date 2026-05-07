import { Status } from '@/common/constants'

export enum ParametroEstado {
  ACTIVO = Status.ACTIVE,
  INACTIVO = Status.INACTIVE,
}

export const ParametroUnidadEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
  ELIMINADO: Status.DELETE,
}
