import { Credencial } from '@/application/entidad/entity/credencial.entity'
import { Peticion } from '@/application/entidad/entity/peticion.entity'
import { RecursoType } from '../constant'
import { AsignacionPermiso } from '../entity/asignacion-permiso.entity'
import { Conexion } from '../entity/conexion.entity'
import { Nodo } from '../entity/nodo.entity'
import { Grupo } from '@/core/usuario/entity/grupo.entity'
import {
  ArchivoBase64,
  FormularioCompletoDto,
} from '@/application/entidad/dtos'

export interface RecursoDto {
  tabla: RecursoType
  datos: any
}

export type Referencias = Record<string, string>

export type ArchivoBase64Dto = ArchivoBase64 & { id: string }

export interface TransferenciaFlujoDto {
  nodos: Nodo[]
  conexiones: Conexion[]
  recursos: {
    formularios: FormularioCompletoDto[]
    certificados: FormularioCompletoDto[]
    peticiones: Peticion[]
    credenciales: Credencial[]
    grupos: Grupo[]
    asignacionesPermisos: AsignacionPermiso[]
    imagenes: ArchivoBase64Dto[]
    logos: LogoTranferenciaDto[]
  }
}

export interface RecursoEstadisticaDto {
  icono: string
  nombre: string
  cantidad: number
  datos?: any
}

export interface TransferenciaMetadataDto {
  nombre: string
  descripcion: string
  recursos: RecursoEstadisticaDto[]
}

export interface TransferenciaDto {
  flujo: TransferenciaFlujoDto
  metadata: TransferenciaMetadataDto
}

export interface LogoTranferenciaDto {
  id: string
}
