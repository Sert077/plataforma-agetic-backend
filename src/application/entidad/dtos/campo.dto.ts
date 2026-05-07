import { IsNotEmpty, IsString } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class CampoDtoDB {
  @ApiProperty({ example: 'solar:password-minimalistic-input-bold-duotone' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @ApiProperty({ example: 'texto' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @ApiProperty({ example: 'Texto' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @ApiProperty({ example: 'entrada' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  categoria: string

  @ApiProperty({ example: 'Campo para ingresar texto libre' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  datos: { [key: string]: any }
}
