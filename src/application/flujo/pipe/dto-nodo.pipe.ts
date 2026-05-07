import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common'
import { ActualizarNodoPpeDto } from '../dto/nodo-ppe.dto'
import { ActualizarNodoCertificadoDto } from '../dto/nodo-certificado.dto'
import { ActualizarNodoFinDto } from '../dto/nodo-fin.dto'
import { ActualizarNodoInicioDto } from '../dto/nodo-inicio.dto'
import { ActualizarNodoFormularioDto } from '../dto/nodo-formulario.dto'
import {
  ActualizarNodoIopCifradoDto,
  ActualizarNodoIopDto,
} from '../dto/nodo-iop.dto'
import { plainToInstance } from 'class-transformer'
import { validate, ValidationError } from 'class-validator'
import { ActualizarNodoCondicionDto } from '../dto/nodo-condicion.dto'
import { NodoTipo } from '../constant'
import { ActualizarNodoMensajeriaDto } from '../dto/nodo-mensajeria.dto'
import { ActualizarNodoTareaDto } from '../dto/nodo-tarea.dto'
import { ActualizarNodoDerivadorDto } from '../dto/nodo-derivador.dto'

Injectable()
export class DtoNodoPipe implements PipeTransform {
  async transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body')
      throw Error('Este pipe debe ser usado en @Body()')

    const dto = this.obtenerClaseDto(value.tipo)
    if (!dto)
      throw new BadRequestException('No se pudo determinar el tipo nodo')

    const object = plainToInstance<
      | ActualizarNodoInicioDto
      | ActualizarNodoFinDto
      | ActualizarNodoFormularioDto
      | ActualizarNodoCertificadoDto
      | ActualizarNodoIopDto
      | ActualizarNodoIopCifradoDto
      | ActualizarNodoCondicionDto
      | ActualizarNodoPpeDto
      | ActualizarNodoMensajeriaDto
      | ActualizarNodoTareaDto
      | ActualizarNodoDerivadorDto,
      unknown
    >(dto, value)
    const errors = await validate(object, {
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

  obtenerClaseDto(tipo: string) {
    if (tipo === NodoTipo.INICIO) return ActualizarNodoInicioDto
    if (tipo === NodoTipo.FIN) return ActualizarNodoFinDto
    if (tipo === NodoTipo.FORM) return ActualizarNodoFormularioDto
    if (tipo === NodoTipo.CERTIFICADO) return ActualizarNodoCertificadoDto
    if (tipo === NodoTipo.IOP) return ActualizarNodoIopDto
    if (tipo === NodoTipo.IOP_CIFRADO) return ActualizarNodoIopCifradoDto
    if (tipo === NodoTipo.DECISION) return ActualizarNodoCondicionDto
    if (tipo === NodoTipo.PPE) return ActualizarNodoPpeDto
    if (tipo === NodoTipo.MENSAJERIA) return ActualizarNodoMensajeriaDto
    if (tipo === NodoTipo.TAREA) return ActualizarNodoTareaDto
    if (tipo === NodoTipo.DERIVADOR) return ActualizarNodoDerivadorDto
    return null
  }
}
