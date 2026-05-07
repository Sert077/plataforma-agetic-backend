import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from '@/common/validation'
import { Transform } from 'class-transformer'

export class CambioRolDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @ApiProperty({ example: '1' })
  idRol: string
}

export class TokenDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @ApiProperty({ example: '' })
  token: string
}

export class AuthDto {
  @ApiProperty({
    example: 'ADMINISTRADOR',
    description: 'Usuario',
  })
  usuario: string

  @ApiProperty({
    example: 'MTIz',
    description: 'Contraseña',
  })
  contrasena: string
}
