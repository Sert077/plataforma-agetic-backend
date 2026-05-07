import { FormularioService } from '@/application/entidad/service/formulario.service'
import {
  RecursoDto,
  Referencias,
} from '@/application/flujo/dto/tranferencia.dto'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../../interfaces/nodo-transferencia.interface'
import { NodoDto } from '@/application/flujo/dto/nodo.dto'
import {
  obtenerIdsImagenes,
  obtenerIdsImagenesObjeto,
} from '../utils/objeto-formulario'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { TipoCampo } from '@/application/entidad/constants'

@Injectable()
export class CertificadoTransferencia implements NodoTransferencia {
  constructor(
    private readonly formularioService: FormularioService,
    private readonly archivoService: ArchivoService
  ) {}

  async obtenerRecursos(nodo: Nodo, idEntidad: string): Promise<RecursoDto[]> {
    const recursos: RecursoDto[] = []

    if (!nodo.idRecurso) {
      return recursos
    }

    const certificado = await this.formularioService.obtenerFormularioPorId(
      nodo.idRecurso
    )

    recursos.push({
      tabla: 'certificados',
      datos: certificado,
    })

    // Transferencia de imágenes
    const idsImagenes: string[] = []

    const encabezado = certificado.contenedor.encabezado
    const piePagina = certificado.contenedor.piePagina
    const componentesCuerpo = certificado.contenedor.cuerpo.componentes

    if (encabezado) {
      const idsImagenesEncabezado = obtenerIdsImagenesObjeto(
        encabezado,
        TipoCampo.IMAGEN
      )
      idsImagenes.push(...idsImagenesEncabezado)
    }

    if (piePagina) {
      const idsImagenesPie = obtenerIdsImagenesObjeto(
        piePagina,
        TipoCampo.IMAGEN
      )
      idsImagenes.push(...idsImagenesPie)
    }

    const idsImagenesCuerpo = obtenerIdsImagenes(
      componentesCuerpo,
      TipoCampo.IMAGEN
    )
    idsImagenes.push(...idsImagenesCuerpo)

    for (const idImagen of idsImagenes) {
      const imagen = await this.archivoService.obtener(idImagen, idEntidad)
      recursos.push({
        tabla: 'imagenes',
        datos: imagen,
      })
    }

    // Transferencia de logos
    const idsLogos: string[] = []

    if (encabezado) {
      const idsLogosEncabezado = obtenerIdsImagenesObjeto(
        encabezado,
        TipoCampo.LOGO
      )
      idsLogos.push(...idsLogosEncabezado)
    }

    if (piePagina) {
      const idsLogosPie = obtenerIdsImagenesObjeto(piePagina, TipoCampo.LOGO)
      idsLogos.push(...idsLogosPie)
    }

    const idsLogosCuerpo = obtenerIdsImagenes(componentesCuerpo, TipoCampo.LOGO)
    idsLogos.push(...idsLogosCuerpo)

    const existeAlMenosUnLogo = idsLogos.length > 0

    if (existeAlMenosUnLogo) {
      recursos.push({
        tabla: 'logos',
        datos: {
          id: idsLogos[0],
        },
      })
    }

    return recursos
  }

  actualizarReferencias(nodo: NodoDto, referencias: Referencias): NodoDto {
    return {
      ...nodo,
      configuracion: {
        ...nodo.configuracion,
        firma: {
          tipoFirma: nodo.configuracion?.firma?.tipoFirma || 'certificado',
        },
      },
      idRecurso: referencias[nodo.idRecurso!],
    }
  }
}
