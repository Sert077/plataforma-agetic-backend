import { BaseService } from '../../../common/base'
import { Injectable } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { ExternalServiceException } from '../../../common/exceptions'
import { FirmadorInterface } from './interfaces/firmador.interface'
import {
  FirmadorDto,
  ObtenerFirmasDto,
  VerificarPasswordDto,
} from './dto/firmador.dto'
import { ResultValidadorDto, ValidadorDto } from './dto/validador.dto'
import { firstValueFrom, map } from 'rxjs'

@Injectable()
export class FirmadorService extends BaseService implements FirmadorInterface {
  constructor(private readonly httpService: HttpService) {
    super()
  }

  // Petición para firmar pdf's
  async firmarPdf(data: FirmadorDto) {
    try {
      const respuesta = await this.httpService.axiosRef.post(
        `${process.env.FIRMADOR_URL}/firmar`,
        {
          archivoBase64: data.archivoBase64,
          certificadoBase64: data.certificadoBase64,
          certificadoPassword: data.certificadoPassword,
        }
      )
      return respuesta.data.datos
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        'Ocurrió un error al firmar el documento PDF',
        error
      )
    }
  }

  // Petición para verificar la contraseña del certificado p12
  async verificarPasswordCertificado(data: VerificarPasswordDto) {
    try {
      const respuesta = await this.httpService.axiosRef.post(
        `${process.env.FIRMADOR_URL}/verificar`,
        {
          certificadoBase64: data.certificadoBase64,
          certificadoPassword: data.certificadoPassword,
        }
      )
      return respuesta.data.datos.verificado
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        'Ocurrió un error al verificar el certificado',
        error
      )
    }
  }

  // Petición para recuperar las firmas del documento pdf
  async recuperarFirmas(data: ObtenerFirmasDto) {
    try {
      const respuesta = await this.httpService.axiosRef.post(
        `${process.env.FIRMADOR_URL}/obtener-firmas`,
        {
          archivoBase64: data.archivoBase64,
        }
      )
      return respuesta.data.datos.verificado
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        'Ocurrió un error al obtener las firmas del documento',
        error
      )
    }
  }

  async validarFirmaPdf(data: ValidadorDto): Promise<ResultValidadorDto[]> {
    try {
      const datosEnviar = {
        url: '/validar',
        method: 'POST',
        data: data,
      }

      const respuesta: ResultValidadorDto[] = await firstValueFrom(
        this.httpService
          .request(datosEnviar)
          .pipe(map((response) => response.data))
      )
      // Procesamos la respuesta
      const result = respuesta.map((item) => {
        if (item.certificado.ci.slice(-1) === '-') {
          return {
            ...item,
            certificado: {
              ...item.certificado,
              ci: item.certificado.ci.slice(0, -1),
            },
          }
        }
        return item
      })
      return result
    } catch (error) {
      throw new ExternalServiceException(
        'Ocurrió un error al validar la firma del documento:',
        error
      )
    }
  }
}
