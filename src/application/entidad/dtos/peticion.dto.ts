import { ApiProperty, PartialType } from '@nestjs/swagger'
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateNested,
  Matches,
  Min,
  IsNumber,
  IsUUID,
} from '@/common/validation'

import { MetodoPeticionEnum, TipoPeticionEnum } from '../constants'
import { CategoriaPeticion } from '@/common/constants'
import { UrlValida } from '@/common/validation/url-valida.validator'
import { IsJsonObject } from '@/common/validation/json-object.validator'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from '@/application/flujo/validation/validator/comun.validator'
import { RefDto } from './cifrado.dto'
import { Messages } from '@/common/constants/response-messages'

export class LlavesCifradoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  llavePrivadaConsumidor: string

  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  llavePublicaPublicador: string
}

export class Llave {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  label: string

  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  value: string
}

export class IopConfig {
  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Llave)
  llavePrivadaConsumidor: Llave

  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Llave)
  llavePublicaPublicador: Llave

  @ApiProperty()
  @IsNotEmpty()
  ref: RefDto

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  consultaDatosSolicitante: boolean
}

export class Encabezado {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Za-z0-9\-_.~!#$&'()*+,/:;=?@[\] ]+$/)
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(3, 50)
  clave: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(2000)
  valor: string

  @ApiProperty()
  @IsBoolean()
  dinamico: boolean
}

class MensajesDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  exito: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  error: string
}

class AccionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  titulo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  icono: string
}

class EvaluadorDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  expresion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

class NotificacionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  tiempoEsperaDias: number

  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => EvaluadorDto)
  evaluador: EvaluadorDto

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  body: any[]

  @IsNotEmpty()
  @ApiProperty()
  @IsJsonObject({
    message: 'Debe ser un objeto JSON válido',
  })
  bodyNotificacion: { [key: string]: any }
}

class UrlRedireccionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  origen?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  destino?: string
}

export class RecuperacionConfigDto {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => IopConfig)
  iop?: IopConfig

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  evaluarRespuesta: boolean

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => EvaluadorDto)
  evaluador?: EvaluadorDto

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => MensajesDto)
  mensajes?: MensajesDto

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => AccionDto)
  accion?: AccionDto
}

class OpcionesConfigDto {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => IopConfig)
  iop?: IopConfig

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  rutaListaOrigen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

class NotificacionConfigDto {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => IopConfig)
  iop?: IopConfig

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  evaluarRespuesta: boolean

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => EvaluadorDto)
  evaluador?: EvaluadorDto

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => UrlRedireccionDto)
  urlRedireccion?: UrlRedireccionDto

  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => NotificacionDto)
  notificacion: NotificacionDto
}

export class CrearPeticionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  titulo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(10, 1000)
  descripcion?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(TipoPeticionEnum)
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(CategoriaPeticion)
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  categoria: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @UrlValida({ message: 'La URL Base proporcionada no es válida.' })
  @Length(10, 255)
  urlBase: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(255)
  urlRecurso: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  urlEstado?: string

  @ApiProperty({ example: 'GET' })
  @IsNotEmpty()
  @IsEnum(MetodoPeticionEnum)
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  metodo: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Encabezado)
  encabezados?: Encabezado[]

  @ApiProperty()
  @IsOptional()
  @IsJsonObject({ message: 'Parametros debe ser un objeto JSON válido' })
  parametros?: { [key: string]: any }

  @ApiProperty()
  @IsOptional()
  @IsJsonObject({
    message: 'Parametros dinámicos debe ser un objeto JSON válido',
  })
  parametrosRuta?: { [key: string]: any }

  @ApiProperty()
  @IsNotEmpty()
  @IsJsonObject({ message: 'Body debe ser un objeto JSON válido' })
  body: { [key: string]: any }

  @ApiProperty()
  @IsNotEmpty()
  @IsJsonObject({ message: 'Respuesta debe ser un objeto JSON válido' })
  respuesta: { [key: string]: any }

  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type((options: any) => {
    const object = options?.object
    switch (object?.categoria) {
      case CategoriaPeticion.RECUPERACION:
        return RecuperacionConfigDto
      case CategoriaPeticion.OPCIONES:
        return OpcionesConfigDto
      case CategoriaPeticion.NOTIFICACION:
        return NotificacionConfigDto
      default:
        throw new Error(Messages.EXCEPTION_INVALID_CATEGORY)
    }
  })
  configuracion:
    | RecuperacionConfigDto
    | OpcionesConfigDto
    | NotificacionConfigDto

  @ApiProperty()
  @IsJsonObject({ message: 'Envio debe ser un objeto JSON válido' })
  respuestaPeticion: { [key: string]: any }

  codigo?: string
}
export class PeticionDto extends CrearPeticionDto {
  idEntidad: string
  codigo: string
}

export class ActualizarPeticionDto extends PartialType(CrearPeticionDto) {}

export class ActualizarPeticionPublicadoDto {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @UrlValida({ message: 'La URL Base proporcionada no es válida.' })
  urlBase: string

  configuracion: { [key: string]: any }
}

export class ActualizarEstadoPeticionDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string
}

export class ServicioDto {
  @ApiProperty({ example: 'SEGIP' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @ApiProperty({ example: 'GET' })
  @IsNotEmpty()
  @IsEnum(MetodoPeticionEnum)
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  metodo: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @Length(10, 255)
  url: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Encabezado)
  encabezados?: Encabezado[]

  @ApiProperty()
  @IsOptional()
  @IsJsonObject()
  parametros?: any

  @ApiProperty()
  @IsOptional()
  @IsJsonObject()
  parametrosRuta?: any

  @ApiProperty()
  @IsNotEmpty()
  @IsJsonObject()
  body?: any
}

export class ServicioCifradoDto extends ServicioDto {
  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => LlavesCifradoDto)
  llaves: LlavesCifradoDto

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => RefDto)
  ref: RefDto
}

export class ExpresionDto {
  @ApiProperty()
  @IsString()
  expresion: string

  @ApiProperty()
  contexto: any
}
