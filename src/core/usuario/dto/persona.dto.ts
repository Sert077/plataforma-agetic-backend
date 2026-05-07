import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  NombreApellido,
  NroDocumento,
  ValidateIf,
} from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class PersonaDto {
  @ApiProperty({ example: 'CI' })
  @IsNotEmpty()
  @NroDocumento()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nroDocumento: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @IsIn(['CI', 'CIE'], { message: 'El tipo de documento debe ser CI o CIE' })
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipoDocumento?: string

  @ApiProperty({ example: 'MARIELA' })
  @IsNotEmpty()
  @NombreApellido()
  @Transform(({ value }) => value.toUpperCase())
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombres: string

  @ApiProperty({ example: 'ALCAZAR' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @ValidateIf((o) => !o.segundoApellido)
  @NombreApellido()
  @Transform(({ value }) => value?.toUpperCase())
  primerApellido?: string

  @ApiProperty({ example: 'ALMARAZ' })
  @ValidateIf((o) => !o.primerApellido)
  @NombreApellido()
  @Transform(({ value }) => value?.toUpperCase())
  @Transform(({ value }) => value?.trim?.() ?? value)
  segundoApellido?: string

  @ApiProperty({ example: '2002-05-04' })
  @IsDateString()
  fechaNacimiento?: Date | null

  @ApiProperty({ example: '9941220' })
  @IsOptional()
  telefono?: string | null

  @ApiProperty({ example: 'M' })
  @IsOptional()
  @IsString()
  @IsIn(['M', 'F'], { message: 'El genero debe ser M o F' })
  @Transform(({ value }) => value?.trim?.() ?? value)
  genero?: string

  @ApiProperty({ example: '32f26897-cd66-4d1e-9feb-b785994f6a86 ' })
  @IsOptional()
  @IsUUID()
  uuidCiudadano?: string | null
}
