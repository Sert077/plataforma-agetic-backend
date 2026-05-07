import { IsNotEmpty, IsString, Length } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsUUID } from 'class-validator'

export class ParamGrupoDto {
  @ApiProperty({ name: 'grupo', example: 'TD' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @Length(2, 15)
  grupo: string
}

export class ParamUnidadGrupoDto {
  @ApiProperty({ name: 'grupo', example: 'TD' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @Length(2, 15)
  grupo: string
}

export class ParamUnidadDto {
  @ApiProperty({
    name: 'idUnidad',
    example: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
  })
  @IsUUID()
  @IsNotEmpty()
  @Length(2, 50)
  idUnidad: string
}

export class IdParamUnidadDto {
  @ApiProperty({
    name: 'idUnidad',
    example: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
  })
  @IsUUID()
  @IsNotEmpty()
  @Length(2, 50)
  idParametro: string
}
