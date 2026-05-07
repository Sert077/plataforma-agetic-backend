import { BaseService } from '@/common/base'
import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { TramiteRepository } from '../repository/tramite.repository'
import {
  HabilitadosPortalQueryDto,
  ItemEntidadDto,
  ItemTramiteDto,
  PaginacionBusquedaPortalDto,
} from '../dto'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { TramiteArchivoService } from './tramite-archivo.service'
import { TramitePasoRepository } from '../repository/tramite-paso.repository'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { TextService } from '@/common/lib/text.service'
import { DocumentoCiteDto } from '../dto/params-id.dto'
import { MosparoService } from '@/core/mosparo/service/mosparo.service'
import { DataMosparoDto } from '@/core/mosparo/dto/mosparo.dto'
import { EntidadRepository } from '@/application/entidad/repository'
import { EstadoCertificado } from '../constants'
import dayjs from 'dayjs'

@Injectable()
export class TramitePublicoService extends BaseService {
  constructor(
    @Inject(TramiteRepository)
    private readonly tramiteRepository: TramiteRepository,
    @Inject(EntidadRepository)
    private readonly entidadRepository: EntidadRepository,
    @Inject(TramiteCertificacionRepository)
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository,
    @Inject(TramitePasoRepository)
    private readonly tramitePasoRepository: TramitePasoRepository,
    private readonly tramiteArchivoService: TramiteArchivoService,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly mosparoServicio: MosparoService
  ) {
    super()
  }

  async buscarTramite(query: PaginacionBusquedaPortalDto) {
    const lista = await this.tramiteRepository.buscarTramite(query)
    const resultado = lista.map((tramite) => {
      return {
        id: tramite.id,
        nombre: tramite.nombre,
        descripcion: tramite.descripcion,
        idFlujo: tramite.flujos[0].id,
      }
    })
    return resultado
  }

  async listarDestacados() {
    const lista = await this.tramiteRepository.listarDestacados()
    const destacados: ItemTramiteDto[] = []
    for (const tramite of lista) {
      const categoriasTramite =
        await this.tramiteRepository.obtenerCategoriasPorCatalogoTramite(
          tramite.catalogoTramiteId
        )
      destacados.push({
        id: tramite.id,
        nombre: tramite.nombre,
        descripcion: tramite.descripcion,
        entidad: tramite.entidadOrigenSigla ?? tramite.entidadOrigenNombre,
        categorias: categoriasTramite.map((item: any) => ({
          nombre: item.catalogoCategoria.nombre,
          imagen: item.catalogoCategoria.icono,
        })),
        slug: tramite.catalogoTramiteSlug,
        cantidadCertificaciones: Number(tramite.cantidadCertificaciones),
        idFlujo: tramite.idFlujo,
      })
    }
    return destacados
  }

  async listarHabilitados(paginacionQueryDto: HabilitadosPortalQueryDto) {
    const lista =
      await this.tramiteRepository.listarHabilitados(paginacionQueryDto)
    const [data, cantidad] = lista
    const habilitados: ItemTramiteDto[] = []
    for (const tramite of data) {
      const categoriasTramite =
        await this.tramiteRepository.obtenerCategoriasPorCatalogoTramite(
          tramite.catalogoTramiteId
        )
      habilitados.push({
        id: tramite.id,
        nombre: tramite.nombre,
        descripcion: tramite.descripcion,
        entidad: tramite.entidadOrigenSigla ?? tramite.entidadOrigenNombre,
        categorias: categoriasTramite.map((item: any) => ({
          nombre: item.catalogoCategoria.nombre,
          imagen: item.catalogoCategoria.icono,
        })),
        slug: tramite.catalogoTramiteSlug,
        cantidadCertificaciones: Number(tramite.cantidadCertificaciones),
        idFlujo: tramite.idFlujo,
        rectificacion: tramite.rectificacion,
      })
    }
    return [habilitados, cantidad]
  }

  async listarEntidadesCertificadoras() {
    const listaEntidades =
      await this.entidadRepository.obtenerEntidadesCertificadoras()
    const entidadesCertificadoras: ItemEntidadDto[] = []
    for (const entidad of listaEntidades) {
      const catalogoEntidad =
        await this.entidadRepository.obtenerCatalogoEntidadGobbo(
          entidad.idEntidadGobBo
        )
      const cierreAncestros = entidad.cierresAncestros.map((item) => {
        const nombre = item.descendiente.nombre
        const cantidadTramites = item.descendiente.tramites.length
        return { nombre, cantidadTramites }
      })
      const totalTramites = cierreAncestros.reduce(
        (acc, curr) => acc + curr.cantidadTramites,
        0
      )
      entidadesCertificadoras.push({
        id: entidad.id,
        denominacion: entidad.nombre,
        sigla: entidad.sigla,
        logo: catalogoEntidad?.logo,
        totalTramites: totalTramites,
      })
    }
    return entidadesCertificadoras
  }
  async obtenerEstadisticas() {
    const totalEntidades =
      await this.entidadRepository.totalEntidadesCertificadoras()
    const totalTramitesPublicados =
      await this.tramiteRepository.totalTramitesPublicados()

    const totalCertificaciones =
      await this.tramiteCertificacionRepository.totalCertificacionesEmitidas()
    return {
      totalCertificaciones: totalCertificaciones,
      totalTramites: totalTramitesPublicados,
      totalEntidadesC: totalEntidades,
    }
  }

  async obtenerDocumentoPorCite(datos: DocumentoCiteDto) {
    await this.mosparoServicio.mosparo(datos.dataMosparo)
    const tramitePaso =
      await this.tramitePasoRepository.obtenerPasoPorCiteCertificado(datos.cite)
    if (!tramitePaso) {
      throw new NotFoundException(
        `No se encontró el certificado con el código ${datos.cite}, verifique e intente nuevamente`
      )
    }
    const certificado =
      await this.tramiteArchivoService.obtenerArchivosTipoCertificadoPorIdPaso(
        tramitePaso.id
      )
    return certificado
  }

  async verificarCertificadoPorCite(datos: DocumentoCiteDto) {
    await this.mosparoServicio.mosparo(datos.dataMosparo)
    const tramitePaso =
      await this.tramitePasoRepository.obtenerPasoPorCiteCertificadoInfo(
        datos.cite.trim()
      )
    if (!tramitePaso) {
      throw new NotFoundException(
        `No encontramos el documento con la información que ingresaste, por favor revisa e intenta nuevamente`
      )
    }
    if (tramitePaso.estadoEditable === EstadoCertificado.CERTIFICADO_ANULADO) {
      throw new PreconditionFailedException(
        `Se ha encontrado el documento en base a la información que ingresaste, sin embargo, el mismo ha sido anulado por el solicitante en fecha ${dayjs(tramitePaso.fechaModificacion).format('DD/MM/YYYY')}, Por favor revisa e intenta nuevamente.`
      )
    }
    const entidadPadre = await this.entidadArbolService.obtenerEntidadPadre(
      tramitePaso.tramiteCertificacion.tramite.idEntidad
    )

    return {
      entidadEmisora: entidadPadre.nombre,
      fechaEmision: tramitePaso.metadata?.vigencia?.fechaEmision,
      solicitante: `${tramitePaso.tramiteCertificacion.usuario.persona.nombres} ${tramitePaso.tramiteCertificacion.usuario.persona.primerApellido} ${tramitePaso.tramiteCertificacion.usuario.persona.segundoApellido}`,
      fechaExpiracion:
        tramitePaso.metadata?.vigencia?.fechaExpiracion || undefined,
      cite: tramitePaso.cite,
    }
  }

  async verificarCertificadoPorCitePdf(
    file: BufferedFile,
    datos: DataMosparoDto
  ) {
    await this.mosparoServicio.mosparo(datos)
    const hashArchivo = await TextService.hashing(
      Buffer.from(file.buffer).toString('base64')
    )
    const archivo =
      await this.tramiteArchivoService.obtenerArchivoPorHash(hashArchivo)
    if (!archivo) {
      throw new NotFoundException(
        `No es posible certificar su autenticidad e integridad, el certificado ha expirado o fue anulado por el solicitante.`
      )
    }
    if (
      archivo.tramitePaso.estadoEditable ===
      EstadoCertificado.CERTIFICADO_ANULADO
    ) {
      throw new NotFoundException(
        `No es posible certificar su autenticidad e integridad, el certificado ha expirado o fue anulado por el solicitante.`
      )
    }

    return {
      entidadEmisora: archivo.entidad.nombre,
      fechaEmision: archivo.tramitePaso.metadata?.vigencia?.fechaEmision,
      solicitante: `${archivo.tramiteCertificacion.usuario.persona.nombres} ${archivo.tramiteCertificacion.usuario.persona.primerApellido} ${archivo.tramiteCertificacion.usuario.persona.segundoApellido}`,
      fechaExpiracion:
        archivo.tramitePaso.metadata?.vigencia?.fechaExpiracion || undefined,
      cite: archivo.tramitePaso.cite,
    }
  }
}
