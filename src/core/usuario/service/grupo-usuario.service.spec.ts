import { Test, TestingModule } from '@nestjs/testing'
import { GrupoUsuarioService } from './grupo-usuario.service'
import { GrupoUsuarioRepository } from '../repository/grupo-usuario.repository'
import { UsuarioRepository } from '../repository/usuario.repository'
import { RolRepository } from '@/core/authorization/repository/rol.repository'
import { GrupoRepository } from '../repository/grupo.repository'
import { TextService } from '@/common/lib/text.service'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { GrupoUsuarioEstado } from '@/application/flujo/constant'

describe('GrupoUsuarioService', () => {
  let service: GrupoUsuarioService

  const mockGrupoUsuarioRepository = {
    runTransaction: jest.fn((op) => op()),
    listarPorIdGrupo: jest.fn(),
    activar: jest.fn(),
    inactivar: jest.fn(),
    crear: jest.fn(),
    listarPorIdUsuario: jest.fn(),
    activarPorIdsGrupos: jest.fn(),
    inactivarPorIdsGrupos: jest.fn(),
    listarUsuariosPorGrupo: jest.fn(),
    buscarPorId: jest.fn(),
    inactivarAsignaciones: jest.fn(),
  }

  const mockUsuarioRepository = {
    buscarPorId: jest.fn(),
  }

  const mockRolRepository = {
    obtenerRolesPorUsuario: jest.fn(),
  }

  const mockGrupoRepository = {
    buscarPorId: jest.fn(),
  }

  Object.setPrototypeOf(
    mockGrupoUsuarioRepository,
    GrupoUsuarioRepository.prototype
  )

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GrupoUsuarioService,
        {
          provide: GrupoUsuarioRepository,
          useValue: mockGrupoUsuarioRepository,
        },
        {
          provide: UsuarioRepository,
          useValue: mockUsuarioRepository,
        },
        {
          provide: RolRepository,
          useValue: mockRolRepository,
        },
        {
          provide: GrupoRepository,
          useValue: mockGrupoRepository,
        },
      ],
    }).compile()

    service = module.get<GrupoUsuarioService>(GrupoUsuarioService)
    Object.defineProperty(service, 'grupoUsuarioRepository', {
      value: mockGrupoUsuarioRepository,
    })
  })

  describe('crearMultiples', () => {
    const idGrupo = TextService.generateUuid()
    const idUsuarios = [
      TextService.generateUuid(),
      TextService.generateUuid(),
      TextService.generateUuid(),
    ]

    it('Debería crear múltiples usuarios en un grupo', async () => {
      mockUsuarioRepository.buscarPorId.mockResolvedValue([
        { id: idUsuarios[0], estado: 'ACTIVO' },
      ])
      mockRolRepository.obtenerRolesPorUsuario.mockResolvedValue([
        { id: TextService.generateUuid(), rol: 'OPERADOR' },
      ])

      mockGrupoUsuarioRepository.listarPorIdGrupo.mockResolvedValue([
        { idUsuario: idUsuarios[0], estado: 'ACTIVO' },
        {
          idUsuario: idUsuarios[1],
          estado: 'INACTIVO',
        },
        {
          idUsuario: TextService.generateUuid(),
          estado: 'ACTIVO',
        },
      ])

      const result = await service.crearMultiples(
        idGrupo,
        { idUsuarios },
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('activos')
      expect(result).toHaveProperty('inactivos')
      expect(result).toHaveProperty('nuevos')
    })

    it('Debería lanzar error al crear múltiples si usuarios no existen', async () => {
      mockUsuarioRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.crearMultiples(
          idGrupo,
          { idUsuarios },
          TextService.generateUuid()
        )
      ).rejects.toThrow(NotFoundException)
    })

    it('Debería lanzar error al crear múltiples si usuarios no tiene rol operador', async () => {
      mockUsuarioRepository.buscarPorId.mockResolvedValue([
        { id: idUsuarios[0], estado: 'ACTIVO' },
      ])
      mockRolRepository.obtenerRolesPorUsuario.mockResolvedValue([
        { id: TextService.generateUuid(), rol: 'ADMINISTRADOR' },
      ])

      await expect(
        service.crearMultiples(
          idGrupo,
          { idUsuarios },
          TextService.generateUuid()
        )
      ).rejects.toThrow(ForbiddenException)
    })
  })

  describe('asignarMultiplesGrupos', () => {
    const idUsuario = TextService.generateUuid()
    const idsGrupos = [
      TextService.generateUuid(),
      TextService.generateUuid(),
      TextService.generateUuid(),
    ]

    it('Debería asignar los usuarios a los grupos', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue({
        id: idsGrupos[0],
        estado: 'PUBLICADO',
      })
      mockGrupoUsuarioRepository.listarPorIdUsuario.mockResolvedValue([
        {
          idGrupo: idsGrupos[0],
          estado: 'ACTIVO',
        },
        {
          idGrupo: idsGrupos[1],
          estado: 'INACTIVO',
        },
        {
          idGrupo: TextService.generateUuid(),
          estado: 'ACTIVO',
        },
      ])

      const result = await service.asignarMultiplesGrupos(
        idsGrupos,
        idUsuario,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('activos')
      expect(result).toHaveProperty('inactivos')
      expect(result).toHaveProperty('nuevos')
    })

    it('Debería lanzar error si el grupo no existe', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        service.asignarMultiplesGrupos(
          idsGrupos,
          idUsuario,
          TextService.generateUuid()
        )
      ).rejects.toThrow(NotFoundException)
    })

    it('Debería lanzar error si el grupo no esta publicado', async () => {
      mockGrupoRepository.buscarPorId.mockResolvedValue({
        id: idsGrupos[0],
        estado: 'INACTIVO',
      })

      await expect(
        service.asignarMultiplesGrupos(
          idsGrupos,
          idUsuario,
          TextService.generateUuid()
        )
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('listarUsuariosPorGrupo', () => {
    it('Debería obtener la lista de usuarios por id de grupo', async () => {
      const idGrupo = TextService.generateUuid()
      const pagination = new PaginacionQueryDto()
      const grupoUsuario = {
        id: TextService.generateUuid(),
        fechaCreacion: new Date(),
        usuario: {
          id: TextService.generateUuid(),
          persona: {
            nombres: 'Ana',
            primerApellido: 'Pérez',
            segundoApellido: 'López',
            nroDocumento: '12345678',
          },
        },
      }
      mockGrupoUsuarioRepository.listarUsuariosPorGrupo.mockResolvedValue([
        [grupoUsuario],
        1,
      ])
      const result = await service.listarUsuariosPorGrupo(idGrupo, pagination)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0]).toEqual([
        {
          id: grupoUsuario.id,
          usuario: {
            id: grupoUsuario.usuario.id,
            nombres: 'Ana',
            nroDocumento: '12345678',
            primerApellido: 'Pérez',
            segundoApellido: 'López',
          },
        },
      ])
      expect(result[1]).toBe(1)
    })
  })

  describe('listarPorGrupo', () => {
    it('Debería obtener la lista de usuarios por id de grupo', async () => {
      const grupoUsuario = {
        id: TextService.generateUuid(),
        idUsuario: TextService.generateUuid(),
        idGrupo: TextService.generateUuid(),
        estado: 'ACTIVO',
      }
      mockGrupoUsuarioRepository.listarPorIdGrupo.mockResolvedValue([
        grupoUsuario,
      ])

      const result = await service.listarPorGrupo(grupoUsuario.idGrupo)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual([grupoUsuario])
      expect(result.length).toBe(1)
    })
  })

  describe('inactivar', () => {
    const grupoUsuario = {
      id: TextService.generateUuid(),
      idUsuario: TextService.generateUuid(),
      idGrupo: TextService.generateUuid(),
      estado: 'ACTIVO',
    }
    it('Debería inactivar un grupo usuario', async () => {
      mockGrupoUsuarioRepository.buscarPorId.mockResolvedValue(grupoUsuario)
      mockGrupoRepository.buscarPorId.mockResolvedValue({
        id: grupoUsuario.idGrupo,
        estado: 'PUBLICADO',
      })
      mockGrupoUsuarioRepository.inactivar.mockResolvedValue({
        affected: 1,
      })

      const result = await service.inactivar(
        grupoUsuario.idGrupo,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result.affected).toBe(1)
    })

    it('Debería lanzar error si no se encuentra una asignación', async () => {
      mockGrupoUsuarioRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        service.inactivar(grupoUsuario.id, TextService.generateUuid())
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('inactivarAsignaciones', () => {
    const idsAsignaciones = [TextService.generateUuid()]
    it('Debería inactivar una asignación', async () => {
      mockGrupoUsuarioRepository.inactivarAsignaciones.mockResolvedValue({
        affected: 1,
      })

      const result = await service.inactivarAsignaciones(
        idsAsignaciones,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result.affected).toBe(1)
    })
  })

  describe('verificarGrupoUsuarios', () => {
    it('Debería verificar los grupo usuarios de un usuario', async () => {
      const gruposUsuarios = [
        {
          idUsuario: TextService.generateUuid(),
          estado: GrupoUsuarioEstado.ACTIVE,
        },
        {
          idUsuario: TextService.generateUuid(),
          estado: GrupoUsuarioEstado.INACTIVE,
        },
      ]
      const idsUsuarios = gruposUsuarios.map(
        (grupoUsuario) => grupoUsuario.idUsuario
      )

      const result = await service.verificarGrupoUsuarios(
        gruposUsuarios,
        idsUsuarios
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('activos')
      expect(result).toHaveProperty('inactivos')
      expect(result).toHaveProperty('nuevos')
      expect(result.activos).toEqual([gruposUsuarios[0].idUsuario])
      expect(result.inactivos).toEqual([gruposUsuarios[1].idUsuario])
      expect(result.nuevos).toEqual([])
    })
  })

  describe('verificarUsuarioGrupos', () => {
    it('Debería verificar los grupo usuarios de un grupo', async () => {
      const idsGrupos = [TextService.generateUuid(), TextService.generateUuid()]
      const gruposUsuarios = [
        {
          idGrupo: idsGrupos[0],
          estado: GrupoUsuarioEstado.ACTIVE,
        },
        {
          idGrupo: idsGrupos[1],
          estado: GrupoUsuarioEstado.INACTIVE,
        },
        {
          idGrupo: TextService.generateUuid(),
          estado: GrupoUsuarioEstado.ACTIVE,
        },
      ]

      const result = await service.verificarUsuarioGrupos(
        gruposUsuarios,
        idsGrupos
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('activos')
      expect(result).toHaveProperty('inactivos')
      expect(result).toHaveProperty('nuevos')
      expect(result.activos).toEqual([gruposUsuarios[0].idGrupo])
      expect(result.inactivos).toEqual([gruposUsuarios[1].idGrupo])
      expect(result.nuevos).toEqual([])
    })
  })
})
