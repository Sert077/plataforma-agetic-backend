import { ConfigService } from '@nestjs/config'
import { Test, TestingModule } from '@nestjs/testing'
import { plainToClass } from 'class-transformer'
import { TextService } from '@/common/lib/text.service'
//import { ActualizarContrasenaDto } from '../dto/actualizar-contrasena.dto'
import { UsuarioController } from './usuario.controller'
import { UsuarioService } from '../service/usuario.service'
import { FiltrosUsuarioDto } from '../dto/filtros-usuario.dto'
import { CanActivate, PipeTransform } from '@nestjs/common'
import { Request } from 'express'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { UsuarioEstado } from '@/core/usuario/constant'
import { RolEnum } from '@/core/authorization/rol.enum'
import { CrearUsuarioPlataformaDto } from '../dto/crear-usuario-plataforma.dto'
import { ActivarInactivarUsuarioDto } from '../dto/usuario.dto'
import { ActualizarUsuarioPipe } from '../pipe/actualizar-usuario.pipe'
import { CrearUsuarioPipe } from '../pipe/crear-usuario.pipe'

const resUsuario = {
  id: TextService.generateUuid(),
  usuario: '7171717',
  correoElectonico: 'fake@yopmail.com',
  estado: 'ACTIVO',
}

const resListar = [1, resUsuario]

const resPerfil = {
  id: TextService.generateUuid(),
  usuario: '7171717',
  estado: UsuarioEstado.ACTIVE,
  roles: {},
  persona: {},
}

const mockRequest = {
  user: {
    id: TextService.generateUuid(),
    idEntidad: TextService.generateUuid(),
    idRol: TextService.generateUuid(),
    rol: RolEnum.ADMINISTRADOR_UNIDAD,
  },
} as Request

describe('UsuarioController', () => {
  let controller: UsuarioController
  let service: UsuarioService
  beforeAll(async () => {
    const mock_ForceFailGuard: CanActivate = {
      canActivate: jest.fn(() => true),
    }
    const mock_ForceFailPipe: PipeTransform = {
      transform: jest.fn(() => true),
    }
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuarioController],
      providers: [
        {
          provide: UsuarioService,
          useValue: {
            listar: jest.fn(() => resListar),
            buscarUsuarioId: jest.fn(() => resPerfil),
            crearUsuario: jest.fn(() => resUsuario),
            crearUsuarioPlataforma: jest.fn(() => resUsuario),
            activarUsuarioEntidad: jest.fn(() => resUsuario),
            inactivarUsuarioEntidad: jest.fn(() => resUsuario),
            actualizarContrasena: jest.fn(() => resUsuario),
            restaurarContrasena: jest.fn(() => resUsuario),
            buscarUsuarioPerfil: jest.fn(() => resUsuario),
          },
        },
        ConfigService,
      ],
    })
      .overrideGuard(CasbinGuard)
      .useValue(mock_ForceFailGuard)
      .overridePipe(ActualizarUsuarioPipe)
      .useValue(mock_ForceFailPipe)
      .overridePipe(CrearUsuarioPipe)
      .useValue(mock_ForceFailPipe)
      .compile()

    controller = module.get<UsuarioController>(UsuarioController)
    service = module.get<UsuarioService>(UsuarioService)
  })

  it('[listar] Debería listar usuarios', async () => {
    const pagination = new FiltrosUsuarioDto()
    const result = await controller.listar(mockRequest, pagination)

    expect(service.listar).toBeCalled()
    expect(result).toBeDefined()
    expect(result).toHaveProperty('finalizado')
    expect(result).toHaveProperty('mensaje')
    expect(result).toHaveProperty('datos')
    expect(result.datos).toHaveProperty('total')
    expect(result.datos).toHaveProperty('filas')
  })

  it('[obtenerPerfil] Debería obtener el perfil de un usuario', async () => {
    const perfil = await controller.obtenerPerfil(mockRequest)

    expect(perfil).toBeDefined()
    expect(perfil).toHaveProperty('finalizado')
    expect(perfil.finalizado).toEqual(true)
  })

  it('[crear] Debería crear un usuario', async () => {
    const datosUsuario = {
      correoElectronico: 'fake@yopmail.com',
      persona: {
        nroDocumento: '7171717',
        nombres: 'JUAN',
        primerApellido: 'PEREZ',
        segundoApellido: 'PEREZ',
        fechaNacimiento: '1999-11-11',
      },
      roles: [TextService.generateUuid()],
    }
    const usuarioDTo = plainToClass(CrearUsuarioPlataformaDto, datosUsuario)
    const usuario = await controller.crear(mockRequest, usuarioDTo)

    expect(usuario).toBeDefined()
    expect(usuario).toHaveProperty('finalizado')
    expect(usuario.finalizado).toEqual(true)
  })

  it('[activar] Debería activar un usuario', async () => {
    const param = {
      idEntidad: TextService.generateUuid(),
      idUsuario: TextService.generateUuid(),
    } as ActivarInactivarUsuarioDto
    const usuario = await controller.activarUsuarioEntidad(mockRequest, param)

    expect(usuario).toBeDefined()
    expect(usuario).toHaveProperty('finalizado')
    expect(usuario.finalizado).toEqual(true)
  })

  it('[inactivar] Debería inactivar un usuario', async () => {
    const param = {
      idEntidad: TextService.generateUuid(),
      idUsuario: TextService.generateUuid(),
    } as ActivarInactivarUsuarioDto
    const usuario = await controller.inactivarUsuarioEntidad(mockRequest, param)

    expect(usuario).toBeDefined()
    expect(usuario).toHaveProperty('finalizado')
    expect(usuario.finalizado).toEqual(true)
  })
})
