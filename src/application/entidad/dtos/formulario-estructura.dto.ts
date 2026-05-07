import { IsIn, Validate, ValidateIf, ValidateNested } from 'class-validator'
import { Transform, Type } from 'class-transformer'
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  Max,
  Min,
  MaxLength,
  IsString,
  IsUUID,
  IsArray,
  IsBoolean,
  IsOptional,
  IsInt,
  Length,
  Matches,
} from '@/common/validation'
import {
  CategoriaCampo,
  TipoArchivo,
  TipoComponente,
  TipoFormulario,
  TipoSeleccion,
  TipoValidacion,
} from '../constants'
import { MapeoDto } from '@/application/flujo/dto/nodo.dto'
import {
  ExtensionesValidasPorTipo,
  IsValorDefectoValido,
} from '@/common/validation/formulario-estructura.validator'
import { AccionesFormDto } from './acciones.dto'
import { VigenciaDto } from './formulario.dto'
import { Messages } from '@/common/constants/response-messages'

class ImagenConfiguracionDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @Transform((e) => Number(e.value))
  @IsNumber()
  alto: number

  @Transform((e) => Number(e.value))
  @IsNumber()
  ancho: number

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  imagen?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  alineacion: string
}

class LogoConfiguracionDto {
  @Transform((e) => Number(e.value))
  @IsNumber()
  alto: number

  @Transform((e) => Number(e.value))
  @IsNumber()
  ancho: number

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  alineacion: string
}

class QRConfiguracionDto {
  @Transform((e) => Number(e.value))
  @IsNumber()
  dimension: number

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  alineacion: string
}

export class ValidacionConfigDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  mensaje: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  regex: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsOptional()
  @IsNumber()
  @Transform((e) => Number(e.value))
  edadMax?: number

  @IsOptional()
  @IsNumber()
  @Transform((e) => Number(e.value))
  edadMin?: number
}

class ValidacionDto {
  @IsNotEmpty()
  @IsEnum(TipoValidacion, { message: 'Tipo de validación no válido' })
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: TipoValidacion

  @IsOptional()
  @Transform((e) => Number(e.value))
  @IsNumber()
  @Min(0)
  minimo?: number

  @IsOptional()
  @Transform((e) => Number(e.value))
  @IsNumber()
  maximo?: number

  @IsOptional()
  @ValidateNested()
  @Type(() => ValidacionConfigDto)
  config: ValidacionConfigDto
}

export class VisibilidadDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string
}

class OpcionDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string
}

class SeleccionConfiguracionDto {
  @IsString()
  @IsEnum(TipoSeleccion)
  @Transform(({ value }) => value?.trim?.() ?? value)
  componente: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  disposicion: string

  @IsBoolean()
  multiple: boolean

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  fuenteDatos: string

  @IsString()
  @IsOptional()
  @IsIn(['string', 'number'])
  tipoValue?: string

  @ValidateNested()
  @Type(() => OpcionDto)
  opciones: OpcionDto[]

  @IsOptional()
  @IsString()
  @IsUUID()
  peticion: string

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoParams: MapeoDto[]

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoParamsRuta: MapeoDto[]
}

class TablaConfiguracionDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsOptional()
  @IsArray()
  columnas?: string[]
}

class ArchivoConfig {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(4)
  size: number

  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoArchivo, { message: 'tipo debe ser DOCUMENTOS o IMAGENES' })
  tipo: string

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(4)
  limite: number

  @IsBoolean()
  multiple: boolean

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @Validate(ExtensionesValidasPorTipo)
  tiposPermitidos: string[]
}

export class CampoDto {
  @IsString()
  id: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(200)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(200)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  ejemplo?: string

  @IsBoolean()
  requerido: boolean

  @IsBoolean()
  deshabilitado: boolean

  @IsInt()
  columnas: number

  @IsOptional()
  @IsEnum(CategoriaCampo)
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  categoria?: CategoriaCampo

  @IsOptional()
  @IsBoolean()
  mayusculas: boolean

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsOptional()
  @IsInt()
  filas: number

  @ValidateNested()
  @Type(() => ValidacionDto)
  validacion: ValidacionDto

  @ValidateNested()
  @Type(() => SeleccionConfiguracionDto)
  seleccionConfig?: SeleccionConfiguracionDto

  @IsOptional()
  @ValidateNested()
  @Type(() => ImagenConfiguracionDto)
  imagenConfig?: ImagenConfiguracionDto

  @IsOptional()
  @ValidateNested()
  @Type(() => LogoConfiguracionDto)
  logoConfig?: LogoConfiguracionDto

  @IsOptional()
  @ValidateNested()
  @Type(() => QRConfiguracionDto)
  qrConfig?: QRConfiguracionDto

  @IsOptional()
  @IsValorDefectoValido()
  valorDefecto: any

  @IsOptional()
  @IsArray()
  condicion?: any[]

  @IsOptional()
  visibilidad: VisibilidadDto

  @IsOptional()
  @ValidateNested()
  @Type(() => ArchivoConfig)
  archivoConfig: ArchivoConfig

  @IsOptional()
  @IsString()
  informacion?: string
}

export class EncabezadoDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsOptional()
  @IsNumber()
  @IsPositive()
  altoEncabezado?: number

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  componente: string

  @IsNotEmpty()
  @IsBoolean()
  mostrarEncabezado: boolean

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampoDto)
  estructura: CampoDto[]

  @IsOptional()
  acciones: string[]

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idEntidad?: string

  @IsOptional()
  @IsArray()
  contexto: string[]
}

class ContextoDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  variable: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string
}

export class PieDePaginaDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  componente: string

  @IsNotEmpty()
  @IsBoolean()
  mostrarEncabezado: boolean

  @IsOptional()
  @IsNumber()
  @IsPositive()
  altoEncabezado?: number

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampoDto)
  estructura: CampoDto[]

  @IsOptional()
  @IsArray()
  acciones: string[]

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContextoDto)
  contexto: ContextoDto[]
}

export class ObjetoDto {
  @IsOptional()
  @IsString()
  id: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  componente: string

  @IsOptional()
  @IsBoolean()
  mostrarEncabezado: boolean

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampoDto)
  estructura: CampoDto[]

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccionesFormDto)
  acciones: AccionesFormDto[]

  valorDefecto?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  datosSesion?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idEntidad?: string

  @IsOptional()
  @IsArray()
  contexto?: ContextoDto[]

  @IsOptional()
  @IsNumber()
  altoEncabezado?: number
}

export class TextoEnriquecidoDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  componente: string

  @IsOptional()
  @IsBoolean()
  mostrarEncabezado: boolean

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampoDto)
  estructura: CampoDto[]

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  valorDefecto?: string

  @IsOptional()
  @IsArray()
  acciones: string[]
}

export class TablaDto {
  @IsOptional()
  @IsString()
  id: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  componente: string

  @IsNotEmpty()
  @IsBoolean()
  mostrarEncabezado: boolean

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampoDto)
  estructura: CampoDto[]

  @IsOptional()
  @IsArray()
  acciones: string[]

  @IsOptional()
  @ValidateNested()
  @Type(() => TablaConfiguracionDto)
  tablaConfig?: TablaConfiguracionDto

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContextoDto)
  contexto: ContextoDto[]

  @IsOptional()
  @IsNumber()
  altoEncabezado: number
}

export class SeccionDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoComponente)
  tipo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  titulo: string

  @IsBoolean()
  multiple?: boolean

  @IsBoolean()
  requerido?: boolean

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(
    () => {
      return (obj: any) => {
        switch (obj.tipo) {
          case TipoComponente.OBJETO:
            return ObjetoDto

          case TipoComponente.TABLA:
            return TablaDto

          case TipoComponente.TEXTO_ENRIQUECIDO:
            return TextoEnriquecidoDto

          default:
            throw new Error(Messages.EXCEPTION_INVALID_TYPE)
        }
      }
    },
    {
      discriminator: {
        property: 'tipo',
        subTypes: [
          { value: ObjetoDto, name: TipoComponente.OBJETO },
          { value: TablaDto, name: TipoComponente.TABLA },
          {
            value: TextoEnriquecidoDto,
            name: TipoComponente.TEXTO_ENRIQUECIDO,
          },
        ],
      },
      keepDiscriminatorProperty: true,
    }
  )
  componentes: (ObjetoDto | TablaDto | TextoEnriquecidoDto)[]
}

export class CuerpoDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsOptional()
  @IsBoolean()
  multiple: boolean

  @IsArray()
  @ValidateNested({ each: true })
  @Type(
    () => {
      return (obj: any) => {
        switch (obj.tipo) {
          case TipoComponente.OBJETO:
            return ObjetoDto

          case TipoComponente.TABLA:
            return TablaDto

          case TipoComponente.SECCION:
            return SeccionDto

          case TipoComponente.TEXTO_ENRIQUECIDO:
            return TextoEnriquecidoDto

          default:
            throw new Error(Messages.EXCEPTION_INVALID_TYPE)
        }
      }
    },
    {
      discriminator: {
        property: 'tipo',
        subTypes: [
          { value: ObjetoDto, name: TipoComponente.OBJETO },
          { value: TablaDto, name: TipoComponente.TABLA },
          { value: SeccionDto, name: TipoComponente.SECCION },
          {
            value: TextoEnriquecidoDto,
            name: TipoComponente.TEXTO_ENRIQUECIDO,
          },
        ],
      },
      keepDiscriminatorProperty: true,
    }
  )
  componentes: (ObjetoDto | TablaDto | SeccionDto | TextoEnriquecidoDto)[]
}

export class FormularioEstructuraDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(10, 1000)
  @Matches(/^[A-Za-zÑñ0-9\-/()+*@#áéíóúÁÉÍÓÚ\s.,;:<>"']+$/)
  descripcion?: string

  @IsOptional()
  @IsNumber()
  versionMayor: number

  @IsOptional()
  @IsNumber()
  versionMenor: number

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/]+$/)
  cite: string

  @ValidateNested()
  @Type(() => VigenciaDto)
  vigencia: VigenciaDto

  @IsNotEmpty()
  @IsEnum(TipoFormulario)
  tipo: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/]+$/)
  codigoFormulario: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @IsArray()
  parametricas: string[]

  @ValidateNested()
  @Type(() => CuerpoDto)
  cuerpo: CuerpoDto

  @IsOptional()
  @ValidateIf((o) => o.tipo === TipoFormulario.CERTIFICADO)
  @ValidateNested()
  @Type(() => EncabezadoDto)
  encabezado?: EncabezadoDto

  @IsOptional()
  @ValidateIf((o) => o.tipo === TipoFormulario.CERTIFICADO)
  @ValidateNested()
  @Type(() => PieDePaginaDto)
  piePagina?: PieDePaginaDto

  @IsOptional()
  @IsBoolean()
  repetirEncabezado: boolean
}
