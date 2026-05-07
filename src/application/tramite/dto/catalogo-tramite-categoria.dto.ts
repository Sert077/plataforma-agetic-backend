import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'

export class CatalogoTramiteCategoriaDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  idCatalogoCategoria: string

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idCatalogoTramite: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}
