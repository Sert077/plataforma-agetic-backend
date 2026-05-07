import { Test, TestingModule } from '@nestjs/testing'
import { GrupoService } from '../service/grupo.service'
import { GrupoController } from './grupo.controller'
import { CrearGrupoDto, FiltroGrupoDto } from '../dto/grupo.dto'
import { Request } from 'express'
import { TextService } from '@/common/lib/text.service'
import { RolEnum } from '@/core/authorization/rol.enum'
import { AuthZManagementService } from 'nest-authz'
import { CanActivate } from '@nestjs/common'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { plainToClass } from 'class-transformer'

const resGrupo = {
  id: TextService.generateUuid(),
  nombre: 'FIRMADOR',
  idEntidad: TextService.generateUuid(),
  estado: 'ACTIVO',
}

const mockRequest = {
  user: {
    id: TextService.generateUuid(),
    idEntidad: TextService.generateUuid(),
    idRol: TextService.generateUuid(),
    rol: RolEnum.ADMINISTRADOR_UNIDAD,
  },
} as Request

describe('GrupoController', () => {
  let controller: GrupoController

  const mockGrupoService = {
    listar: jest.fn(),
    buscarPorId: jest.fn(),
    buscarPorNombre: jest.fn(),
    listarSimple: jest.fn(),
    listarUsuarios: jest.fn(),
    listarOperadoresPorIdGrupo: jest.fn(),
    crear: jest.fn(),
    actualizarDatos: jest.fn(),
    publicar: jest.fn(),
    despublicar: jest.fn(),
    borrar: jest.fn(),
  }

  beforeAll(async () => {
    const mock_ForceFailGuard: CanActivate = {
      canActivate: jest.fn(() => true),
    }

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GrupoController],
      providers: [
        {
          provide: GrupoService,
          useValue: mockGrupoService,
        },
        {
          provide: AuthZManagementService,
          useValue: {},
        },
      ],
    })
      .overrideGuard(CasbinGuard)
      .useValue(mock_ForceFailGuard)
      .compile()

    controller = module.get<GrupoController>(GrupoController)
  })

  it('[listar] Debería listar todos los grupos de un entidad', async () => {
    mockGrupoService.listar.mockResolvedValue([1, resGrupo])

    const pagination = new FiltroGrupoDto()
    const result = await controller.listar(mockRequest, pagination)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toHaveProperty('total')
    expect(result.datos).toHaveProperty('filas')
  })

  it('[obtenerPorId] Debería obtener el grupo por id', async () => {
    const param = { idGrupo: TextService.generateUuid() }

    mockGrupoService.buscarPorId.mockResolvedValue({
      ...resGrupo,
      id: param.idGrupo,
      esSolicitante: false,
    })

    const result = await controller.obtenerPorId(param)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toHaveProperty('id')
    expect(result.datos.id).toBe(param.idGrupo)
  })

  it('[obtenerPorNombre] Debería obtener el grupo por nombre', async () => {
    const param = { nombreGrupo: resGrupo.nombre }

    mockGrupoService.buscarPorNombre.mockResolvedValue(resGrupo)

    const result = await controller.obtenerPorNombre(mockRequest, param)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toHaveProperty('id')
    expect(result.datos).toHaveProperty('nombre')
    expect(result.datos.nombre).toBe(param.nombreGrupo)
  })

  it('[listarSimple] Debería listar todos grupos pertenecientes a una entidad', async () => {
    mockGrupoService.listarSimple.mockResolvedValue([resGrupo])

    const result = await controller.listarSimple(mockRequest)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toBeInstanceOf(Array)
    expect(result.datos.length).toBe(1)
  })

  it('[listarUsuarios] Debería listar todos los usuarios pertenecientes a un grupo', async () => {
    const param = { idGrupo: TextService.generateUuid() }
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
    mockGrupoService.listarUsuarios.mockResolvedValue([[grupoUsuario], 1])
    const result = await controller.listarUsuarios(param, pagination)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toHaveProperty('total')
    expect(result.datos).toHaveProperty('filas')
    expect(result.datos.filas).toBeInstanceOf(Array)
  })

  it('[listarOperadoresPorIdGrupo] Debería listar usuario-rol por grupo', async () => {
    const param = { idGrupo: TextService.generateUuid() }

    const usuarioRol = {
      id: TextService.generateUuid(),
      usuario: {
        id: TextService.generateUuid(),
        persona: {
          nombres: 'JUAN',
          primerApellido: 'PEREZ',
          segundoApellido: 'PEREZ',
        },
        grupoUsuario: {
          id: TextService.generateUuid(),
          idGrupo: param.idGrupo,
          grupo: {
            id: param.idGrupo,
            nombre: 'FIRMADOR',
          },
        },
      },
      rol: {
        id: TextService.generateUuid(),
        rol: 'OPERADOR',
      },
    }
    mockGrupoService.listarOperadoresPorIdGrupo.mockResolvedValue([usuarioRol])

    const result = await controller.listarOperadoresPorIdGrupo(
      mockRequest,
      param
    )

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toBeInstanceOf(Array)
  })

  it('[crear] Debería crear un nuevo grupo', async () => {
    const grupo = {
      nombre: 'NUEVO GRUPO',
      idEntidad: TextService.generateUuid(),
    }
    const grupoDto = plainToClass(CrearGrupoDto, grupo)
    mockGrupoService.crear.mockResolvedValue({
      id: TextService.generateUuid(),
    })
    const result = await controller.crear(mockRequest, grupoDto)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toHaveProperty('id')
  })

  it('[actualizar] Debería actualizar los datos de un grupo', async () => {
    const param = { idGrupo: TextService.generateUuid() }
    const mockBody = {
      nombre: 'NUEVO GRUPO ACTUALIZADO',
      idUsuarios: [TextService.generateUuid()],
    }
    const result = await controller.actualizar(mockRequest, param, mockBody)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
  })

  it('[publicar] Debería publicar un grupo', async () => {
    const param = { idGrupo: TextService.generateUuid() }
    const result = await controller.publicar(mockRequest, param)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
  })

  it('[despublicar] Debería despublicar un grupo', async () => {
    const param = { idGrupo: TextService.generateUuid() }
    const result = await controller.despublicar(mockRequest, param)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
  })

  it('[borrar] Debería borrar un grupo', async () => {
    const param = { idGrupo: TextService.generateUuid() }
    const result = await controller.borrar(mockRequest, param)

    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
  })
})
