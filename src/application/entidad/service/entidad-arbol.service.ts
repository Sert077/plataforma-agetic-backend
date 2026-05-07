import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { BaseService } from '@/common/base'
import { EntityManager } from 'typeorm'

import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { Messages } from '../../../common/constants/response-messages'
import { ArbolEntidad, EntidadCierre } from '../util/arbol-entidad'
import { CierreRepository, EntidadRepository } from '../repository'
import { PROFUNDIDAD_UNIDAD_CERTIFICADORA } from '@/common/constants'

@Injectable()
export class EntidadArbolService extends BaseService {
  constructor(
    @Inject(EntidadRepository)
    private readonly entidadRepository: EntidadRepository,
    @Inject(CierreRepository)
    private readonly cierreRepository: CierreRepository
  ) {
    super()
  }

  async obtenerEntidadRaiz(idEntidad: string, transaccion?: EntityManager) {
    const entidad = await this.cierreRepository.obtenerEntidadRaiz(
      idEntidad,
      transaccion
    )
    if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    return entidad
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerEntidadesPorIdRaiz(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return (await this.entidadRepository.obtenerEntidadesPorIdRaiz(
      idEntidad,
      transaccion
    )) as unknown as Array<EntidadCierre>
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerArbol(idEntidad: string, transaccion?: EntityManager) {
    const entidad = await this.obtenerEntidadRaiz(idEntidad, transaccion)
    const entidades = await this.obtenerEntidadesPorIdRaiz(
      entidad.id,
      transaccion
    )
    const arbolEntidad = new ArbolEntidad(entidades)
    return arbolEntidad
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerEntidadesHijas(
    idEntidad: string,
    transaccion?: EntityManager,
    excluir: boolean = false
  ) {
    const entidades = await this.obtenerEntidadesPorIdRaiz(
      idEntidad,
      transaccion
    )
    const arbolEntidad = new ArbolEntidad(entidades)
    return arbolEntidad.obtenerRamaComoObjetos(
      idEntidad,
      excluir ? idEntidad : undefined
    )
  }

  async obtenerDependientesDirectos(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.cierreRepository.obtenerDescendientes(
      idEntidad,
      transaccion
    )
  }

  async esEntidadHijoDirecto(
    idEntidadPadre: string,
    idEntidadHijo: string,
    transaccion?: EntityManager
  ): Promise<boolean> {
    const cierres = await this.obtenerDependientesDirectos(
      idEntidadPadre,
      transaccion
    )
    const existe = cierres.find((cierre) => {
      return cierre.idDescendiente === idEntidadHijo
    })
    return existe ? true : false
  }

  async esEntidadHijo(
    idEntidadPadre: string,
    idEntidadHijo: string,
    transaccion?: EntityManager,
    excluir?: string
  ): Promise<boolean> {
    const arbol = await this.obtenerArbol(idEntidadPadre, transaccion)
    const entidades = arbol.obtenerRamaComoObjetos(idEntidadPadre, excluir)
    const existe = entidades.find((entidad) => {
      return entidad.id === idEntidadHijo
    })
    return existe ? true : false
  }

  async obtenerEntidadPadre(
    idEntidadHijo: string,
    transaccion?: EntityManager
  ) {
    const entidad = await this.cierreRepository.obtenerEntidadPadre(
      idEntidadHijo,
      transaccion
    )
    if (!entidad) throw new NotFoundException(Messages.ENTITY_SUPERIOR_INACTIVE)
    return entidad
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerArbolEntidad(idEntidad: string, transaccion?: EntityManager) {
    const entidad = await this.entidadRepository.buscarPorId(
      idEntidad,
      transaccion
    )
    if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

    const entidadPadre = await this.cierreRepository.obtenerNodoPadre(
      idEntidad,
      transaccion
    )
    if (!entidadPadre) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

    return entidadPadre
  }

  async esUnidadCertificadora(idEntidad: string, transaccion?: EntityManager) {
    const cierre = await this.cierreRepository.obtenerCierrePorIdEntidad(
      idEntidad,
      transaccion
    )
    if (!cierre) {
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    }
    return cierre.profundidad === PROFUNDIDAD_UNIDAD_CERTIFICADORA
  }
}
