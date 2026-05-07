import { Test, TestingModule } from '@nestjs/testing'
import { FirmadorService } from './firmador.service'
import { HttpService } from '@nestjs/axios'
import { ExternalServiceException } from '../../../common/exceptions'
import { of, throwError } from 'rxjs'

describe('FirmadorService', () => {
  let service: FirmadorService
  let httpService: jest.Mocked<HttpService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FirmadorService,
        {
          provide: HttpService,
          useValue: {
            axiosRef: {
              post: jest.fn(),
            },
            request: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<FirmadorService>(FirmadorService)
    httpService = module.get(HttpService)
  })

  describe('firmarPdf', () => {
    it('debe firmar un PDF y devolver los datos', async () => {
      const mockResponse = { data: { datos: 'firmado' } }
      ;(httpService.axiosRef.post as jest.Mock).mockResolvedValueOnce(
        mockResponse as any
      )

      const result = await service.firmarPdf({
        archivoBase64: 'pdf',
        certificadoBase64: 'cert',
        certificadoPassword: '1234',
      })

      expect(result).toBe('firmado')
      expect(httpService.axiosRef.post).toHaveBeenCalledWith(
        `${process.env.FIRMADOR_URL}/firmar`,
        {
          archivoBase64: 'pdf',
          certificadoBase64: 'cert',
          certificadoPassword: '1234',
        }
      )
    })

    it('debe lanzar ExternalServiceException en caso de error', async () => {
      ;(httpService.axiosRef.post as jest.Mock).mockRejectedValueOnce(
        new Error('fail')
      )

      await expect(
        service.firmarPdf({
          archivoBase64: 'pdf',
          certificadoBase64: 'cert',
          certificadoPassword: '1234',
        })
      ).rejects.toBeInstanceOf(ExternalServiceException)
    })
  })

  describe('verificarPasswordCertificado', () => {
    it('debe devolver true si la contraseña es correcta', async () => {
      const mockResponse = { data: { datos: { verificado: true } } }

      ;(httpService.axiosRef.post as jest.Mock).mockResolvedValueOnce(
        mockResponse as any
      )

      const result = await service.verificarPasswordCertificado({
        certificadoBase64: 'cert',
        certificadoPassword: '1234',
      })

      expect(result).toBe(true)
    })

    it('debe lanzar ExternalServiceException si falla', async () => {
      ;(httpService.axiosRef.post as jest.Mock).mockRejectedValueOnce(
        new Error('fail')
      )

      await expect(
        service.verificarPasswordCertificado({
          certificadoBase64: 'cert',
          certificadoPassword: '1234',
        })
      ).rejects.toBeInstanceOf(ExternalServiceException)
    })
  })

  describe('recuperarFirmas', () => {
    it('debe devolver las firmas verificadas', async () => {
      const mockResponse = { data: { datos: { verificado: ['firma1'] } } }
      ;(httpService.axiosRef.post as jest.Mock).mockResolvedValueOnce(
        mockResponse as any
      )

      const result = await service.recuperarFirmas({
        archivoBase64: 'pdf',
      })

      expect(result).toEqual(['firma1'])
    })

    it('debe lanzar ExternalServiceException si falla', async () => {
      ;(httpService.axiosRef.post as jest.Mock).mockRejectedValueOnce(
        new Error('fail')
      )

      await expect(
        service.recuperarFirmas({ archivoBase64: 'pdf' })
      ).rejects.toBeInstanceOf(ExternalServiceException)
    })
  })

  describe('validarFirmaPdf', () => {
    it('debe devolver la lista de firmas con CI procesado', async () => {
      const mockResponse = {
        data: [
          {
            certificado: { ci: '12345-' },
          },
        ],
      }

      ;(httpService.request as jest.Mock).mockReturnValueOnce(of(mockResponse))

      const result = await service.validarFirmaPdf({} as any)

      expect(result[0].certificado.ci).toBe('12345') // se quitó el "-"
    })

    it('debe devolver la lista de firmas sin modificar si el CI no termina en "-"', async () => {
      const mockResponse = {
        data: [
          {
            certificado: { ci: '67890' },
          },
        ],
      }

      ;(httpService.request as jest.Mock).mockReturnValueOnce(of(mockResponse))

      const result = await service.validarFirmaPdf({} as any)

      expect(result[0].certificado.ci).toBe('67890')
    })
    it('debe lanzar ExternalServiceException si falla', async () => {
      httpService.request.mockReturnValueOnce(
        throwError(() => new Error('fail'))
      )

      await expect(service.validarFirmaPdf({} as any)).rejects.toBeInstanceOf(
        ExternalServiceException
      )
    })
  })
})
