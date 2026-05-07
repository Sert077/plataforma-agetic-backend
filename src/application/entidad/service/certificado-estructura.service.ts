import { BaseService } from '@/common/base'
import { Inject, Injectable } from '@nestjs/common'
import {
  MetadataGeneradorPdf,
  ResultadoComponente,
} from '../../entidad/interface/certificado-estructura.inteface'
import { ArchivoService } from './archivo.service'
import { TramiteArchivoRepository } from '@/application/tramite/repository/tramite-archivo.repository'
import { TipoCampo, TipoComponente } from '../constants'
import { qrBase64 } from '@/templates/img/qrBase64'
import { formatDate, formatTime } from '@/common/utils/date'
import { EntityManager } from 'typeorm'
import {
  limpiarVariablesIndefinidas,
  obtenerValoresObjeto,
  SELECT_SEPARATOR,
} from '@/common/utils/mapper'
import { EvaluadorExpresionService } from './evaluador-expresion.service'
import {
  CuerpoDto,
  EncabezadoDto,
  FormularioEstructuraDto,
  ObjetoDto,
  PieDePaginaDto,
  TablaDto,
  TextoEnriquecidoDto,
} from '../dtos'

const DATE_FORMAT = 'DD/MM/YYYY'
const TIME_FORMAT = 'hh:mm A'

@Injectable()
export class CertificadoEstructuraService extends BaseService {
  constructor(
    private readonly archivoService: ArchivoService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService,
    @Inject(TramiteArchivoRepository)
    private tramiteArchivoRespository: TramiteArchivoRepository
  ) {
    super()
  }

  private async procesarCampos(
    estructura: any[],
    valoresItem: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ): Promise<ResultadoComponente['estructura']> {
    const { idEntidad, qrImage } = metadata

    const result: any[] = []

    if (!valoresItem) return result

    for (const campo of estructura) {
      const expresionVisibilidad = campo?.visibilidad?.expresion

      if (expresionVisibilidad) {
        const contextoNativo = limpiarVariablesIndefinidas(valoresItem)
        const contexto = obtenerValoresObjeto(contextoNativo)
        const esVisible = this.evaluadorExpresionService.evaluarExpresion(
          expresionVisibilidad,
          contexto
        ).evaluacion

        if (!esVisible) {
          continue
        }
      }

      const valor = valoresItem[campo.nombre]

      switch (campo.tipo) {
        case 'enlace': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: campo.valorDefecto,
            columnas: campo.columnas,
          })
          break
        }
        case 'titulo':
        case 'informacion': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: campo.valorDefecto,
            columnas: campo.columnas,
          })
          break
        }
        case 'imagen': {
          if (!campo.valorDefecto) break
          const imagen = await this.archivoService.obtener(
            campo.valorDefecto || '',
            idEntidad,
            transaccion
          )
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: `data:${imagen.typefile};base64,${imagen.base64}`,
            alto: campo.imagenConfig?.alto || 100,
            ancho: campo.imagenConfig?.ancho || 100,
            alineacion: campo.imagenConfig?.alineacion,
            columnas: campo.columnas,
          })
          break
        }
        case 'logo': {
          if (!campo.valorDefecto) break
          const imagen = await this.archivoService.obtener(
            campo.valorDefecto || '',
            idEntidad,
            transaccion
          )
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: TipoCampo.IMAGEN,
            valor: `data:${imagen.typefile};base64,${imagen.base64}`,
            alto: campo.logoConfig?.alto || 100,
            ancho: campo.logoConfig?.ancho || 100,
            alineacion: campo.logoConfig?.alineacion,
            columnas: campo.columnas,
          })
          break
        }
        case 'archivo': {
          const valorArchivo: string[] = []
          if (valor) {
            const tramiteArchivos =
              await this.tramiteArchivoRespository.obtenerTramiteArchivosPorIds(
                valor,
                transaccion
              )
            for (const item of tramiteArchivos) {
              valorArchivo.push(`${item.nombre} (${item.hash})`)
            }
          }
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: valorArchivo,
            columnas: campo.columnas,
          })
          break
        }
        case 'fecha': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: formatDate(valor, DATE_FORMAT),
          })
          break
        }
        case 'hora': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: formatTime(valor, TIME_FORMAT),
          })
          break
        }
        case 'qr': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: `${qrImage}`,
            alto: campo.qrConfig?.dimension || 100,
            ancho: campo.qrConfig?.dimension || 100,
            alineacion: campo.qrConfig?.alineacion,
            columnas: campo.columnas,
            filas: campo.filas,
          })
          break
        }
        default: {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            ejemplo: campo.ejemplo,
            columnas: campo.columnas,
            valor: valor,
            selectConfig:
              campo.tipo === 'seleccion' ? campo.seleccionConfig : undefined,
          })
          break
        }
      }
    }
    return result
  }

  private async rellenarCampos(
    idEntidad: string,
    estructura: any[],
    transaccion?: EntityManager
  ): Promise<ResultadoComponente['estructura']> {
    const result: any[] = []
    for (const campo of estructura) {
      switch (campo.tipo) {
        case 'enlace':
        case 'titulo':
        case 'informacion': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: campo.valorDefecto,
            columnas: campo.columnas,
            filas: campo?.filas,
          })
          break
        }
        case 'imagen': {
          if (!campo.valorDefecto) break
          const imagen = await this.archivoService.obtener(
            campo.valorDefecto || '',
            idEntidad,
            transaccion
          )
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: `data:${imagen.typefile};base64,${imagen.base64}`,
            alto: campo.imagenConfig?.alto || 100,
            ancho: campo.imagenConfig?.ancho || 100,
            alineacion: campo.imagenConfig?.alineacion,
            columnas: campo.columnas,
          })
          break
        }
        case 'logo': {
          if (!campo.valorDefecto) break
          const imagen = await this.archivoService.obtener(
            campo.valorDefecto || '',
            idEntidad,
            transaccion
          )
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: TipoCampo.IMAGEN,
            valor: `data:${imagen.typefile};base64,${imagen.base64}`,
            alto: campo.logoConfig?.alto || 100,
            ancho: campo.logoConfig?.ancho || 100,
            alineacion: campo.logoConfig.alineacion,
            columnas: campo.columnas,
          })
          break
        }
        case 'archivo': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: ['vista-previa-archivo.pdf'],
            columnas: campo.columnas,
          })
          break
        }
        case 'fecha': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: `<strong>{{DD/MM/AAAA}}</strong>`,
          })
          break
        }
        case 'hora': {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: `<strong>{{hh:mm AM}}</strong>`,
          })
          break
        }
        case 'qr': {
          const image = qrBase64
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            tipo: campo.tipo,
            valor: `${image}`,
            alto: campo.qrConfig?.dimension || 100,
            ancho: campo.qrConfig?.dimension || 100,
            alineacion: campo.qrConfig?.alineacion,
            columnas: campo.columnas,
            filas: campo.filas,
          })
          break
        }
        case 'seleccion': {
          const esMultiple = campo.seleccionConfig?.multiple
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            ejemplo: campo.ejemplo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: esMultiple
              ? [`FAKE::<strong>{{${campo.nombre}}}</strong>`]
              : `FAKE::<strong>{{${campo.nombre}}}</strong>`,
            selectConfig: campo?.seleccionConfig ?? undefined,
          })
          break
        }
        case 'check': {
          const valor = campo.valorDefecto ?? true
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            ejemplo: campo.ejemplo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: valor,
            selectConfig:
              campo.tipo === 'seleccion' ? campo.seleccionConfig : undefined,
          })
          break
        }
        default: {
          result.push({
            nombre: campo.nombre,
            titulo: campo.titulo,
            ejemplo: campo.ejemplo,
            tipo: campo.tipo,
            columnas: campo.columnas,
            valor: `<strong>{{${campo.nombre}}}</strong>`,
            selectConfig:
              campo.tipo === 'seleccion' ? campo.seleccionConfig : undefined,
          })
          break
        }
      }
    }

    return result
  }

  private async obtenerEstructuraObjetos(
    componente: ObjetoDto | TextoEnriquecidoDto,
    valoresItem: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ): Promise<ResultadoComponente[]> {
    const { idEntidad, vistaPrevia } = metadata

    const estructuraObjetos: ResultadoComponente[] = []

    const resultado: ResultadoComponente = {
      nombre: componente.nombre,
      titulo: componente.titulo,
      tipo: componente.tipo as TipoComponente,
      mostrarEncabezado: componente.mostrarEncabezado,
    }

    if (resultado.tipo === TipoComponente.TEXTO_ENRIQUECIDO) {
      resultado.valorDefecto = componente.valorDefecto
    }

    if ('estructura' in componente) {
      if (vistaPrevia) {
        resultado.estructura = await this.rellenarCampos(
          idEntidad,
          componente.estructura,
          transaccion
        )
        estructuraObjetos.push(resultado)
      } else {
        resultado.estructura = await this.procesarCampos(
          componente.estructura,
          valoresItem,
          metadata,
          transaccion
        )
        estructuraObjetos.push(resultado)

        const estructuraObjetosDependientes =
          await this.obtenerEstructuraObjetosDependientes(
            componente,
            valoresItem,
            metadata,
            transaccion
          )
        estructuraObjetos.push(...estructuraObjetosDependientes)
      }
    }

    return estructuraObjetos
  }

  private async obtenerEstructuraTabla(
    componente: TablaDto,
    valoresComponente: Record<string, any>[],
    metadata: MetadataGeneradorPdf
  ): Promise<ResultadoComponente> {
    const { idEntidad, vistaPrevia } = metadata

    const resultado: ResultadoComponente = {
      nombre: componente.nombre,
      titulo: componente.tablaConfig?.titulo || 'Lista',
      tipo: componente.tipo,
    }

    if ('estructura' in componente && componente.estructura.length > 0) {
      if (vistaPrevia) {
        const columnas =
          componente.estructura?.map((campo) => ({
            titulo: campo.titulo,
            tipo: campo.tipo as TipoCampo,
            nombre: campo.nombre,
            categoria: campo.categoria!,
          })) || []

        const camposRellenados = (await this.rellenarCampos(
          idEntidad,
          componente.estructura
        )) as Record<string, any>[]

        const fila = camposRellenados.reduce((acc, campo) => {
          return {
            ...acc,
            [campo.nombre]: [campo.valor],
          }
        }, {})

        resultado.estructura = {
          columnas,
          filas: [fila],
        }
      } else {
        const columnas =
          componente.estructura?.map((campo) => ({
            titulo: campo.titulo,
            tipo: campo.tipo as TipoCampo,
            nombre: campo.nombre,
            categoria: campo.categoria!,
          })) || []

        resultado.estructura = {
          columnas,
          filas: valoresComponente,
        }
      }
    }

    return resultado
  }

  private async obtenerEstructuraObjetosDependientes(
    componente: ObjetoDto | TextoEnriquecidoDto,
    valoresItem: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ): Promise<ResultadoComponente[]> {
    const estructuraObjetosDependientes: ResultadoComponente[] = []

    for (const campo of componente.estructura) {
      const esCampoConObjetosDependientes =
        campo.tipo === TipoCampo.SELECCION &&
        !campo.seleccionConfig?.multiple &&
        campo.condicion &&
        campo.condicion?.length > 0

      if (esCampoConObjetosDependientes) {
        const valorCampo =
          valoresItem[campo.nombre]?.split(SELECT_SEPARATOR)?.[0]

        const condicionEncontrada = campo.condicion?.find(
          (condicion) => condicion.item === valorCampo
        )

        if (condicionEncontrada) {
          const rutaObjetoDependiente = `${condicionEncontrada.objeto.nombre}_${campo.nombre}_${condicionEncontrada.item}`

          const componente = condicionEncontrada.objeto
          const valoresComponente =
            valoresItem[rutaObjetoDependiente]?.valores?.[0] ?? {}

          const estructuraObjetos = await this.obtenerEstructuraObjetos(
            componente,
            valoresComponente,
            metadata,
            transaccion
          )

          estructuraObjetosDependientes.push(...estructuraObjetos)
        }
      }
    }

    return estructuraObjetosDependientes
  }

  async generarCuerpoCertificado(
    cuerpo: CuerpoDto,
    detalle: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ) {
    return await this.generarComponentes(
      cuerpo.componentes,
      detalle,
      metadata,
      transaccion
    )
  }

  async generarComponentes(
    componentes: any[],
    detalle: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ) {
    const resultado: ResultadoComponente[] = []

    for (const componente of componentes) {
      const tipoComponente = componente?.tipo as TipoComponente
      const valoresComponente = detalle[componente.nombre]?.valores || []

      if (
        tipoComponente === TipoComponente.OBJETO ||
        tipoComponente === TipoComponente.TEXTO_ENRIQUECIDO
      ) {
        const estructuraObjetos = await this.obtenerEstructuraObjetos(
          componente,
          valoresComponente?.[0] || {},
          metadata,
          transaccion
        )
        resultado.push(...estructuraObjetos)
      }

      if (tipoComponente === TipoComponente.TABLA) {
        const tablaEstructura = await this.obtenerEstructuraTabla(
          componente,
          valoresComponente,
          metadata
        )
        resultado.push(tablaEstructura)
      }

      if (
        tipoComponente === TipoComponente.SECCION &&
        componente.componentes.length > 0
      ) {
        // Encabezado de sección
        const seccionEstructura = {
          nombre: componente.nombre,
          titulo: componente.titulo,
          tipo: componente.tipo,
          mostrarEncabezado: true,
        }
        const componentes: ResultadoComponente[] = []

        // Cuerpo de sección
        if (componente.multiple) {
          for (const subComponente of componente.componentes) {
            const valoresComponente =
              detalle[subComponente.nombre]?.valores || []

            for (let index = 0; index < valoresComponente.length; index++) {
              const estructuraObjetos = await this.obtenerEstructuraObjetos(
                subComponente,
                valoresComponente[index],
                metadata,
                transaccion
              )
              componentes.push(...estructuraObjetos)
            }
          }
        } else {
          const objetosEstructura = await this.generarComponentes(
            componente.componentes,
            detalle,
            metadata,
            transaccion
          )
          componentes.push(...objetosEstructura)
        }

        resultado.push({
          ...seccionEstructura,
          componentes: componentes,
        })
      }
    }

    return resultado
  }

  async generarPieCabeceraCertificado(
    encPie: EncabezadoDto | PieDePaginaDto,
    certificadoDetalle: any,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ) {
    const { idEntidad, vistaPrevia, qrImage } = metadata
    const estructura: any = []
    const detalle = certificadoDetalle[encPie.nombre]

    for (const element of encPie.estructura || []) {
      const valor = detalle ? detalle.valores?.[0]?.[element.nombre] : undefined
      switch (element.tipo) {
        case 'imagen': {
          if (!element.valorDefecto) break
          const imagen = await this.archivoService.obtener(
            element.valorDefecto || '',
            idEntidad,
            transaccion
          )
          estructura.push({
            nombre: element.id,
            titulo: element.titulo,
            tipo: element.tipo,
            valor: `data:${imagen.typefile};base64,${imagen.base64}`,
            alto: element.imagenConfig?.alto,
            ancho: element.imagenConfig?.ancho,
            alineacion: element.imagenConfig?.alineacion,
            columnas: element.columnas,
            filas: element?.filas,
          })
          break
        }
        case 'enlace':
        case 'informacion':
        case 'titulo': {
          estructura.push({
            nombre: element.nombre,
            titulo: element.titulo,
            tipo: element.tipo,
            valor: element.valorDefecto,
            columnas: element.columnas,
            filas: element?.filas,
          })
          break
        }
        case 'qr': {
          const image = qrBase64
          estructura.push({
            nombre: element.nombre,
            titulo: element.titulo,
            tipo: element.tipo,
            valor: `${vistaPrevia ? image : qrImage}`,
            alto: element.qrConfig?.dimension || 100,
            ancho: element.qrConfig?.dimension || 100,
            alineacion: element.qrConfig?.alineacion,
            columnas: element.columnas,
            filas: element?.filas,
          })
          break
        }
        case 'logo': {
          if (!element.valorDefecto) break
          const imagen = await this.archivoService.obtener(
            element.valorDefecto,
            idEntidad,
            transaccion
          )
          estructura.push({
            nombre: element.nombre,
            titulo: element.titulo,
            tipo: TipoCampo.IMAGEN,
            valor: `data:${imagen.typefile};base64,${imagen.base64}`,
            alto: element.logoConfig?.alto || 100,
            ancho: element.logoConfig?.ancho || 100,
            alineacion: element.logoConfig?.alineacion,
            columnas: element.columnas,
            filas: element?.filas,
          })
          break
        }
        default:
          estructura.push({
            nombre: element.nombre,
            titulo: element.titulo,
            ejemplo: element.ejemplo,
            tipo: element.tipo,
            columnas: element.columnas,
            filas: element?.filas,
            valor: vistaPrevia
              ? `<strong>{{${element.nombre}}}</strong>`
              : valor,
          })
          break
      }
    }

    const encabezadoPie = [
      {
        nombre: encPie?.nombre,
        titulo: encPie?.titulo,
        tipo: encPie?.tipo,
        estructura: estructura,
      },
    ]

    return encabezadoPie
  }

  obtenerAltoEncabezadoPiePagina(certificado: FormularioEstructuraDto) {
    const result: any = {
      encabezado: 2,
      piePagina: 2,
    }
    if (certificado.encabezado)
      result.encabezado = certificado.encabezado.altoEncabezado || 7
    if (certificado.piePagina)
      result.piePagina = certificado.piePagina.altoEncabezado || 2
    return result
  }
}
