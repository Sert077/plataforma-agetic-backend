import { Test, TestingModule } from '@nestjs/testing'
import { of, throwError } from 'rxjs'
import { SegipService } from './segip.service'
import { plainToClass } from 'class-transformer'
import { HttpModule, HttpService } from '@nestjs/axios'
import {
  AxiosResponse,
  InternalAxiosRequestConfig,
  RawAxiosResponseHeaders,
} from 'axios'
import { PersonaDto } from '@/core/usuario/dto/persona.dto'
import { IOPService } from '../iop.service'
import { ExternalServiceException } from '@/common/exceptions'
import { TextService } from '@/common/lib/text.service'
import { NotFoundException } from '@nestjs/common'

const dataDefaultAxios = {
  headers: {} as RawAxiosResponseHeaders,
  status: 200,
  statusText: '',
  config: {} as InternalAxiosRequestConfig,
}

const makeSuccessResponse = (datosRespuesta: string): AxiosResponse => {
  return {
    data: {
      ConsultaDatoPersonaContrastacionResult: {
        EsValido: 'true',
        Mensaje: 'La consulta se realizó satisfactoriamente',
        TipoMensaje: 'Correcto',
        CodigoRespuesta: '2',
        CodigoUnico: 'NbhtwiGj-6489096',
        DescripcionRespuesta: 'Se encontró un registro',
        ContrastacionEnFormatoJson: datosRespuesta,
      },
    },
    ...dataDefaultAxios,
  }
}

const makeFailedResponse = (): AxiosResponse<any, any> => {
  return {
    data: {
      ConsultaDatoPersonaContrastacionResult: {
        EsValido: 'true',
        Mensaje: 'La consulta se realizó satisfactoriamente',
        TipoMensaje: 'Correcto',
        CodigoRespuesta: '4',
        CodigoUnico: 'NbhtwiGj-6489096',
        DescripcionRespuesta: 'Registro con observacion: HOMONIMIA',
      },
    },
    ...dataDefaultAxios,
  }
}

const datosPersona: any = {
  nroDocumento: '123112',
  fechaNacimiento: '1999-11-11',
  nombres: 'JUAN',
  primerApellido: 'PEREZ',
  segundoApellido: 'LOPEZ',
  tipoDocumento: 'CI',
}

const mockIOPService = {
  crear: jest.fn(),
}

describe('SegipService', () => {
  let service: SegipService
  let httpService: HttpService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SegipService,
        { provide: IOPService, useValue: { crear: jest.fn(() => {}) } },
        {
          provide: IOPService,
          useValue: mockIOPService,
        },
      ],
      imports: [HttpModule],
    }).compile()

    service = module.get<SegipService>(SegipService)
    httpService = module.get<HttpService>(HttpService)
  })
  it('[contrastar] Debería retornar finalizado = true, si se logró contrastar todos los datos', async () => {
    const resContrastacion = JSON.stringify({
      ComplementoVisible: 1,
      NumeroDocumento: 1,
      Complemento: 2,
      Nombres: 1,
      PrimerApellido: 1,
      SegundoApellido: 1,
      FechaNacimiento: 1,
    })
    const response = makeSuccessResponse(resContrastacion)

    jest.spyOn(httpService, 'get').mockImplementation(() => of<any>(response))

    const persona = plainToClass(PersonaDto, datosPersona)
    const respuesta = await service.contrastar(persona)
    expect(respuesta).toBeDefined()
    expect(respuesta).toHaveProperty('finalizado')
    expect(respuesta?.finalizado).toEqual(true)
  })

  it('[contrastar] Debería retornar finalizado = true, si se logró contrastar todos los datos (caso persona con complemento)', async () => {
    const resContrastacion =
      '{"ComplementoVisible":1,"NumeroDocumento":1,"Complemento":1,"Nombres":1,"PrimerApellido":1,"SegundoApellido":1,"FechaNacimiento":1}'
    const response = makeSuccessResponse(resContrastacion)
    jest.spyOn(httpService, 'get').mockImplementation(() => of<any>(response))

    datosPersona.nroDocumento = '123456-1A'
    const persona = plainToClass(PersonaDto, datosPersona)
    const respuesta = await service.contrastar(persona)
    expect(respuesta).toBeDefined()
    expect(respuesta).toHaveProperty('finalizado')
    expect(respuesta?.finalizado).toEqual(true)
  })

  it('[contrastar] Debería retornar finalizado = false, si no algún dato no es correcto', async () => {
    const resContrastacion = JSON.stringify({
      ComplementoVisible: 0,
      NumeroDocumento: 0,
      Complemento: 0,
      Nombres: 0,
      PrimerApellido: 0,
      SegundoApellido: 0,
      FechaNacimiento: 0,
    })

    const response = makeSuccessResponse(resContrastacion)
    jest.spyOn(httpService, 'get').mockImplementation(() => of<any>(response))

    const persona = plainToClass(PersonaDto, datosPersona)
    const respuesta = await service.contrastar(persona)

    expect(respuesta).toBeDefined()
    expect(respuesta).toHaveProperty('finalizado')
    expect(respuesta?.finalizado).toEqual(false)
  })

  it('[contrastar] Debería retornar finalizado = false, si segip retorna algun codigo distinto de 2 = ENCONTRADO ', async () => {
    const response = makeFailedResponse()
    jest.spyOn(httpService, 'get').mockImplementation(() => of<any>(response))

    const persona = plainToClass(PersonaDto, datosPersona)
    const respuesta = await service.contrastar(persona)

    expect(respuesta).toBeDefined()
    expect(respuesta).toHaveProperty('finalizado')
    expect(respuesta?.finalizado).toEqual(false)
  })

  it('[contrastar] Debería lanzar una excepción si no existe conexión con el servicio', async () => {
    const response = makeFailedResponse()

    jest.spyOn(httpService, 'get').mockImplementation(() =>
      of<any>({
        ...response,
        data: {
          ConsultaDatoPersonaContrastacionResult: null,
        },
      })
    )

    const persona = plainToClass(PersonaDto, datosPersona)
    // const respuesta = await service.contrastar(persona)

    await expect(service.contrastar(persona)).rejects.toThrow(
      'Error en conexión con servicio'
    )
  })

  it('[contrastar] Debería lanzar una excepción si ocurrió un error en el servicio', async () => {
    jest
      .spyOn(httpService, 'get')
      .mockImplementation(() =>
        of<any>(() => throwError(() => new Error('Error en servicio externo')))
      )

    const persona = plainToClass(PersonaDto, datosPersona)

    await expect(service.contrastar(persona)).rejects.toThrow(
      ExternalServiceException
    )
  })

  describe('contrastarUsuario', () => {
    it('Debería lanzar una excepción si hay un error al recuperar los datos', async () => {
      const response = makeFailedResponse()

      jest.spyOn(httpService, 'get').mockImplementation(() =>
        of<any>({
          ...response,
          data: {
            ConsultaDatoPersonaContrastacionResult: null,
          },
        })
      )

      const persona = plainToClass(PersonaDto, datosPersona)

      await expect(
        service.contrastarUsuario(persona, TextService.generateUuid())
      ).rejects.toThrow('Error al recuperar datos')
    })

    it('Debería lanzar una excepción si ocurrió un error en el servicio', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() =>
          of<any>(() =>
            throwError(() => new Error('Error en servicio externo'))
          )
        )

      const persona = plainToClass(PersonaDto, datosPersona)

      await expect(
        service.contrastarUsuario(persona, TextService.generateUuid())
      ).rejects.toThrow(NotFoundException)
    })

    it('Debería retornar contrastación e iop, si se logró contrastar todos los datos', async () => {
      const resContrastacion =
        '{"ComplementoVisible":1,"NumeroDocumento":1,"Complemento":1,"Nombres":1,"PrimerApellido":1,"SegundoApellido":1,"FechaNacimiento":1}'
      const response = makeSuccessResponse(resContrastacion)

      jest.spyOn(httpService, 'get').mockImplementation(() => of<any>(response))

      mockIOPService.crear.mockResolvedValue({
        id: TextService.generateUuid(),
      })

      datosPersona.nroDocumento = '123456-1A'
      datosPersona.tipoDocumento = 'CI'
      datosPersona.primerApellido = undefined
      const persona = plainToClass(PersonaDto, datosPersona)
      const respuesta = await service.contrastarUsuario(
        persona,
        TextService.generateUuid()
      )

      expect(respuesta).toBeDefined()
      expect(respuesta).toHaveProperty('finalizado')
      expect(respuesta?.finalizado).toEqual(true)
      expect(respuesta).toHaveProperty('iop')
      expect(respuesta?.iop).toBeDefined()
    })

    it('Debería retornar contrastación e iop, si se logró contrastar todos los datos, persona extranjera', async () => {
      const resContrastacion =
        '{"ComplementoVisible":1,"NumeroDocumento":1,"Complemento":1,"Nombres":1,"PrimerApellido":1,"SegundoApellido":1,"FechaNacimiento":1}'
      const response = makeSuccessResponse(resContrastacion)

      jest.spyOn(httpService, 'get').mockImplementation(() => of<any>(response))

      mockIOPService.crear.mockResolvedValue({
        id: TextService.generateUuid(),
      })

      datosPersona.nroDocumento = '123456-1A'
      datosPersona.tipoDocumento = 'CIE'
      datosPersona.segundoApellido = undefined
      const persona = plainToClass(PersonaDto, datosPersona)
      const respuesta = await service.contrastarUsuario(
        persona,
        TextService.generateUuid()
      )

      expect(respuesta).toBeDefined()
      expect(respuesta).toHaveProperty('finalizado')
      expect(respuesta?.finalizado).toEqual(true)
      expect(respuesta).toHaveProperty('iop')
      expect(respuesta?.iop).toBeDefined()
    })
  })

  describe('obtenerParametros', () => {
    it('Debería retornar los parametros de la persona', () => {
      const persona = plainToClass(PersonaDto, datosPersona)
      const parametros = service.obtenerParametros(persona)

      expect(parametros).toBeDefined()
      expect(parametros).toHaveProperty('tipo_persona')
      expect(parametros).toHaveProperty('lista_campo')
    })
  })

  describe('validarRespuesta', () => {
    it('Debería lanzar una excepción si la respuesta no es exitosa por observación', () => {
      const response = {
        EsValido: 'true',
        Mensaje: 'La consulta se realizó satisfactoriamente',
        TipoMensaje: 'Correcto',
        CodigoRespuesta: '4',
        CodigoUnico: 'NbhtwiGj-6489096',
        DescripcionRespuesta: 'Registro con observacion: HOMONIMIA',
      }

      expect(() => service.validarRespuesta(response)).toThrow(
        `Se encontró un registro con observación de la persona en el Sistema del SEGIP`
      )
    })

    it('Debería lanzar una excepción si la respuesta no es exitosa por multiplicidad', () => {
      const response = {
        EsValido: 'true',
        Mensaje: 'La consulta se realizó satisfactoriamente',
        TipoMensaje: 'Correcto',
        CodigoRespuesta: '3',
        CodigoUnico: 'NbhtwiGj-6489096',
        DescripcionRespuesta: 'Se encontraron múltiples registros.',
      }

      expect(() => service.validarRespuesta(response)).toThrow(
        `Se encontraron más de un registro de la persona en el Sistema del SEGIP`
      )
    })

    it('Debería lanzar una excepción si la respuesta no es exitosa por no ser procesado', () => {
      const response = {
        EsValido: 'false',
        Mensaje: '',
        TipoMensaje: 'No Procesado',
        CodigoRespuesta: '0',
        CodigoUnico: 'NbhtwiGj-6489096',
        DescripcionRespuesta: 'El registro no fue procesado',
      }

      expect(() => service.validarRespuesta(response)).toThrow(
        `No se realizó la búsqueda en el sistema del SEGIP. Revisa e intenta nuevamente`
      )
    })

    it('Debería lanzar una excepción si la persona no fue encontrada', () => {
      const response = {
        EsValido: 'true',
        Mensaje: 'La consulta se realizó satisfactoriamente',
        TipoMensaje: 'Correcto',
        CodigoRespuesta: '1',
        CodigoUnico: 'NbhtwiGj-6489096',
        DescripcionRespuesta: 'El registro no fue encontrado',
      }

      expect(() => service.validarRespuesta(response)).toThrow(
        `Los datos de la persona no se encuentra registrada en el Sistema del SEGIP. Revisa e intenta nuevamente`
      )
    })

    it('Debería lanzar una excepción si ocurrió un problema al validar la respuesta', () => {
      expect(() => service.validarRespuesta({})).toThrow(
        `Ocurrió un problema al contrastar los datos de la persona`
      )
    })
  })
})
