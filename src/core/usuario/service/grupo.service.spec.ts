import { Test, TestingModule } from '@nestjs/testing'
import { GrupoService } from './grupo.service'
import { GrupoRepository } from '../repository/grupo.repository'
import { GrupoUsuarioService } from './grupo-usuario.service'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { TextService } from '@/common/lib/text.service'
import {
  ActualizarGrupoDto,
  CrearGrupoDto,
  FiltroGrupoDto,
} from '../dto/grupo.dto'
import {
  ConflictException,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'

const grupo = {
  id: TextService.generateUuid(),
  nombre: 'GRUPO',
  descripcion: 'DESCRIPCION',
  idEntidad: TextService.generateUuid(),
  estado: 'INACTIVO',
  esSolicitante: false,
}

const mockGrupoRepository = {
  buscarPorId: jest.fn(),
  buscarPorNombre: jest.fn(),
  crear: jest.fn(),
  actualizar: jest.fn(),
  listar: jest.fn(),
  runTransaction: jest.fn((op) => op()),
  listarSimple: jest.fn(),
  listarGruposDeUnUsuario: jest.fn(),
  obtenerGrupoSolicitenteDeUnaUnidad: jest.fn(),
  crearGrupoSolicitante: jest.fn(),
}

Object.setPrototypeOf(mockGrupoRepository, GrupoRepository.prototype)

describe('GrupoService', () => {
  let service: GrupoService

  const mockGrupoUsuarioService = {
    crearMultiples: jest.fn(),
    listarUsuariosPorGrupo: jest.fn(),
    listarPorGrupo: jest.fn(),
  }

  const mockUsuarioRolRepository = {
    obtenerOperadoresPorIdGrupo: jest.fn(),
  }

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GrupoService,
        {
          provide: GrupoRepository,
          useValue: mockGrupoRepository,
        },
        {
          provide: GrupoUsuarioService,
          useValue: mockGrupoUsuarioService,
        },
        {
          provide: UsuarioRolRepository,
          useValue: mockUsuarioRolRepository,
        },
      ],
    }).compile()

    service = module.get<GrupoService>(GrupoService)
    Object.defineProperty(service, 'grupoRepository', {
      value: mockGrupoRepository,
    })
  })

  describe('buscarPorId', () => {
    it('Debería buscar grupo por id', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(grupo)
      const result = await service.buscarPorId(grupo.id)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('nombre')
      expect(result).toHaveProperty('idEntidad')
      expect(result.id).toEqual(grupo.id)
    })

    it('Debería lanzar error si no se encuentra el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        service.buscarPorId(TextService.generateUuid())
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('buscarPorNombre', () => {
    it('Debería buscar grupo por nombre', async () => {
      mockGrupoRepository.buscarPorNombre.mockResolvedValue(grupo)
      const result = await service.buscarPorNombre(
        grupo.nombre,
        grupo.idEntidad
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('nombre')
      expect(result).toHaveProperty('idEntidad')
      expect(result.id).toEqual(grupo.id)
    })

    it('Debería lanzar error si no se encuentra el grupo', async () => {
      mockGrupoRepository.buscarPorNombre.mockResolvedValue(null)

      await expect(
        service.buscarPorNombre(grupo.nombre, grupo.idEntidad)
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('crear', () => {
    it('Debería crear un grupo', async () => {
      const grupoDto = {
        nombre: 'NUEVO GRUPO',
        descripcion: 'DESCRIPCION',
        idUsuarios: [TextService.generateUuid()],
      } as CrearGrupoDto

      mockGrupoRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        ...grupoDto,
      })

      const result = await service.crear(
        TextService.generateUuid(),
        grupoDto,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
    })
  })

  describe('actualizarDatos', () => {
    const grupoActualizarDto = {
      nombre: 'ACTUALIZADO GRUPO',
      descripcion: 'DESCRIPCION',
      idUsuarios: [TextService.generateUuid()],
    } as ActualizarGrupoDto

    const idGrupo = TextService.generateUuid()
    const idEntidad = TextService.generateUuid()

    it('Debería actualizar los datos de un grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(grupo)
      mockGrupoUsuarioService.crearMultiples.mockResolvedValue({})

      const result = await service.actualizarDatos(
        idGrupo,
        idEntidad,
        grupoActualizarDto,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado')
    })

    it('Debería lanzar error si no se encuentra el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.actualizarDatos(
          idGrupo,
          idEntidad,
          grupoActualizarDto,
          TextService.generateUuid()
        )
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('listar', () => {
    it('Debería obtener la lista de grupos', async () => {
      const mockResultado = [
        [
          {
            ...grupo,
            grupoUsuario: [{ idUsuario: TextService.generateUuid() }],
          },
        ],
        1,
      ]
      mockGrupoRepository.listar.mockResolvedValue(mockResultado)

      const filtro = new FiltroGrupoDto()
      const idEntidad = TextService.generateUuid()

      const result = await service.listar(idEntidad, filtro)

      expect(result).toBeDefined()
      expect(result[0]).toBeInstanceOf(Array)
      expect(result[1]).toBe(1)
    })

    it('Debería obtener la lista de grupos vacio', async () => {
      const mockResultado = [[{ ...grupo, grupoUsuario: null }], 1]
      mockGrupoRepository.listar.mockResolvedValue(mockResultado)

      const filtro = new FiltroGrupoDto()
      const idEntidad = TextService.generateUuid()

      const result = await service.listar(idEntidad, filtro)

      expect(result).toBeDefined()
      expect(result[0]).toBeInstanceOf(Array)
    })
  })

  describe('listarSimple', () => {
    it('Debería obtener la lista simple de grupos', async () => {
      const idEntidad = grupo.idEntidad

      mockGrupoRepository.listarSimple.mockResolvedValue([
        { ...grupo, idEntidad },
      ])

      const result = await service.listarSimple(idEntidad)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0].idEntidad).toBe(idEntidad)
    })
  })

  describe('listarUsuarios', () => {
    it('Debería obtener la lista de usuarios de un grupo', async () => {
      const idGrupo = grupo.id
      const pagination = new PaginacionQueryDto()

      const grupoUsuario = {
        id: TextService.generateUuid(),
        usuario: {
          id: TextService.generateUuid(),
          nombres: 'JUAN',
          primerApellido: 'PEREZ',
          segundoApellido: 'PEREZ',
        },
      }
      mockGrupoUsuarioService.listarUsuariosPorGrupo.mockResolvedValue([
        [grupoUsuario],
        1,
      ])
      const result = await service.listarUsuarios(idGrupo, pagination)

      expect(result).toBeDefined()
      expect(result[0]).toBeInstanceOf(Array)
      expect(result[1]).toBe(1)
    })
  })

  describe('listarOperadoresPorIdGrupo', () => {
    it('Debería obtener la lista de operadores por id de grupo', async () => {
      const idGrupo = TextService.generateUuid()
      const idEntidad = TextService.generateUuid()
      const usuarioRol = {
        id: TextService.generateUuid(),
        usuario: {
          id: TextService.generateUuid(),
          persona: {
            nombres: 'JUAN',
            primerApellido: 'PEREZ',
            segundoApellido: 'PEREZ',
          },
        },
        rol: {
          id: TextService.generateUuid(),
          rol: 'OPERADOR',
        },
      }
      mockUsuarioRolRepository.obtenerOperadoresPorIdGrupo.mockResolvedValue([
        usuarioRol,
      ])
      const result = await service.listarOperadoresPorIdGrupo(
        idGrupo,
        idEntidad
      )

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
    })
  })

  describe('publicar', () => {
    const idGrupo = grupo.id
    it('Debería publicar el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(grupo)
      mockGrupoRepository.actualizar.mockResolvedValue({ affected: 1 })

      const result = await service.publicar(
        idGrupo,
        'publicar',
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected')
      expect(result.affected).toBe(1)
    })

    it('Debería lanzar error si no se encuentra el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.publicar(idGrupo, 'publicar', TextService.generateUuid())
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('despublicar', () => {
    const idGrupo = grupo.id

    it('Debería lanzar error si no se encuentra el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.despublicar(idGrupo, 'despublicar', TextService.generateUuid())
      ).rejects.toThrow(NotFoundException)
    })

    it('Debería despublicar el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue({
        ...grupo,
        estado: 'PUBLICADO',
      })
      mockGrupoRepository.actualizar.mockResolvedValue({ affected: 1 })

      const result = await service.despublicar(
        idGrupo,
        'despublicar',
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected')
      expect(result.affected).toBe(1)
    })
  })

  describe('borrar', () => {
    const idGrupo = grupo.id
    beforeEach(() => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(grupo)
    })

    it('Debería borrar un grupo', async () => {
      mockGrupoRepository.actualizar.mockResolvedValue({ affected: 1 })

      mockGrupoUsuarioService.listarPorGrupo.mockResolvedValue([])

      const result = await service.borrar(
        idGrupo,
        'borrar',
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected')
      expect(result.affected).toBe(1)
    })

    it('Debería lanzar error si no se encuentra el grupo', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.borrar(idGrupo, 'borrar', TextService.generateUuid())
      ).rejects.toThrow(NotFoundException)
    })

    it('Debería lanzar un errror si el grupo tiene usuarios operadores activos', async () => {
      mockGrupoUsuarioService.listarPorGrupo.mockResolvedValue([
        { id: TextService.generateUuid(), estado: 'ACTIVO' },
      ])

      await expect(
        service.borrar(idGrupo, 'borrar', TextService.generateUuid())
      ).rejects.toThrow(ConflictException)
    })
  })

  describe('crearSolicitante', () => {
    it('Debería crear un grupo solicitante', async () => {
      const idEntidad = TextService.generateUuid()

      mockGrupoRepository.crearGrupoSolicitante.mockResolvedValue({
        id: TextService.generateUuid(),
        esSolicitante: true,
      })

      const result = await service.crearGrupoSolicitante(
        idEntidad,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
    })

    it('Debería lanzar error si la unidad ya tiene un grupo solicitante', async () => {
      const idEntidad = TextService.generateUuid()

      mockGrupoRepository.obtenerGrupoSolicitenteDeUnaUnidad.mockResolvedValue({
        ...grupo,
        id: TextService.generateUuid(),
        esSolicitante: true,
      })

      await expect(
        service.crearGrupoSolicitante(idEntidad, TextService.generateUuid())
      ).rejects.toThrow(PreconditionFailedException)
    })
  })

  describe('listarGruposPorIdUsuario', () => {
    it('Debería obtener la lista de grupos de un usuario', async () => {
      const idUsuario = TextService.generateUuid()
      mockGrupoRepository.listarGruposDeUnUsuario.mockResolvedValue([
        {
          ...grupo,
          grupoUsuario: [
            {
              id: TextService.generateUuid(),
              idUsuario: idUsuario,
            },
          ],
        },
      ])
      const result = await service.listarGruposPorIdUsuario(idUsuario)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result.length).toBe(1)
    })
  })
})
