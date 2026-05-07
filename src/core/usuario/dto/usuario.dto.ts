import {
  CorreoLista,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsUUID,
} from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'

export class UsuarioDto {
  usuario?: string

  estado?: string

  contrasena?: string

  @IsEmail()
  @CorreoLista()
  correoElectronico?: string

  ciudadaniaDigital?: boolean

  usuarioCreacion?: string
}

export class ActivarInactivarUsuarioDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'idEntidad',
  })
  @IsUUID()
  idEntidad: string

  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'id',
  })
  @IsUUID()
  idUsuario: string
}

export class ActivarInactivarUsuarioAdminPlataformaDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'id',
  })
  @IsUUID()
  idUsuario: string
}

export class idUsuariosDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsNotEmpty()
  @IsArray()
  @IsUUID(undefined, { each: true })
  idUsuarios: string[]
}
