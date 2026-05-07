import { HttpModule, HttpService } from '@nestjs/axios'
import { Test, TestingModule } from '@nestjs/testing'
import { MensajeriaService } from './mensajeria.service'
import { of, throwError } from 'rxjs'
import {
  AxiosResponse,
  InternalAxiosRequestConfig,
  RawAxiosResponseHeaders,
} from 'axios'
import { ExternalServiceException } from '@/common/exceptions'

const dataDefaultAxios = {
  headers: {} as RawAxiosResponseHeaders,
  status: 200,
  statusText: '',
  config: {} as InternalAxiosRequestConfig,
}

const mockRespuesta: AxiosResponse = {
  data: {
    finalizado: true,
    datos: {
      id: '6008588c123718082c2061b8',
    },
  },
  ...dataDefaultAxios,
}

const mockRespuestaReporte: AxiosResponse = {
  data: {
    finalizado: true,
    datos: {
      id_notificacion: '6008588c123718082c2061b8',
    },
  },
  ...dataDefaultAxios,
}

describe('MensajeriaService', () => {
  let service: MensajeriaService
  let httpService: HttpService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MensajeriaService],
      imports: [HttpModule],
    }).compile()

    service = module.get<MensajeriaService>(MensajeriaService)
    httpService = module.get<HttpService>(HttpService)
    httpService.axiosRef.defaults.baseURL = 'http://localhost:3000/api'
  })

  describe('sendSms', () => {
    it('Debería enviar un sms.', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockRespuesta))

      const response = await service.sendSms('77777777', 'sms fake')
      expect(response).toHaveProperty('finalizado')
      expect(response.finalizado).toBe(true)
    })

    it('Debería lanzar una excepción si ocurre un error.', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() =>
          throwError(() => new Error('Ocurrió un error al enviar el sms'))
        )

      await expect(service.sendSms('78454745', 'sms error')).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('sendEmail', () => {
    it('Debería enviar un correo.', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockRespuesta))

      const response = await service.sendEmail(
        'fake@fake.bo',
        'asunto',
        'contenido'
      )
      expect(response).toHaveProperty('finalizado')
      expect(response.finalizado).toBe(true)
    })

    it('Debería lanzar una excepción si ocurre un error.', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() =>
          throwError(() => new Error('Ocurrió un error al enviar el correo'))
        )

      await expect(
        service.sendEmail('fake@fake.bo', 'asunto', 'contenido')
      ).rejects.toThrow(ExternalServiceException)
    })
  })

  describe('getReportSms', () => {
    it('Debería obtener el reporte de un sms.', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() => of<any>(mockRespuestaReporte))

      const response = await service.getReportSms('111111111111')
      expect(response).toHaveProperty('finalizado')
      expect(response.finalizado).toBe(true)
    })

    it('Debería lanzar una excepción si ocurre un error.', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() =>
          throwError(() => new Error('Ocurrió un error al obtener reporte'))
        )

      await expect(service.getReportSms('111111111111')).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('getReportEmail', () => {
    it('Debería obtener el reporte de un correo.', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() => of<any>(mockRespuestaReporte))

      const response = await service.getReportEmail('22222222222')
      expect(response).toHaveProperty('finalizado')
      expect(response.finalizado).toBe(true)
    })

    it('Debería lanzar una excepción si ocurre un error.', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() =>
          throwError(() => new Error('Ocurrió un error al obtener reporte'))
        )

      await expect(service.getReportEmail('22222222222')).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('sendEmailPTC1', () => {
    it('Debería enviar un correo de PTC.', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockRespuesta))

      const response = await service.sendEmailPTC1({
        para: ['fake@fake.bo'],
        asunto: 'asunto',
        contenido: 'contenido',
      })
      expect(response).toHaveProperty('finalizado')
      expect(response.finalizado).toBe(true)
    })
  })

  describe('getUrlMensajeria', () => {
    it('debería devolver la URL completa de mensajería', () => {
      const url = service.getUrlMensajeria()
      expect(url).toBe('http://localhost:3000/api/correo')
    })
  })
})
