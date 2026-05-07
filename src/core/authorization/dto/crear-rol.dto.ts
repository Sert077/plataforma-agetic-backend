import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString, IsUUID } from '@/common/validation'
import { Transform } from 'class-transformer'

export class CrearRolDto {
  @IsNotEmpty()
  @ApiProperty({ example: 'CONSULTA' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rol: string

  @IsNotEmpty()
  @ApiProperty({ example: 'Consulta' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty({ example: 'Descripción' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty({ example: '7b3a88ba-12f9-4ab3-9912-fdaad5513d23' })
  @IsOptional()
  @IsUUID()
  idEntidad?: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}
