import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { FuncionesTransformacion, Operacion, TipoDatoTarea } from '../constant'
import { ActualizarNodo, MapeoDto } from './nodo.dto'

export class ListaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaOrigen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaDestino: string

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(Operacion)
  operacion: Operacion

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FormateoListaDto)
  listaFormato: FormateoListaDto[]

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CamposDto)
  campos: CamposDto[]
}

export class FormateoListaDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  campo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(FuncionesTransformacion)
  funcion: FuncionesTransformacion
}

export class CamposDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  color: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipoPrimitivo: string

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  requerido: boolean

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CamposDto)
  campos: CamposDto[]
}

export class ConfiguracionTareaDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  @Type(() => MapeoDto)
  mapeoConfig?: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @Type(() => TratamientoDto)
  tratamiento?: TratamientoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @Type(() => SalidaDatoDto)
  salidasDatos?: SalidaDatoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @Type(() => ListaDto)
  lista?: ListaDto[]
}

export class ActualizarNodoTareaDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionTareaDto)
  configuracion: ConfiguracionTareaDto
}

export class TratamientoDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  campo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(FuncionesTransformacion)
  funcion: FuncionesTransformacion

  // NOTE: Descomentar dependiendo el detalle de la actualizacionn de especificacion
  /*@IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  variable: string

  @IsNotEmpty()
  @IsEnum(TipoDatoTarea)
  tipo: TipoDatoTarea*/
}

export class SalidaDatoDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  variable: string

  @IsNotEmpty()
  @IsEnum(TipoDatoTarea)
  tipo: TipoDatoTarea

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExpresionSalidaDto)
  expresiones: ExpresionSalidaDto[]
}

export class ExpresionSalidaDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string

  @ApiProperty({
    description: 'Puede ser string, number o boolean',
    type: [String, Number, Boolean],
    required: false,
  })
  @IsNotEmpty()
  @ValidateIf((_, value) => typeof value === 'string')
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((_, value) => typeof value === 'number')
  @IsNumber()
  @ValidateIf((_, value) => typeof value === 'boolean')
  @IsBoolean()
  valor: string | number | boolean
}

export class ValidarSalidaDatos {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalidaDatoDto)
  salidasDatos: SalidaDatoDto[]
}

export class ValidarTratamiento {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TratamientoDto)
  tratamiento: TratamientoDto[]
}

export class ValidarLista {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ListaDto)
  lista: ListaDto[]
}
