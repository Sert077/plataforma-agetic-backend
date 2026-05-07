import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException, BadRequestException } from '@nestjs/common'
import { ObjetoService } from './objeto.service'
import { ObjetoRespository } from '../repository'
import { Messages } from '@/common/constants/response-messages'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

describe('ObjetoService', () => {
  let service: ObjetoService
  let objetoRespositoryMock: any

  const mockSesion: SesionEntidadDto = {
    idEntidad: 'ent1',
    usuarioAuditoria: 'user1',
    idRol: 'rol1',
    nombreRol: 'ADMINISTRADOR_ENTIDAD',
  }

  beforeEach(async () => {
    objetoRespositoryMock = {
      listar: jest.fn(),
      buscarPorIdYEntidad: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ObjetoService,
        { provide: ObjetoRespository, useValue: objetoRespositoryMock },
      ],
    }).compile()

    service = module.get<ObjetoService>(ObjetoService)
    jest.clearAllMocks()
  })

  describe('listar', () => {
    it('devuelve todos los objetos si sesion existe', async () => {
      const objetos = [{ id: '1', json: {} }]
      objetoRespositoryMock.listar.mockResolvedValue([objetos, 1])

      const result = await service.listar({ sesion: true } as any, 'ent1')

      expect(result).toEqual([objetos, 1])
    })

    it('filtra objetos con datosSesion si no hay sesion', async () => {
      const objetos = [{ id: '1', json: { datosSesion: true } }]
      objetoRespositoryMock.listar.mockResolvedValue([objetos, 1])

      const result = await service.listar({} as any, 'ent1')

      expect(result).toEqual([[], 1])
    })
  })

  describe('buscarPorId', () => {
    it('devuelve objeto si existe', async () => {
      const objeto = { id: 'obj1' }
      objetoRespositoryMock.buscarPorIdYEntidad.mockResolvedValue(objeto)

      const result = await service.buscarPorId('obj1', 'ent1')

      expect(result).toEqual(objeto)
    })

    it('lanza NotFoundException si no existe', async () => {
      objetoRespositoryMock.buscarPorIdYEntidad.mockResolvedValue(null)

      await expect(service.buscarPorId('obj1', 'ent1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_OBJECT_FORM)
      )
    })
  })

  describe('crear', () => {
    it('crea objeto con id generado', async () => {
      const objetoDto: any = {
        json: { tipo: 'objeto', estructura: [], acciones: [] },
      }

      objetoRespositoryMock.crear.mockResolvedValue({ id: 'newObj' })

      const result = await service.crear(objetoDto, mockSesion)

      expect(result).toEqual({ id: 'newObj' })
      expect(objetoRespositoryMock.crear).toHaveBeenCalled()
    })

    it('lanza BadRequestException si no se puede generar ids', async () => {
      const objetoDto: any = { json: null }
      await expect(service.crear(objetoDto, mockSesion)).rejects.toThrow(
        BadRequestException
      )
    })

    it('lanza BadRequestException si newJson.length !== 1', async () => {
      const objetoDto: any = {
        json: { tipo: 'otro', estructura: [], acciones: [] },
      }

      // Hack: Forzar mapForm a devolver más de 1 objeto
      jest
        .spyOn(
          // eslint-disable-next-line @typescript-eslint/no-var-requires --- IGNORE ---
          require('@/application/tramite/util/operaciones-formulario'),
          'mapForm'
        )
        .mockReturnValue([{}, {}])

      await expect(service.crear(objetoDto, mockSesion)).rejects.toThrow(
        new BadRequestException('La cantidad de objetos es incorrecta.')
      )
    })
  })

  describe('actualizar', () => {
    it('actualiza objeto si existe', async () => {
      const objeto = { id: 'obj1' }
      objetoRespositoryMock.buscarPorIdYEntidad.mockResolvedValue(objeto)
      objetoRespositoryMock.actualizar.mockResolvedValue(undefined)

      const result = await service.actualizar(
        'obj1',
        { nombre: 'nuevo' },
        mockSesion
      )

      expect(result).toEqual({ id: 'obj1' })
      expect(objetoRespositoryMock.actualizar).toHaveBeenCalled()
    })
  })
})
