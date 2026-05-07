import { IsArray, IsNotEmpty, IsString, IsUUID } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class GrupoUsuarioUuidDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsUUID()
  idGrupoUsuario: string
}
export class CrearGrupoUsuarioDto {
  @ApiProperty({ example: 'be7a19d5-1dc3-4fbe-b8c9-5eb7179b42e3' })
  @IsNotEmpty()
  @IsUUID()
  idGrupo: string

  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsNotEmpty()
  @IsArray()
  @IsUUID(undefined, { each: true })
  idUsuario: string
}

export class ActualizarGrupoUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string
}
