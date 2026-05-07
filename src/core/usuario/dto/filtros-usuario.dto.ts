import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { IsString, IsOptional, IsEnum, IsArray } from '@/common/validation'
import { RolEnum } from '@/core/authorization/rol.enum'
import { NotFoundException } from '@nestjs/common'
import { Transform } from 'class-transformer'
import { isUUID } from 'class-validator'

export class FiltrosUsuarioDto extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  entidad?: string

  @IsOptional()
  @IsArray()
  @IsEnum(RolEnum, { each: true })
  rolNombre?: RolEnum[]

  @Transform(({ value }) => {
    if (!value) return null
    for (const item of value.split(',')) {
      const esUuid = isUUID(item)
      if (!esUuid) {
        throw new NotFoundException(`El valor ${item} no es uuid`)
      }
    }
    return value
  })
  rol?: Array<string>
}
