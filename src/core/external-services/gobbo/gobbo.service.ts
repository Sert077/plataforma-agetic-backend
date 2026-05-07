import { Observable, firstValueFrom } from 'rxjs'
import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { map } from 'rxjs/operators'

import { ExternalServiceException } from '../../../common/exceptions'
import { BaseService } from '../../../common/base'
import {
  ObtenerEntidadesDto,
  ObtenerEntidadDto,
  ObtenerTramitesDto,
  ObtenerTramiteDto,
  ParamTramiteDto,
  ObtenerCategoriasDto,
} from './gobbo.dto'

@Injectable()
export class GobBoService extends BaseService {
  constructor(private httpService: HttpService) {
    super()
  }

  async obtenerCategorias() {
    try {
      const response: Observable<ObtenerCategoriasDto> = this.httpService
        .get('/publico/categorias')
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      this.logger.auditInfo('GobBo', 'Se realizó la petición')
      return result.datos
    } catch (error) {
      this.logger.auditError('GobBo', 'Falló al realizar la petición', {
        status: error.response?.status,
        data: error.response?.data,
      })
      const mensaje = 'Ocurrió un error al obtener las categorías'
      throw new ExternalServiceException('GobBo', error, mensaje)
    }
  }

  async obtenerEntidades() {
    try {
      const response: Observable<ObtenerEntidadesDto> = this.httpService
        .get('/publico/entidades')
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      this.logger.auditInfo('GobBo', 'Se realizó la petición')
      return result.datos
    } catch (error) {
      this.logger.auditError('GobBo', 'Falló al realizar la petición', {
        status: error.response?.status,
        data: error.response?.data,
      })
      const mensaje = 'Ocurrió un error al obtener las entidades'
      throw new ExternalServiceException('GobBo', error, mensaje)
    }
  }

  async obtenerEntidad(idEntidad: number) {
    try {
      const response: Observable<ObtenerEntidadDto> = this.httpService
        .get(`/publico/entidades/${idEntidad}`)
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      this.logger.auditInfo('GobBo', 'Se realizó la petición')
      return result.datos
    } catch (error) {
      this.logger.auditError('GobBo', 'Falló al realizar la petición', {
        status: error.response?.status,
        data: error.response?.data,
      })
      const mensaje = 'Ocurrió un error al obtener la entidad'
      throw new ExternalServiceException('GobBo', error, mensaje)
    }
  }

  async obtenerTramitesPorSoloEntidad(idEntidad: number) {
    try {
      const response: Observable<ObtenerTramitesDto> = this.httpService
        .get(`/publico/tramites?idEntidad=${idEntidad}`)
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      return { tramites: result.datos, total: result.total }
    } catch (error) {
      const mensaje = 'Ocurrió un error al obtener los trámites'
      throw new ExternalServiceException('GobBo', error, mensaje)
    }
  }

  async obtenerTramitesPorEntidad(parametrosTramite: ParamTramiteDto) {
    try {
      const response: Observable<ObtenerTramitesDto> = this.httpService
        .get(
          `/publico/tramites?idEntidad=${parametrosTramite.idEntidad}&tipoTramite=${parametrosTramite.tipoTramite}&limite=${parametrosTramite.limite}&pagina=${parametrosTramite.pagina}`
        )
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      return { tramites: result.datos, total: result.total }
    } catch (error) {
      const mensaje = 'Ocurrió un error al obtener los trámites'
      throw new ExternalServiceException('GobBo', error, mensaje)
    }
  }

  async obtenerTramiteDetalle(idTramite: number) {
    try {
      const response: Observable<ObtenerTramiteDto> = this.httpService
        .get(`/publico/tramites/${idTramite}`)
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      return result.datos
    } catch (error) {
      const mensaje = 'Ocurrió un error al obtener el trámite'
      throw new ExternalServiceException('GobBo', error, mensaje)
    }
  }
}
