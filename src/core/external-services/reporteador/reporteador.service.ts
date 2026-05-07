import { BaseService } from '../../../common/base'
import { ReporteadorService } from './interfaces/ReporteadorService.interface'
import { Injectable, NotFoundException } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import {
  MarcaAguaDto,
  ReporteadorEjsDto,
  ReporteadorHtmlDto,
} from './dto/reporteador.dto'
import { ExternalServiceException } from '../../../common/exceptions'
import { Constants } from './constants'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class ReporteadorServicePDF
  extends BaseService
  implements ReporteadorService
{
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService
  ) {
    super()
  }

  // Conversión de html a pdf
  async generarPdfHtml(data: ReporteadorHtmlDto) {
    try {
      const respuesta = await this.httpService.axiosRef.post(
        `${process.env.URL_REPORTEADOR}/base64`,
        {
          html: data.html,
          opciones: data.opciones,
        }
      )
      return respuesta.data
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        'Ocurrió un error al generar PDF:',
        error
      )
    }
  }

  // Uso de plantillas personalizadas (EJS)
  async generarPdfEjs(data: ReporteadorEjsDto, esTest?: boolean) {
    const nodeEnv = this.configService.get<string>('NODE_ENV')

    if (!nodeEnv) {
      throw new NotFoundException(
        'No se pudo detectar el ambiente, no es posible generar el pdf.'
      )
    }

    const wkWaterMark = {
      size: 80,
      opacity: 0.5,
      text: 'BORRADOR',
    } as MarcaAguaDto

    try {
      const respuesta = await this.httpService.axiosRef.post(
        `${process.env.URL_REPORTEADOR}/plantilla`,
        {
          plantilla: `${Constants.rutaPlantillasPdf}/${data.plantilla}`,
          datos: data.datos,
          opciones: data.opciones
            ? data.opciones
            : {
                pageSize: 'Letter',
                orientation: 'portrait',
                B: '2.5cm',
                L: '2.5cm',
                R: '2.5cm',
                T: '2.5cm',
              },
          header: data.header,
          footer: data.footer,
          wkWaterMark:
            nodeEnv === 'production' && !esTest
              ? data.wkWaterMark
              : wkWaterMark,
          wkImageWaterMark: data.wkImageWaterMark,
        }
      )
      return respuesta.data
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        'Ocurrió un error al generar PDF:',
        error
      )
    }
  }

  async generarPdfEjsMultiple(data: ReporteadorEjsDto[]) {
    try {
      const respuesta = await this.httpService.axiosRef.post(
        `${process.env.URL_REPORTEADOR}/multiplantilla`,
        {
          plantillas: data,
        }
      )
      return respuesta.data
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        'Ocurrió un error al generar PDF:',
        error
      )
    }
  }
}
