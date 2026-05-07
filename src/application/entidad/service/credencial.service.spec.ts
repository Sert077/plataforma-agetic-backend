import { Test, TestingModule } from '@nestjs/testing'
import { EntityManager } from 'typeorm'
import { CredencialService } from './credencial.service'
import { CredencialRepository } from '../repository'
import { VaultService } from '@/core/external-services/vault/vault.service'
import { EntidadArbolService } from './entidad-arbol.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { TipoCredencial } from '../constants'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { Order } from '@/common/constants'
import { FiltroCredencialDto } from '../dtos'
import { ConfigService } from '@nestjs/config'
import { NotFoundException, PreconditionFailedException } from '@nestjs/common'
import { TextService } from '@/common/lib/text.service'
import { UtilService } from '@/common/lib/util.service'
import { AesEncryptService } from '@/common/lib/encrypt.service'

const mockRepo = {
  obtenerPorId: jest.fn(),
  obtenerPorIdParaDescifrar: jest.fn(),
  obtenerCertificadoPorId: jest.fn(),
  obtenerPorIdYEntidad: jest.fn(),
  obtenerPorCodigo: jest.fn(),
  listarConFiltros: jest.fn(),
  listar: jest.fn(),
  crear: jest.fn(),
  actualizar: jest.fn(),
  credencialEnUso: jest.fn(),
}

const mockConfigService = {
  get: jest.fn(),
}

const mockVaultService = {
  desencriptarConLlaveEntidad: jest.fn(),
  encriptarConLlaveEntidad: jest.fn(),
}

const mockEntidadArbolService = {
  obtenerArbolEntidad: jest.fn(),
}

const mockFirmadorService = {
  verificarPasswordCertificado: jest.fn(),
}

const mockMinioFileService = {
  guardarArchivoEncriptado: jest.fn(),
}

describe('CredencialService', () => {
  let service: CredencialService

  const mockEntityManager = {} as unknown as EntityManager

  const sessionEntidad = {
    idRol: 'r1',
    nombreRol: 'ADMINISTRADOR',
    usuarioAuditoria: 'u1',
    idEntidad: 'e1',
  }

  const fileBuffer: BufferedFile = {
    buffer: Buffer.from('mock-file-content'),
    originalname: 'mockfile.txt',
    mimetype: 'text/plain',
    size: 20,
    encoding: 'base64',
  }
  const fileArrayBuffer: BufferedFile[] = []

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CredencialService,
        {
          provide: CredencialRepository,
          useValue: mockRepo,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: VaultService,
          useValue: mockVaultService,
        },
        {
          provide: EntidadArbolService,
          useValue: mockEntidadArbolService,
        },
        {
          provide: FirmadorService,
          useValue: mockFirmadorService,
        },
        {
          provide: FileMinIOService,
          useValue: mockMinioFileService,
        },
      ],
    }).compile()

    service = module.get<CredencialService>(CredencialService)
  })

  describe('obtenerCredencialPorId', () => {
    it('Deberia retornar la credencial por id', async () => {
      const idCredencial = '123'
      const expectedResult = {
        id: '123',
        nombre: 'Credencial Test',
        idEntidad: '123',
        codigo: '123',
        estado: 'PUBLICADO',
        tipo: 'CREDENCIAL',
      }
      mockRepo.obtenerPorId.mockResolvedValue(expectedResult as any)

      const result = await service.obtenerCredencialPorId(
        idCredencial,
        mockEntityManager
      )

      expect(mockRepo.obtenerPorId).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('obtenerCredencialDecifradaPorId', () => {
    it('Deberia retornar la credencial descifrada por id', async () => {
      const mockCredencial = {
        id: 'c1',
        nombre: 'Credencial Test',
        idEntidad: '123',
        codigo: '123',
        estado: 'PUBLICADO',
        tipo: 'CREDENCIAL',
        idCertificado: 'cert-123',
        idRaiz: 'e2',
      }
      const decryptedContent = 'decrypted-content'

      const mockEntidad = {
        id: 'e1',
        nombre: 'Entidad Test',
        idRaiz: 'e2',
        llaveEntidad: '123',
      }
      mockEntidadArbolService.obtenerArbolEntidad.mockResolvedValue(
        mockEntidad as any
      )
      mockRepo.obtenerPorIdParaDescifrar.mockResolvedValue(
        mockCredencial as any
      )
      // Mock certificado with idRaiz property
      mockRepo.obtenerCertificadoPorId.mockResolvedValue({
        ...mockCredencial,
        idRaiz: 'e2',
      } as any)
      mockVaultService.desencriptarConLlaveEntidad.mockResolvedValue(
        decryptedContent
      )

      const result = await service.obtenerCredencialDecifradaPorId(
        'c1',
        mockEntityManager
      )

      expect(mockRepo.obtenerPorIdParaDescifrar).toHaveBeenCalledWith(
        'c1',
        mockEntityManager
      )
      expect(mockVaultService.desencriptarConLlaveEntidad).toHaveBeenCalled()
      expect(result).toEqual({
        ...mockCredencial,
        credencial: decryptedContent,
      })
    })
  })

  describe('obtenerCertificadoPorId', () => {
    it('Deberia retornar el certificado por id', async () => {
      const expectedResult = {
        id: 'c1',
        nombre: 'Certificado Test',
        tipo: 'CERTIFICADO',
        idEntidad: '123',
        codigo: '123',
        estado: 'PUBLICADO',
        contrasena: 'encrypted-password',
      }
      mockRepo.obtenerCertificadoPorId.mockResolvedValue(expectedResult as any)

      const result = await service.obtenerCertificadoPorId(
        'c1',
        mockEntityManager
      )

      expect(mockRepo.obtenerCertificadoPorId).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('obtenerCredencialPorIdYEntidad', () => {
    it('Deberia retornar la credencial por id y entidad', async () => {
      const idEntidad = 'ent-123'
      const expectedResult = {
        id: 'c1',
        nombre: 'Credencial Test',
        idEntidad: 'ent-123',
        codigo: '123',
        estado: 'PUBLICADO',
        tipo: 'CREDENCIAL',
      }
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue(expectedResult as any)

      const result = await service.obtenerCredencialPorIdYEntidad(
        'c1',
        idEntidad,
        mockEntityManager
      )

      expect(mockRepo.obtenerPorIdYEntidad).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('obtenerPorId', () => {
    it('Deberia retornar la credencial por id', async () => {
      mockRepo.obtenerPorId.mockResolvedValue({ id: 'c1' })
      const result = await service.obtenerPorId('c1', 'e1', mockEntityManager)
      expect(result).toEqual({
        id: 'c1',
        codigo: '123',
        credencial: 'decrypted-content',
        estado: 'PUBLICADO',
        idEntidad: 'ent-123',
        nombre: 'Credencial Test',
        tipo: 'CREDENCIAL',
      })
      await expect(service.obtenerPorId('c1', 'e1', mockEntityManager))
    })
  })

  describe('listarConFiltros', () => {
    it('Deberia retornar una lista de credenciales con filtros', async () => {
      const filtros: FiltroCredencialDto = {
        pagina: 1,
        limite: 10,
        descendente: true,
        orden: 'createdAt',
        saltar: 0,
        sentido: Order.DESC,
      }
      const expectedResult = [
        [
          {
            id: 'c1',
            nombre: 'Credencial Test 1',
            idEntidad: 'ent-123',
            codigo: 'cc1',
            estado: 'PUBLICADO',
            tipo: 'CREDENCIAL',
          },
          {
            id: 'c2',
            nombre: 'Credencial Test 2',
            idEntidad: 'ent-123',
            codigo: 'cc2',
            estado: 'PUBLICADO',
            tipo: 'CREDENCIAL',
          },
        ],
        2,
      ]
      mockRepo.listarConFiltros.mockResolvedValue(expectedResult)

      const result = await service.listarConFiltros(filtros, sessionEntidad)

      expect(mockRepo.listarConFiltros).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('listar', () => {
    it('Deberia retornar una lista de credenciales por tipo', async () => {
      const tipos: TipoCredencial[] = [TipoCredencial.LLAVE]
      const expectedResult = [
        {
          id: '123',
          nombre: 'Credencial Test 1',
          idEntidad: 'ent-123',
          codigo: '123',
          estado: 'PUBLICADO',
          tipo: 'LLAVE',
        },
        {
          id: '124',
          nombre: 'Credencial Test 2',
          idEntidad: 'ent-123',
          codigo: '124',
          estado: 'PUBLICADO',
          tipo: 'TOKEN',
        },
      ]
      mockRepo.listar.mockResolvedValue(expectedResult as any)

      const result = await service.listar(sessionEntidad, tipos)

      expect(mockRepo.listar).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('crear', () => {
    it('Deberia crear una nueva credencial', async () => {
      const nuevoCredencial = {
        nombre: 'Nueva Credencial',
        descripcion: 'Descripción test',
        credencial: 'credencial test',
        estado: 'INACTIVO',
        tipo: TipoCredencial.TOKEN,
      }
      const expectedResult = {
        id: 'c1',
      }
      mockVaultService.encriptarConLlaveEntidad.mockResolvedValue(
        'encrypted-content'
      )
      mockRepo.crear.mockResolvedValue(expectedResult as any)

      const result = await service.crear(
        nuevoCredencial,
        sessionEntidad,
        mockEntityManager
      )

      expect(mockVaultService.encriptarConLlaveEntidad).toHaveBeenCalled()
      expect(mockRepo.crear).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('actualizarDatos', () => {
    it('Deberia actualizar los datos de una credencial existente', async () => {
      let datosActualizar = {
        nombre: 'Nueva Credencial',
        descripcion: 'Descripción test',
        credencial: 'credencial test',
      }
      const expectedResult = {
        id: 'c1',
      }

      mockEntidadArbolService.obtenerArbolEntidad.mockResolvedValue({
        id: 'e1',
        idRaiz: 'e2',
      })

      mockVaultService.encriptarConLlaveEntidad.mockResolvedValue(
        'encrypted-content'
      )

      datosActualizar = {
        ...datosActualizar,
        credencial: 'encrypted-content',
      }

      mockRepo.actualizar.mockResolvedValue(expectedResult as any)

      const result = await service.actualizarDatos(
        'c1',
        datosActualizar,
        sessionEntidad,
        mockEntityManager
      )
      expect(mockRepo.actualizar).toHaveBeenCalled()
      expect(result).toEqual(expectedResult)
    })
  })

  describe('publicar', () => {
    it('Deberia publicar una credencial', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue({
        id: 'c1',
        nombre: 'Credencial test',
        descripcion: 'Descripción test',
        credencial: 'Encripted credential',
        estado: 'INACTIVO',
        idEntidad: 'e1',
        contrasena: 'password',
      })
      mockRepo.actualizar.mockResolvedValue({ affected: 1 })

      const result = await service.publicar(
        'c1',
        'publicar',
        sessionEntidad,
        mockEntityManager
      )
      expect(mockRepo.actualizar).toHaveBeenCalled()
      expect(result).toEqual({ id: 'c1' })
    })

    it('Deberia lanzar un error si la credencial no existe al publicar', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue(null)

      await expect(
        service.publicar('c2', 'publicar', sessionEntidad, mockEntityManager)
      ).rejects.toThrow(NotFoundException)
      expect(mockRepo.obtenerPorIdYEntidad).toHaveBeenCalled()
    })
  })

  describe('despublicar', () => {
    it('Deberia despublicar una credencial', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue({
        id: 'c1',
        nombre: 'Credencial test',
        descripcion: 'Descripción test',
        credencial: 'Encripted credential',
        estado: 'PUBLICADO',
        idEntidad: 'e1',
        contrasena: 'password',
      })
      mockRepo.actualizar.mockResolvedValue({ affected: 1 })
      mockRepo.credencialEnUso.mockResolvedValue([])

      const result = await service.despublicar(
        'c1',
        'despublicar',
        sessionEntidad,
        mockEntityManager
      )
      expect(mockRepo.actualizar).toHaveBeenCalled()
      expect(result).toEqual({ id: 'c1' })
    })

    it('Deberia lanzar un error si la credencial no existe al despublicar', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue(null)

      await expect(
        service.despublicar(
          'c2',
          'despublicar',
          sessionEntidad,
          mockEntityManager
        )
      ).rejects.toThrow(NotFoundException)
      expect(mockRepo.obtenerPorIdYEntidad).toHaveBeenCalled()
    })

    it('Deberia lanzar un error si la credencial ya esta en uso al despublicar', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue({
        id: 'c1',
        nombre: 'Credencial test',
        descripcion: 'Descripción test',
        credencial: 'Encripted credential',
        estado: 'PUBLICADO',
        idEntidad: 'e1',
        contrasena: 'password',
      })
      mockRepo.actualizar.mockResolvedValue({ affected: 1 })
      mockRepo.credencialEnUso.mockResolvedValue([
        { id: 'p1', titulo: 'Titulo de la petición' },
      ])

      await expect(
        service.despublicar(
          'c1',
          'despublicar',
          sessionEntidad,
          mockEntityManager
        )
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('borrar', () => {
    it('Deberia borrar una credencial', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue({
        id: 'c1',
        nombre: 'Credencial test',
        descripcion: 'Descripción test',
        credencial: 'Encripted credential',
        estado: 'INACTIVO',
        idEntidad: 'e1',
        contrasena: 'password',
      })
      mockRepo.actualizar.mockResolvedValue({ affected: 1 })
      mockRepo.credencialEnUso.mockResolvedValue([])

      const result = await service.borrar(
        'c1',
        'borrar',
        sessionEntidad,
        mockEntityManager
      )
      expect(mockRepo.actualizar).toHaveBeenCalled()
      expect(result).toEqual({ id: 'c1' })
    })
    it('Deberia lanzar un error si la credencial no existe al borrar', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue(null)

      await expect(
        service.borrar('c2', 'borrar', sessionEntidad, mockEntityManager)
      ).rejects.toThrow(NotFoundException)
      expect(mockRepo.obtenerPorIdYEntidad).toHaveBeenCalled()
    })
  })

  describe('credencialEnUso', () => {
    it('Deberia retornar la petición donde la credencial esta siendo usada', async () => {
      mockRepo.credencialEnUso.mockResolvedValue([
        { id: 'p1', titulo: 'Titulo de la petición' },
      ])

      const result = await service.credencialEnUso(
        'e1',
        sessionEntidad.idEntidad,
        mockEntityManager
      )
      expect(result).toHaveLength(1)
      expect(mockRepo.credencialEnUso).toHaveBeenCalled()
    })

    it('Deberia retornar false si la credencial no esta en uso', async () => {
      mockRepo.credencialEnUso.mockResolvedValue([])

      const result = await service.credencialEnUso(
        'e1',
        sessionEntidad.idEntidad,
        mockEntityManager
      )
      expect(result).toBe(undefined)
      expect(mockRepo.credencialEnUso).toHaveBeenCalled()
    })
  })

  describe('crearCertificado', () => {
    it('Deberia crear un nuevo certificado', async () => {
      const nuevoCertificado = {
        nombre: 'Nuevo Certificado',
        descripcion: 'Descripción test',
        credencial: '',
        contrasena: 'cert-password',
        tipo: 'CERTIFICADO',
        codigo: TextService.generateShortRandomText(10),
        idEntidad: 'e1',
      }
      mockRepo.crear.mockResolvedValue({ id: 'c1' })
      mockRepo.actualizar.mockResolvedValue({ affected: 1 })

      mockFirmadorService.verificarPasswordCertificado.mockResolvedValue(true)
      mockEntidadArbolService.obtenerArbolEntidad.mockResolvedValue({
        id: 'e1',
        idRaiz: 'e2',
      })
      mockMinioFileService.guardarArchivoEncriptado.mockResolvedValue({
        estado: 'ACTIVO',
        mensaje: 'GUARDADO',
        hash: 'hash',
      })
      jest.spyOn(UtilService, 'validarCertificadoP12').mockReturnValue(true)
      jest.spyOn(AesEncryptService, 'decrypt').mockReturnValue('contrasena')

      const result = await service.crearCertificado(
        nuevoCertificado as any,
        sessionEntidad,
        fileBuffer,
        mockEntityManager
      )

      expect(result).toEqual({ id: 'c1' })
    })
    it('Deberia retornar una excepción en caso de que la contraseña del certificado sea incorrecta', async () => {
      const nuevoCertificado = {
        nombre: 'Nuevo Certificado',
        descripcion: 'Descripción test',
        credencial: '',
        contrasena: 'cert-password',
        tipo: 'CERTIFICADO',
        codigo: TextService.generateShortRandomText(10),
        idEntidad: 'e1',
      }
      mockFirmadorService.verificarPasswordCertificado.mockResolvedValue(false)

      await expect(
        service.crearCertificado(
          nuevoCertificado as any,
          sessionEntidad,
          fileBuffer,
          mockEntityManager
        )
      ).rejects.toThrow(PreconditionFailedException)
    })
  })

  describe('actualizarDatosCertificado', () => {
    it('Deberia actualizar los datos de un certificado existente', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue({
        id: 'c1',
        nombre: 'Credencial test',
        descripcion: 'Descripción test',
        credencial: 'Encripted credential',
        estado: 'PUBLICADO',
        idEntidad: 'e1',
        contrasena: 'password',
      })
      mockEntidadArbolService.obtenerArbolEntidad.mockResolvedValue({
        id: 'e1',
        idRaiz: 'e2',
      })
      mockVaultService.encriptarConLlaveEntidad.mockResolvedValue('encripted')
      mockFirmadorService.verificarPasswordCertificado.mockResolvedValue(true)
      mockMinioFileService.guardarArchivoEncriptado.mockResolvedValue({
        estado: 'ACTIVO',
        mensaje: 'GUARDADO',
        hash: 'hash',
      })
      mockRepo.actualizar.mockResolvedValue({ affected: 1 })
      const actualizarCertificado = {
        nombre: 'Nuevo Certificado',
        descripcion: 'Descripción test',
        credencial: '',
        contrasena: 'cert-password',
        tipo: 'CERTIFICADO',
        codigo: TextService.generateShortRandomText(10),
        idEntidad: 'e1',
      }
      const result = await service.actualizarDatosCertificado(
        'c1',
        actualizarCertificado as any,
        sessionEntidad,
        fileArrayBuffer,
        mockEntityManager
      )
      expect(result).toEqual({ id: 'c1' })
    })

    it('Deberia lanzar un error si el certificado no existe al actualizar', async () => {
      mockRepo.obtenerPorIdYEntidad.mockResolvedValue(null)
      const actualizarCertificado = {
        nombre: 'Nuevo Certificado',
        descripcion: 'Descripción test',
        credencial: '',
        contrasena: 'cert-password',
        tipo: 'CERTIFICADO',
        codigo: TextService.generateShortRandomText(10),
        idEntidad: 'e1',
      }
      await expect(
        service.actualizarDatosCertificado(
          'c1',
          actualizarCertificado as any,
          sessionEntidad,
          fileArrayBuffer,
          mockEntityManager
        )
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('obtenerPorCodigo', () => {
    it('Deberia retornar la credencial por codigo', async () => {
      mockRepo.obtenerPorCodigo.mockResolvedValue({
        id: 'c1',
        nombre: 'Nombre Credencial',
        descripcion: 'Descripción',
        codigo: '1234',
      })
      const result = await service.obtenerPorCodigo(
        '123',
        sessionEntidad.idEntidad,
        mockEntityManager
      )
      expect(result).toEqual({
        id: 'c1',
        nombre: 'Nombre Credencial',
        descripcion: 'Descripción',
        codigo: '1234',
      })
    })
  })
})
