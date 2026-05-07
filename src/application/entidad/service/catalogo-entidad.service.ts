import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { GobBoService } from '../../../core/external-services/gobbo/gobbo.service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { VaultService } from '@/core/external-services/vault/vault.service'
import { Messages } from '../../../common/constants/response-messages'
import { CatalogoEntidadEstado, TipoArchivoEntidad } from '../constants'
import { BaseService } from '../../../common/base'
import { EntidadDto } from '../dtos'
import { CatalogoEntidadDto, CierreDto } from '../dtos'
import {
  ArchivoRepository,
  CatalogoEntidadRepository,
  CierreRepository,
  EntidadRepository,
} from '../repository'

@Injectable()
export class CatalogoEntidadService extends BaseService {
  constructor(
    @Inject(CatalogoEntidadRepository)
    private readonly catalogoEntidadRepository: CatalogoEntidadRepository,
    @Inject(EntidadRepository)
    private readonly entidadRepository: EntidadRepository,
    @Inject(CierreRepository)
    private readonly cierreRepository: CierreRepository,
    @Inject(ArchivoRepository)
    private readonly archivoRepository: ArchivoRepository,
    private readonly gobBoService: GobBoService,
    private readonly vaultService: VaultService
  ) {
    super()
  }

  async obtenerEntidad(id: string, transaccion?: EntityManager) {
    const entidad = await this.catalogoEntidadRepository.buscarPorId(
      id,
      transaccion
    )
    if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

    return entidad
  }

  async sincronizarEntidades(usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const entidades = await this.gobBoService.obtenerEntidades()
      const catalogoEntidadDto: CatalogoEntidadDto[] = []
      for (const entidad of entidades) {
        catalogoEntidadDto.push({
          denominacion: entidad.denominacion,
          sigla: entidad.sigla,
          logo: entidad.logo,
          codigo: entidad.codigo,
          idEntidad: entidad.id_entidad,
          estado: CatalogoEntidadEstado.SINCRONIZADO,
        })
      }
      return await this.catalogoEntidadRepository.insertar(
        await this.excluirCatalogoEntidadesGuardadas(
          catalogoEntidadDto,
          transaccion
        ),
        usuarioAuditoria,
        transaccion
      )
    }
    return await this.catalogoEntidadRepository.runTransaction(op)
  }

  private async excluirCatalogoEntidadesGuardadas(
    catalogoEntidadDto: CatalogoEntidadDto[],
    transaccion?: EntityManager
  ) {
    const entidadesEncontradas =
      await this.catalogoEntidadRepository.buscarPorIdsEntidad(
        catalogoEntidadDto.map((entidad) => {
          return entidad.idEntidad
        }),
        transaccion
      )
    const entidadesGuardadas = {}
    for (const entidad of entidadesEncontradas) {
      entidadesGuardadas[entidad.idEntidad] = entidad
    }
    return catalogoEntidadDto.filter((entidad) => {
      return !entidadesGuardadas[entidad.idEntidad]
    })
  }

  async actualizar(idEntidad: string, usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const entidad = await this.obtenerEntidad(idEntidad, transaccion)
      const entidadGobBo = await this.gobBoService.obtenerEntidad(
        entidad.idEntidad
      )
      return await this.catalogoEntidadRepository.actualizar(
        idEntidad,
        {
          denominacion: entidadGobBo.denominacion,
          logo: entidadGobBo.logo,
          sigla: entidadGobBo.sigla,
          codigo: entidadGobBo.codigo,
        },
        usuarioAuditoria,
        transaccion
      )
    }
    return await this.catalogoEntidadRepository.runTransaction(op)
  }

  async listar(filtroEntidadDto: PaginacionQueryDto) {
    const resultado =
      await this.catalogoEntidadRepository.listar(filtroEntidadDto)
    return resultado
  }

  async activar(id: string, usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const entidad = await this.obtenerEntidad(id, transaccion)
      const actualizarEntidad = await this.catalogoEntidadRepository.actualizar(
        entidad.id,
        { estado: CatalogoEntidadEstado.ACTIVO },
        usuarioAuditoria,
        transaccion
      )
      return actualizarEntidad
    }
    return await this.catalogoEntidadRepository.runTransaction(op)
  }

  async inactivar(id: string, usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const entidad = await this.obtenerEntidad(id, transaccion)
      const actualizarEntidad = await this.catalogoEntidadRepository.actualizar(
        entidad.id,
        { estado: CatalogoEntidadEstado.INACTIVO },
        usuarioAuditoria,
        transaccion
      )
      return actualizarEntidad
    }
    return await this.catalogoEntidadRepository.runTransaction(op)
  }

  async buscarPorIds(ids: string[], transaccion?: EntityManager) {
    const entidades =
      ids.length > 0
        ? await this.catalogoEntidadRepository.buscarPorIds(ids, transaccion)
        : []
    return entidades
  }

  private async excluirEntidadesGuardadas(
    ids: string[],
    transaccion?: EntityManager
  ) {
    const entidadesEncontradas = await this.buscarPorIds(ids, transaccion)
    return entidadesEncontradas.filter((catalogoEntidad) => {
      return !catalogoEntidad['entidad']
    })
  }

  async habilitar(ids: string[], usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      // Excluir entidades guardadas
      const catalogoEntidades = await this.excluirEntidadesGuardadas(
        ids,
        transaccion
      )

      // Mapear las entidades
      const entidades = catalogoEntidades.map(
        (entidad) =>
          ({
            nombre: entidad.denominacion,
            sigla: entidad.sigla,
            logo: entidad.logo,
            idEntidadGobBo: entidad.idEntidad,
          }) as EntidadDto
      )

      // Insertar entidades
      const resultado = await this.entidadRepository.insertar(
        entidades,
        usuarioAuditoria,
        transaccion
      )
      // Función para enviar mensaje a Vault Service
      const secretos = async (item) => {
        const entidad = await this.entidadRepository.buscarPorId(
          item.id,
          transaccion
        )
        if (entidad) {
          return await this.vaultService.crearSecretoEntidad(entidad.id)
        }
      }

      await Promise.all(resultado.identifiers.map(secretos))

      // Función para crear configuraciones
      const crearArchivosLogos = async (item) => {
        const entidad = await this.entidadRepository.buscarPorId(
          item.id,
          transaccion
        )
        if (entidad) {
          for (const e of entidades) {
            if (e.nombre === entidad.nombre && e.sigla === entidad.sigla) {
              // Guardar archivo
              await this.archivoRepository.crear(
                {
                  idEntidad: entidad.id,
                  nombre: e.logo ?? '', // ruta de imagen en el gob.bo
                  tipo: TipoArchivoEntidad.LOGO,
                  mimetype: '',
                  temporal: false,
                },
                usuarioAuditoria,
                transaccion
              )
            }
          }
        }
      }

      // Crear configuraciones
      await Promise.all(resultado.identifiers.map(crearArchivosLogos))

      // Insertar cierre
      await this.cierreRepository.insertar(
        resultado.identifiers.map(
          (entidad) =>
            ({
              idDescendiente: entidad.id,
              idRaiz: entidad.id,
              profundidad: 0,
            }) as CierreDto
        ),
        usuarioAuditoria,
        transaccion
      )
      return
    }
    return await this.catalogoEntidadRepository.runTransaction(op)
  }
}
