import { ApiProperty } from '@nestjs/swagger'
import {
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class Cifrado {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  motorSecreto: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  clave: string
}
export class CrearClaveCifrado extends Cifrado {}

export class CifrarData extends Cifrado {
  @ApiProperty()
  @IsObject()
  data: object
}

export class DescifrarData extends Cifrado {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  data: string
}

export class CifrarEntidadData {
  @ApiProperty()
  @IsUUID()
  idEntidad: string

  @ApiProperty()
  @IsObject()
  data: object
}

export class DescifrarEntidadData extends Cifrado {
  @ApiProperty()
  @IsUUID()
  idEntidad: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  data: string
}

export class RotarClaveManual extends Cifrado {}

export class ReempaquetarData extends Cifrado {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  textoCifrado: string
}

export class GenerarClaveDatos extends Cifrado {}

export class ConfiguracionClave extends Cifrado {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  periodoRotacionClave?: number

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  minimaVersionDescifrado?: number
}
