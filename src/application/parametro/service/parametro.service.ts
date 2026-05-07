import { BaseService } from '@/common/base/base-service'
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { ParametroRepository } from '../repository'
import { CrearParametroDto } from '../dto'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { Messages } from '@/common/constants/response-messages'
import { ActualizarParametroDto } from '../dto'
import { ParametroEstado } from '../constant'
import { EntityManager } from 'typeorm'

@Injectable()
export class ParametroService extends BaseService {
  constructor(
    @Inject(ParametroRepository)
    private parametroRepositorio: ParametroRepository
  ) {
    super()
  }

  async crear(parametroDto: CrearParametroDto, usuarioAuditoria: string) {
    const parametroRepetido = await this.parametroRepositorio.buscarCodigo(
      parametroDto.codigo
    )

    if (parametroRepetido) {
      throw new ConflictException(Messages.REPEATED_PARAMETER)
    }

    return await this.parametroRepositorio.crear(parametroDto, usuarioAuditoria)
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    return await this.parametroRepositorio.listar(paginacionQueryDto)
  }

  async listarPorGrupo(grupo: string, transaccion?: EntityManager) {
    return await this.parametroRepositorio.listarPorGrupo(grupo, transaccion)
  }

  async actualizarDatos(
    id: string,
    parametroDto: ActualizarParametroDto,
    usuarioAuditoria: string
  ) {
    const parametro = await this.parametroRepositorio.buscarPorId(id)
    if (!parametro) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    await this.parametroRepositorio.actualizar(
      id,
      parametroDto,
      usuarioAuditoria
    )
    return { id }
  }

  async activar(idParametro: string, usuarioAuditoria: string) {
    const parametro = await this.parametroRepositorio.buscarPorId(idParametro)
    if (!parametro) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    const parametroDto = new ActualizarParametroDto()
    parametroDto.estado = ParametroEstado.ACTIVO
    await this.parametroRepositorio.actualizar(
      idParametro,
      parametroDto,
      usuarioAuditoria
    )
    return {
      id: idParametro,
      estado: parametroDto.estado,
    }
  }

  async inactivar(idParametro: string, usuarioAuditoria: string) {
    const parametro = await this.parametroRepositorio.buscarPorId(idParametro)
    if (!parametro) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    const parametroDto = new ActualizarParametroDto()
    parametroDto.estado = ParametroEstado.INACTIVO
    await this.parametroRepositorio.actualizar(
      idParametro,
      parametroDto,
      usuarioAuditoria
    )
    return {
      id: idParametro,
      estado: parametroDto.estado,
    }
  }

  async obtenerPorCodigo(codigo: string, transaccion?: EntityManager) {
    const parametro = await this.parametroRepositorio.buscarPorCodigo(
      codigo,
      transaccion
    )
    if (!parametro) {
      throw new NotFoundException(Messages.NOT_FOUND_PARAMETER)
    }
    return parametro
  }

  async buscarPorId(idParametro: string, transaccion?: EntityManager) {
    const parametro = await this.parametroRepositorio.buscarPorId(
      idParametro,
      transaccion
    )
    if (!parametro) {
      throw new NotFoundException(Messages.NOT_FOUND_PARAMETER)
    }
    return parametro
  }
}
