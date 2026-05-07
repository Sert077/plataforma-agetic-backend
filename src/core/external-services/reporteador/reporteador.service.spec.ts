import { HttpService } from '@nestjs/axios'
import { ReporteadorServicePDF } from './reporteador.service'
import { Test, TestingModule } from '@nestjs/testing'
import { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ConfigService } from '@nestjs/config'

import {
  MarcaAguaDto,
  ReporteadorEjsDto,
  ReporteadorHtmlDto,
  ReporteadorOpcionesDto,
} from './dto/reporteador.dto'
import { PlantillaPdf } from '@/common/constants'
import { LoggerService } from '@/core/logger'
import { ExternalServiceException } from '@/common/exceptions'

const resGenerarPdf: AxiosResponse = {
  config: {} as InternalAxiosRequestConfig,
  headers: {},
  status: 200,
  statusText: '',
  data: {
    finalizado: true,
    mensaje: 'El documento fúe generado exitosamente',
    base64: 'JVBERi0xLjQKMSAwIG9iago8PAovVGl0bGU...',
  },
}

const mockHttpService = {
  axiosRef: {
    post: jest.fn(),
  },
}

const mockConfigService = {
  get: jest.fn(),
}

describe('ReporteadorService', () => {
  let service: ReporteadorServicePDF
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReporteadorServicePDF,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: LoggerService,
          useValue: {
            error: jest.fn(),
            log: jest.fn(),
            warn: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile()

    service = module.get<ReporteadorServicePDF>(ReporteadorServicePDF)
  })

  it('[generarPdfHtml] Debería generar un PDF en base64 desde codigo Html', async () => {
    const mockData: ReporteadorHtmlDto = {
      html: '<p>Lorem ipsum dolor sit amet...</p>',
      opciones: {} as ReporteadorOpcionesDto,
    }
    mockHttpService.axiosRef.post.mockResolvedValue(resGenerarPdf)
    const response = await service.generarPdfHtml(mockData)
    expect(response).toHaveProperty('finalizado')
    expect(response).toHaveProperty('mensaje')
    expect(response).toHaveProperty('base64')
    expect(response.finalizado).toBe(true)
    expect(mockHttpService.axiosRef.post).toHaveBeenCalledWith(
      `${process.env.URL_REPORTEADOR}/base64`,
      mockData
    )
  })

  it('[generarPdfHtml] Debería retornar una excepción si el servicio externo falla', async () => {
    const mockData: ReporteadorHtmlDto = {
      html: '<p>Lorem ipsum dolor sit amet...</p>',
      opciones: {} as ReporteadorOpcionesDto,
    }
    const error = new Error('Error interno del servicio')
    mockHttpService.axiosRef.post.mockRejectedValue(error)
    await expect(service.generarPdfHtml(mockData)).rejects.toThrow(
      ExternalServiceException
    )
    expect(mockHttpService.axiosRef.post).toHaveBeenCalledWith(
      `${process.env.URL_REPORTEADOR}/base64`,
      mockData
    )
  })

  it('[generarPdfEjs] Debería generar un PDF en base64 desde una plantilla', async () => {
    const mockData: ReporteadorEjsDto = {
      plantilla: PlantillaPdf.CERTIFICADO,
      datos: {},
      opciones: {} as ReporteadorOpcionesDto,
      footer: {},
      header: {},
      wkWaterMark: {} as MarcaAguaDto,
    }
    mockHttpService.axiosRef.post.mockResolvedValue(resGenerarPdf)
    mockConfigService.get.mockResolvedValue('production')
    const response = await service.generarPdfEjs(mockData)
    expect(response).toHaveProperty('finalizado')
    expect(response).toHaveProperty('mensaje')
    expect(response).toHaveProperty('base64')
    expect(response.finalizado).toBe(true)
    expect(mockHttpService.axiosRef.post).toHaveBeenCalledWith(
      `${process.env.URL_REPORTEADOR}/plantilla`,
      expect.objectContaining({
        plantilla: `plataforma-tramites/${PlantillaPdf.CERTIFICADO}`,
        datos: expect.any(Object),
        opciones: expect.any(Object),
        footer: expect.any(Object),
        header: expect.any(Object),
        wkWaterMark: expect.objectContaining({
          text: 'BORRADOR',
          size: 80,
          opacity: 0.5,
        }),
        wkImageWaterMark: undefined,
      })
    )
  })

  it('[generarPdfEjs] Debería retornar una excepción si el servicio externo falla', async () => {
    const mockData: ReporteadorEjsDto = {
      plantilla: PlantillaPdf.CERTIFICADO,
      datos: {},
      opciones: {} as ReporteadorOpcionesDto,
      footer: {},
      header: {},
      wkWaterMark: {} as MarcaAguaDto,
    }
    const error = new Error('Error interno del servicio')
    mockHttpService.axiosRef.post.mockRejectedValue(error)
    await expect(service.generarPdfEjs(mockData)).rejects.toThrow(
      ExternalServiceException
    )
    expect(mockHttpService.axiosRef.post).toHaveBeenCalled()
  })

  it("[generarPdfEjsMultiple] Debería generar multiples PDF's en base64 desde varias plantillas", async () => {
    const mockData: ReporteadorEjsDto[] = [
      {
        plantilla: PlantillaPdf.FORMULARIO,
        datos: {},
        opciones: {} as ReporteadorOpcionesDto,
        footer: {},
        header: {},
        wkWaterMark: {} as MarcaAguaDto,
      },
    ]
    mockHttpService.axiosRef.post.mockResolvedValue(resGenerarPdf)
    const response = await service.generarPdfEjsMultiple(mockData)
    expect(response).toHaveProperty('finalizado')
    expect(response).toHaveProperty('mensaje')
    expect(response.finalizado).toBe(true)
    expect(mockHttpService.axiosRef.post).toHaveBeenCalledWith(
      `${process.env.URL_REPORTEADOR}/multiplantilla`,
      { plantillas: mockData }
    )
  })

  it('[generarPdfEjsMultiple] Debería retornar una excepción si el servicio externo falla', async () => {
    const mockData: ReporteadorEjsDto[] = [
      {
        plantilla: PlantillaPdf.FORMULARIO,
        datos: {},
        opciones: {} as ReporteadorOpcionesDto,
        footer: {},
        header: {},
        wkWaterMark: {} as MarcaAguaDto,
      },
    ]
    const error = new Error('Error interno del servicio')
    mockHttpService.axiosRef.post.mockRejectedValue(error)
    await expect(service.generarPdfEjsMultiple(mockData)).rejects.toThrow(
      ExternalServiceException
    )
    expect(mockHttpService.axiosRef.post).toHaveBeenCalled()
  })
})
