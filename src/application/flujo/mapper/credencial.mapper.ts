import { Credencial } from '@/application/entidad/entity/credencial.entity'
import { EMPTY_STRING } from '@/common/constants'

export const mapearCredencial = (credencial: Credencial) => {
  return {
    id: credencial.id,
    nombre: credencial.nombre,
    descripcion: credencial.descripcion,
    credencial: EMPTY_STRING,
    tipo: credencial.tipo,
    estado: credencial.estado,
    codigo: credencial.codigo,
  }
}
