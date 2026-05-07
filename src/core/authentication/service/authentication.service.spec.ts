import { JwtService } from '@nestjs/jwt'
import { Test, TestingModule } from '@nestjs/testing'
import { AuthenticationService } from './authentication.service'
import { RefreshTokensService } from './refreshTokens.service'
import { Configurations } from '@/common/params'
import dayjs from 'dayjs'
import { TextService } from '@/common/lib/text.service'
import { plainToClass } from 'class-transformer'
import { ConfigService } from '@nestjs/config'
import { UnauthorizedException } from '@nestjs/common'
import { Persona } from '@/core/usuario/entity/persona.entity'
import { PersonaService } from '@/core/usuario/service/persona.service'
import { PersonaRepository } from '@/core/usuario/repository/persona.repository'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { RolRepository } from '@/core/authorization/repository/rol.repository'
import { MensajeriaService } from '@/core/external-services/mensajeria/mensajeria.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { PersonaDto } from '@/core/usuario/dto/persona.dto'
import { UsuarioEstado } from '@/core/usuario/constant'
import { RedisService } from '@/core/external-services/redis/redis.service'
import { Messages } from '@/common/constants/response-messages'

const resSign = 'aaa.bbb.ccc'
const resBuscarUsuario = {
  id: 11111,
  usuario: 'user',
  contrasena: '$2b$10$Tq95LTM6Ofo0oEbD8J4/E.8xr13SVbNYXfX7y1Q.IconhxfHuKRVe',
  estado: 'ACTIVO',
  usuarioRol: [
    {
      estado: 'ACTIVO',
      rol: {
        rol: 'ADMINISTRADOR',
      },
    },
  ],
  intentos: 0,
}

const resEntidad = { idEntidad: TextService.generateUuid(), nombre: 'AGETIC' }

const resPersona = {
  nombres: 'JUAN',
  primerApellido: 'PEREZ',
  segundoApellido: 'PEREZ',
  fechaNacimiento: '1999-11-11',
}

const refreshToken = { id: '1' }

const resPerfil = {
  id: TextService.generateUuid(),
  usuario: '7171717',
  estado: UsuarioEstado.ACTIVE,
  roles: {},
  persona: {},
}

const mockUsuarioService = {
  buscarUsuarioPorCI: jest.fn(),
  crearConCiudadaniaV2: jest.fn(),
}

describe('AuthenticationService', () => {
  let service: AuthenticationService
  let usuarioService: UsuarioService

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        ConfigService,
        AuthenticationService,
        {
          provide: RedisService,
          useValue: {
            setValueExpire: jest.fn(() => {}),
            set: jest.fn(() => {}),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(() => resSign),
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            buscarUsuario: jest
              .fn()
              .mockReturnValueOnce(resBuscarUsuario)
              .mockReturnValueOnce(resBuscarUsuario)
              .mockReturnValueOnce({ ...resBuscarUsuario, estado: 'INACTIVO' })
              .mockReturnValueOnce({
                ...resBuscarUsuario,
                intentos: Configurations.WRONG_LOGIN_LIMIT,
              })
              .mockReturnValueOnce({
                ...resBuscarUsuario,
                intentos: Configurations.WRONG_LOGIN_LIMIT - 1,
              })
              .mockReturnValueOnce({
                ...resBuscarUsuario,
                intentos: Configurations.WRONG_LOGIN_LIMIT,
                fechaBloqueo: dayjs().subtract(2, 'minutes').toDate(),
              })
              .mockReturnValueOnce(null)
              .mockReturnValueOnce({ ...resBuscarUsuario, usuarioRol: [] })
              .mockReturnValueOnce({ ...resBuscarUsuario, estado: 'PENDIENTE' })
              .mockReturnValueOnce({ ...resBuscarUsuario, estado: 'INACTIVO' }),
            actualizarDatosBloqueo: jest.fn(() => ({})),
            actualizarContadorBloqueos: jest.fn(() => ({})),
            buscarUsuarioPorCI: mockUsuarioService.buscarUsuarioPorCI,
            crearConCiudadaniaV2: mockUsuarioService.crearConCiudadaniaV2,
            buscarUsuarioId: jest.fn(() => resPerfil),
            obtenerRolActual: jest
              .fn()
              .mockReturnValueOnce({ idRol: 1 })
              .mockReturnValueOnce({ idRol: TextService.generateUuid() })
              .mockReturnValueOnce({ idRol: TextService.generateUuid() }),
            obtenerEntidadPorUsuarioRol: jest.fn(() => resEntidad),
            actualizarDatosPersona: jest.fn(() => ({})),
            crearConPersonaExistente: jest.fn().mockReturnValueOnce({ id: 1 }),
            actualizarDatos: jest.fn(() => ({})),
          },
        },
        {
          provide: RefreshTokensService,
          useValue: {
            create: jest.fn(() => refreshToken),
            createAccessToken: jest.fn(() => refreshToken),
          },
        },
        {
          provide: MensajeriaService,
          useValue: {
            sendEmail: jest.fn(() => ({ finalizado: true })),
          },
        },
        {
          provide: PersonaService,
          useValue: {
            buscarPersonaPorCI: jest
              .fn()
              .mockReturnValueOnce(undefined)
              .mockReturnValueOnce(undefined)
              .mockReturnValueOnce({ ...resPersona, estado: 'INACTIVO' })
              .mockReturnValueOnce({
                nombres: 'PEDRO',
                primerApellido: 'GARCIA',
                segundoApellido: 'GARCIA',
                fechaNacimiento: '1999-11-12',
              }),
          },
        },
        {
          provide: PersonaRepository,
          useValue: {},
        },
        {
          provide: UsuarioRolRepository,
          useValue: {},
        },
        {
          provide: RolRepository,
          useValue: {},
        },
      ],
    }).compile()

    service = module.get<AuthenticationService>(AuthenticationService)
    usuarioService = module.get<UsuarioService>(UsuarioService)
  })

  it('[autenticar] debería generar un token de acceso.', async () => {
    const user = {
      usuario: 'user',
      id: '11111',
      roles: [],
    }
    const credenciales = await service.autenticarOidc(user)
    expect(credenciales?.data?.access_token).toEqual(resSign)
  })

  it('[validarUsuario] Debería validar un usuario exitosamente.', async () => {
    const usuario = await service.validarUsuario(
      'user',
      TextService.btoa(encodeURI('123'))
    )

    expect(usuario).toHaveProperty('id')
  })

  it('[validarUsuario] Debería lanzar una excepcion para un usuario con contrasena erronea.', async () => {
    try {
      await service.validarUsuario('user', TextService.btoa(encodeURI('1234')))
    } catch (error) {
      expect(error instanceof UnauthorizedException)
      expect(error.status).toEqual(401)
    }
  })

  it('[validarUsuario] Debería lanzar una excepcion para un usuario INACTIVO.', async () => {
    try {
      await service.validarUsuario('user', TextService.btoa(encodeURI('123')))
    } catch (error) {
      expect(error instanceof UnauthorizedException)
      expect(error.status).toEqual(401)
    }
  })

  it('[validarUsuario] Debería lanzar una excepcion si excedio el límite de intentos erroneos de inicio de sesion.', async () => {
    try {
      await service.validarUsuario('user', TextService.btoa(encodeURI('123')))
    } catch (error) {
      expect(error instanceof UnauthorizedException)
      expect(error.status).toEqual(401)
    }
  })

  it('[validarUsuario] Debería restablecer el límite de intentos si inicio sesion correctamente.', async () => {
    await service.validarUsuario('user', TextService.btoa(encodeURI('123')))

    expect(usuarioService.actualizarContadorBloqueos).toBeCalled()
  })

  it('[validarUsuario] Debería permitir iniciar sesion si la fecha límite bloqueo ya expiro.', async () => {
    try {
      await service.validarUsuario('user', TextService.btoa(encodeURI('1234')))
    } catch (error) {
      expect(error instanceof UnauthorizedException)
      expect(usuarioService.actualizarDatosBloqueo).toBeCalled()
      expect(usuarioService.actualizarContadorBloqueos).toBeCalled()
    }
  })

  it('[validarUsuario] Debería retornar null si el usuario no existe.', async () => {
    const respuesta = await service.validarUsuario(
      'user',
      TextService.btoa(encodeURI('1234'))
    )

    expect(respuesta).toBeNull()
  })

  it('[validarUsuario] Debería lanzar una excepción si el usuario no tiene roles asignados.', async () => {
    expect(usuarioService.buscarUsuario).toHaveBeenCalledWith('user')
    await expect(
      service.validarUsuario('user', TextService.btoa(encodeURI('1234')))
    ).rejects.toThrow(Messages.NO_PERMISSION_USER)
  })

  it('[validarUsuario] Debería lanzar una excepción si el usuario esta pendiente de activación.', async () => {
    expect(usuarioService.buscarUsuario).toHaveBeenCalledWith('user')
    await expect(
      service.validarUsuario('user', TextService.btoa(encodeURI('1234')))
    ).rejects.toThrow(Messages.PENDING_USER)
  })

  it('[validarUsuarioOidc] Debería retornar null cuando no existe el usuario.', async () => {
    const persona = plainToClass(Persona, resPersona) as PersonaDto
    mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce(undefined)

    const result = await service.validarUsuarioOidc(persona)
    expect(result).toBeFalsy()
  })

  it('[validarUsuarioOidc] Debería retornar excepcion si el usuario está INACTIVO.', async () => {
    try {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
        ...resBuscarUsuario,
        estado: 'INACTIVO',
        persona: resPersona,
      })
      await service.validarUsuarioOidc(persona)
    } catch (error) {
      expect(error).toBeInstanceOf(UnauthorizedException)
    }
  })

  it('[validarUsuarioOidc] Debería retornar el ID si el usuario está ACTIVO.', async () => {
    const persona = plainToClass(Persona, resPersona) as PersonaDto
    mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
      ...resBuscarUsuario,
      estado: 'ACTIVO',
      persona: resPersona,
    })
    const result = await service.validarUsuarioOidc(persona)
    expect(result).toBeDefined()
    expect(result).toHaveProperty('id')
  })

  it('[validarUsuarioOidc] Debería retornar excepción si el usuario no tiene roles.', async () => {
    const persona = plainToClass(Persona, resPersona) as PersonaDto
    mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
      ...resBuscarUsuario,
      usuarioRol: [],
    })
    await expect(service.validarUsuarioOidc(persona)).rejects.toThrow(
      Messages.NO_PERMISSION_USER
    )
  })

  it('[validarUsuarioOidc] Debería actualizar datos de persona si cambia algun dato.', async () => {
    const persona = plainToClass(Persona, resPersona) as PersonaDto
    mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
      ...resBuscarUsuario,
      persona: {
        ...resPersona,
        nombres: 'PEDRO',
      },
    })
    const result = await service.validarUsuarioOidc(persona)
    expect(result).toBeDefined()
    expect(result).toHaveProperty('id')
  })

  describe('autenticar', () => {
    it('Debería retornar un token de acceso y los datos del usuario.', async () => {
      const user = {
        id: TextService.generateUuid(),
        roles: [],
        idRol: TextService.generateUuid(),
      }

      const result = await service.autenticar(user)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('refresh_token')
      expect(result.refresh_token).toHaveProperty('id', '1')
      expect(result.data).toHaveProperty('access_token')
      expect(result.data).toHaveProperty('entidad')
      expect(result.data).toHaveProperty('idRol')
      expect(result.data).toHaveProperty('rol')
    })
  })

  describe('cambiarRol', () => {
    it('Debería cambiar el rol de un usuario y autenticarlo', async () => {
      const user = {
        id: TextService.generateUuid(),
        roles: [],
        idRol: TextService.generateUuid(),
      }
      const data = { idRol: TextService.generateUuid() }

      const result = await service.cambiarRol(user, data)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('refresh_token')
      expect(result.refresh_token).toHaveProperty('id', '1')
      expect(result.data).toHaveProperty('access_token')
      expect(result.data).toHaveProperty('entidad')
      expect(result.data).toHaveProperty('idRol')
      expect(result.data).toHaveProperty('rol')
    })
  })

  describe('validarOCrearUsuarioOidc', () => {
    it('Debería crear usuario y persona para retornar los datos del usuario.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce(undefined)
      mockUsuarioService.crearConCiudadaniaV2.mockReturnValueOnce({
        id: resBuscarUsuario.id,
      })
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
        ...resBuscarUsuario,
      })

      const result = await service.validarOCrearUsuarioOidc(
        persona,
        datosUsuario
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('roles')
    })

    it('Debería retornar null cuando no existe el usuario.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce(undefined)
      mockUsuarioService.crearConCiudadaniaV2.mockReturnValueOnce(null)
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce(undefined)

      const result = await service.validarOCrearUsuarioOidc(
        persona,
        datosUsuario
      )

      expect(result).toBeNull()
    })

    it('Debería lanzar una excepción si ya existe la persona en estado INACTIVO.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce(undefined)

      await expect(
        service.validarOCrearUsuarioOidc(persona, datosUsuario)
      ).rejects.toThrow(Messages.INACTIVE_PERSON)
    })

    it('Debería crear usuario con persona existente para retornar los datos del usuario.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce(undefined)
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
        ...resBuscarUsuario,
      })

      const result = await service.validarOCrearUsuarioOidc(
        persona,
        datosUsuario
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('roles')
    })

    it('Debería lanzar una excepción si la entidad o agencia del usuario esta inactiva.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
        ...resBuscarUsuario,
        usuarioRol: [
          {
            estado: 'ACTIVO',
            rol: { rol: 'ADMINISTRADOR' },
            entidad: {
              id: resEntidad.idEntidad,
              estado: 'INACTIVO',
            },
          },
        ],
        persona: resPersona,
      })

      await expect(
        service.validarOCrearUsuarioOidc(persona, datosUsuario)
      ).rejects.toThrow(
        'La Entidad, Unidad o Agencia no se encuentra activa en este momento'
      )
    })

    it('Debería lanzar una excepción si el usuario esta inactivo.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
        ...resBuscarUsuario,
        estado: 'INACTIVO',
        persona: resPersona,
      })

      await expect(
        service.validarOCrearUsuarioOidc(persona, datosUsuario)
      ).rejects.toThrow(Messages.INACTIVE_USER)
    })

    it('Debería retornar los datos del usuario si ya existe el usuario y persona.', async () => {
      const persona = plainToClass(Persona, resPersona) as PersonaDto
      const datosUsuario = {
        correoElectronico: 'correo@yopmail.com',
      }
      mockUsuarioService.buscarUsuarioPorCI.mockReturnValueOnce({
        ...resBuscarUsuario,
        usuarioRol: [
          {
            estado: 'ACTIVO',
            rol: { rol: 'ADMINISTRADOR' },
            entidad: {
              id: resEntidad.idEntidad,
              estado: 'ACTIVO',
            },
          },
        ],
        persona: { ...resPersona, nombres: 'ANA' },
        correoElectronico: 'correo-2@yopmail.com',
      })

      const result = await service.validarOCrearUsuarioOidc(
        persona,
        datosUsuario
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('roles')
    })
  })
})
