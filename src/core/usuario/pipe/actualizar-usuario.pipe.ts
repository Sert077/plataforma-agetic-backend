import { RolEnum } from '@/core/authorization/rol.enum'
import {
  ArgumentMetadata,
  BadRequestException,
  Inject,
  PipeTransform,
  ValidationError,
} from '@nestjs/common'
import { REQUEST } from '@nestjs/core'
import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import {
  ActualizarUsuarioAgenciaDto,
  ActualizarUsuarioEntidadUnidadDto,
  ActualizarUsuarioPlataformaDto,
} from '../dto/actualizar-usuario-rol.dto'

export class ActualizarUsuarioPipe implements PipeTransform {
  constructor(@Inject(REQUEST) private readonly request: any) {}

  async transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'param') return value

    if (metadata.type !== 'body')
      throw new BadRequestException('Este pipe debe ser usado en @Body()')

    const user = this.request.user

    let DtoClass: any
    switch (user.rol) {
      case RolEnum.ADMINISTRADOR:
        DtoClass = ActualizarUsuarioPlataformaDto
        break
      case RolEnum.ADMINISTRADOR_PLATAFORMA:
      case RolEnum.ADMINISTRADOR_ENTIDAD:
        DtoClass = ActualizarUsuarioEntidadUnidadDto
        break
      case RolEnum.ADMINISTRADOR_UNIDAD:
        DtoClass = ActualizarUsuarioAgenciaDto
        break
      default:
        throw new BadRequestException(
          `Rol ${user.rol} no autorizado para crear usuarios.`
        )
    }

    const dto = plainToInstance(DtoClass, value)

    const errors = await validate(dto, {
      forbidNonWhitelisted: true,
      whitelist: true,
    })

    if (errors.length > 0) {
      const form = this.errorsToArrayString(errors).join(' | ')
      throw new BadRequestException(form, {})
    }

    return value
  }

  private errorsToArrayString(errors: ValidationError[]): string[] {
    const constraints: string[] = []

    for (const error of errors) {
      if (error.constraints) {
        const constraintValues = Object.values(error.constraints)
        constraints.push(...constraintValues)
      }

      if (error.children) {
        const childConstraints = this.errorsToArrayString(error.children)
        constraints.push(...childConstraints)
      }
    }

    return constraints
  }
}
