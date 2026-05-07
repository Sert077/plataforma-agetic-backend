import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import dotenv from 'dotenv'
import { EntityManager } from 'typeorm'

import { BaseService } from '@/common/base'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import {
  ActualizarPlantillaDto,
  FiltroPlantillaDto,
  PlantillaDto,
} from '../dto/plantilla.dto'
import { PlantillaRepository } from '../repository/plantilla.repository'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

dotenv.config()

@Injectable()
export class PlantillaService extends BaseService {
  constructor(
    @Inject() private readonly plantillaRepository: PlantillaRepository
  ) {
    super()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    const plantilla = await this.plantillaRepository.buscarPorId(
      id,
      transaccion
    )
    if (!plantilla) {
      throw new NotFoundException(`No se encontró la plantilla con id ${id}`)
    }
    return plantilla
  }

  async listarPorIdEntidad(
    idEntidad: string,
    paginacionQueryDto: FiltroPlantillaDto
  ) {
    return await this.plantillaRepository.listarPorIdEntidad(
      idEntidad,
      paginacionQueryDto
    )
  }

  async crear(
    plantillaDto: PlantillaDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    //TODO: Validar que el nombre no se repita
    return await this.plantillaRepository.crear(
      plantillaDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async buscarPorIdNodo(idNodo: string, transaccion?: EntityManager) {
    return await this.plantillaRepository.buscarPorIdNodo(idNodo, transaccion)
  }

  @TransaccionOpcional(PlantillaRepository)
  async actualizar(
    id: string,
    plantillaDto: ActualizarPlantillaDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria, idEntidad } = sesion

    const plantilla = await this.buscarPorId(id, transaccion)

    if (plantilla.idEntidad !== idEntidad) {
      throw new NotFoundException(
        `No tienes permisos para actualizar esta plantilla`
      )
    }

    await this.plantillaRepository.actualizar(
      id,
      plantillaDto,
      usuarioAuditoria,
      transaccion
    )
    return { id: plantilla.id }
  }
}
