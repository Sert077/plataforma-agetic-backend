import { BaseService } from '@/common/base'
import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { CampoRepository } from '../repository'
import { EntityManager } from 'typeorm'
import { Messages } from '@/common/constants/response-messages'
import { FormularioService } from './formulario.service'
import { TipoCampo } from '../constants'
import { ArchivoService } from './archivo.service'
import { CampoDtoDB } from '../dtos'

@Injectable()
export class CampoService extends BaseService {
  constructor(
    @Inject(CampoRepository) private campoRespository: CampoRepository,
    private readonly formularioService: FormularioService,
    private readonly archivoService: ArchivoService
  ) {
    super()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    const campo = await this.campoRespository.buscarPorId(id, transaccion)
    if (!campo) throw new PreconditionFailedException(Messages.NOT_FOUND_FIELD)

    return campo
  }

  async listar(idFormulario: string, idEntidad: string) {
    const formulario = await this.formularioService.buscarPorID(idFormulario)
    const campos = await this.campoRespository.listar(formulario.tipo)

    const logo = campos.find((campo) => campo.tipo === TipoCampo.LOGO)
    if (logo) {
      try {
        const logoArchivo =
          await this.archivoService.obtenerLogoPorEntidad(idEntidad)
        logo.datos['valorDefecto'] = logoArchivo.id
      } catch {
        this.logger.info('--- No se pudo recuperar el logo de la entidad ---')
      }
    }

    return campos
  }

  async crear(
    campoDto: CampoDtoDB,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const campo = await this.campoRespository.crear(
      campoDto,
      usuarioAuditoria,
      transaccion
    )
    return campo
  }

  async actualizar(
    id: string,
    campoDto: Partial<CampoDtoDB>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const campo = await this.buscarPorId(id, transaccion)
    await this.campoRespository.actualizar(
      campo.id,
      campoDto,
      usuarioAuditoria,
      transaccion
    )
    return { id: campo.id }
  }
}
