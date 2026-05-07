import { IsNotEmpty, IsNumber, IsUUID } from '@/common/validation'

export class CrearUsuarioAsignadoDto {
  @IsNumber()
  @IsNotEmpty()
  orden: number

  @IsNotEmpty()
  @IsUUID()
  idUsuario: string

  @IsNotEmpty()
  @IsUUID()
  idAsignacionPermiso: string
}
