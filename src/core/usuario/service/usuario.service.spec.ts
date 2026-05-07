import { Test, TestingModule } from '@nestjs/testing'
import { TextService } from '@/common/lib/text.service'
import { PersonaRepository } from '../repository/persona.repository'
import { UsuarioRepository } from '../repository/usuario.repository'
import { UsuarioService } from './usuario.service'
import {
  ForbiddenException,
  NotFoundException,
  PreconditionFailedException,
  UnauthorizedException,
} from '@nestjs/common'
import { Messages } from '@/common/constants/response-messages'
import { FiltrosUsuarioDto } from '../dto/filtros-usuario.dto'
import { ActualizarUsuarioRolDto } from '../dto/actualizar-usuario-rol.dto'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { AuthorizationService } from '@/core/authorization/controller/authorization.service'
import { RolRepository } from '@/core/authorization/repository/rol.repository'
import { MensajeriaModule } from '@/core/external-services/mensajeria/mensajeria.module'
import { SegipService } from '@/core/external-services/iop/segip/segip.service'
import { GrupoUsuarioService } from './grupo-usuario.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { RolEnum } from '@/core/authorization/rol.enum'
import { GrupoEstado } from '@/application/flujo/constant'
import { PersonaDto } from '../dto/persona.dto'
import {
  CierreRepository,
  EntidadRepository,
} from '@/application/entidad/repository'
import { PersonaService } from './persona.service'
import { EntityManager } from 'typeorm'
import { UsuarioEstado } from '../constant'
import dayjs from 'dayjs'

const resUsuarioList = {
  id: '1e9215f2-47cd-45e4-a593-4289413503e0',
  usuario: 'USUARIO',
  estado: 'ACTIVO',
  persona: {
    nroDocumento: '123456',
    nombres: 'Juan',
    primerApellido: 'Perez',
    segundoApellido: 'Perez',
    telefono: '123456',
    genero: 'M',
  },
  usuarioRol: [
    {
      estado: 'ACTIVO',
      id: TextService.generateUuid(),
      rol: {
        rol: 'ADMINISTRADOR ENTIDAD',
      },
    },
    {
      estado: 'INACTIVO',
      id: TextService.generateUuid(),
      rol: {
        rol: 'ADMINISTRADOR UNIDAD',
      },
    },
  ],
  grupoUsuario: [
    {
      id: TextService.generateUuid(),
      grupo: {
        id: TextService.generateUuid(),
        estado: GrupoEstado.PUBLICADO,
      },
    },
  ],
}

const resRol = {
  id: TextService.generateUuid(),
  rol: RolEnum.SOLICITANTE,
}

const resUsuarioPerfil = {
  id: '1e9215f2-47cd-45e4-a593-4289413503e0',
  usuario: 'USUARIO',
  estado: 'ACTIVO',
  contrasena: '$2b$10$iz67dPnZkJDpaKarHtch6.2kaWyIaKeOf2bqtBuil6N//dBq6wJQS',
  usuarioRol: [
    {
      id: 'b320fe27-5644-5712-8423-198302b01e25',
      estado: 'ACTIVO',
      rol: {
        id: 'b320fe27-5644-5712-8423-198302b01e25',
        rol: 'OPERADOR',
        estado: 'ACTIVO',
        rolModulo: [
          {
            id: '03c1f916-7f3e-4b93-839b-1e9f7515a278',
            estado: 'ACTIVO',
            modulo: [
              {
                id: 'b320fe27-5644-5712-8423-198302b01e25',
                label: 'Usuarios',
                url: '/usuarios',
                icono: 'mdiAccountCog',
                nombre: 'usuarios',
                estado: 'ACTIVO',
              },
            ],
          },
        ],
      },
    },
  ],
  persona: {
    nroDocumento: '123456',
    nombres: 'Juan',
    primerApellido: 'Perez',
    segundoApellido: 'Perez',
    fechaNacimiento: '2002-02-09T00:00:00.000Z',
    tipoDocumento: 'CI',
  },
}

describe('UsuarioService', () => {
  let service: UsuarioService

  const mockUsuarioRolRepository = {
    crear: jest.fn(),
    obtenerRolesPorUsuario: jest.fn(),
    obtenerRolesEstadoPorUsuario: jest.fn(),
    actualizar: jest.fn(),
    inactivar: jest.fn(),
    activar: jest.fn(),
    listarPorIdUsuarioIdEntidad: jest.fn(),
    actualizarUsuarioRol: jest.fn(),
    activarUsuarioEntidad: jest.fn(),
    inactivarUsuarioEntidad: jest.fn(),
    obtenerRolAdministradorPlataformaPorUsuario: jest.fn(),
    buscarUsuarioRegistrado: jest.fn(),
    borrarUsuarioEntidad: jest.fn(),
  }
  const mockUsuarioRepository = {
    listar: jest.fn(),
    recuperar: jest.fn(),
    buscarUsuario: jest.fn(),
    runTransaction: jest.fn(),
    verificarExisteUsuarioPorCI: jest.fn(),
    crear: jest.fn(),
    buscarUsuarioRolPorId: jest.fn(),
    ActualizarDatosPersonaId: jest.fn(),
    obtenerPorId: jest.fn(),
    buscarUsuarioPorCI: jest.fn(),
    actualizarContadorBloqueos: jest.fn(),
    actualizarDatosPersona: jest.fn(),
    buscarUsuarioPorCorreo: jest.fn(),
    actualizar: jest.fn(),
    obtenerUsuariosPorEntidades: jest.fn(),
    obtenerUsuariosPorEntidad: jest.fn(),
    actualizarDatosBloqueo: jest.fn(),
    actualizarUsuarioRolMultiple: jest.fn(),
    obtenerUsuariosOperadoresPorEntidades: jest.fn(),
    buscarUsuarioPorCIEstado: jest.fn(),
  }
  const mockPersonaRepository = {
    buscarPersonaPorCI: jest.fn(),
    crear: jest.fn(),
  }
  const mockEntidadRepository = {
    buscarPorId: jest.fn(),
  }
  const mockCierreRepository = {
    obtenerHijos: jest.fn(),
  }
  const mockRolRepository = {
    buscarPorId: jest.fn(),
    buscarPorNombreRol: jest.fn(),
    buscarPorNombresRoles: jest.fn(),
    obtenerPoridRolSuperior: jest.fn(),
    obtenerEntidadPorUsuarioRol: jest.fn(),
    buscarPorIdsRoles: jest.fn(),
  }
  const mockAuthorizationService = {
    obtenerPermisosPorRol: jest.fn(),
  }
  const mockGrupoUsuarioService = {
    asignarMultiplesGrupos: jest.fn(),
  }
  const mockEntidadArbolService = {
    esEntidadHijoDirecto: jest.fn(),
    esEntidadHijo: jest.fn(),
    obtenerArbol: jest.fn(),
  }
  const mockPersonaService = {
    buscarPersonaId: jest.fn(),
  }
  const mockSegipServices = {
    contrastarUsuario: jest.fn(),
  }
  const mockIopServices = {
    actualizar: jest.fn(),
    obtenerPorId: jest.fn(),
  }

  Object.setPrototypeOf(mockUsuarioRepository, UsuarioRepository.prototype)

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioService,
        {
          provide: UsuarioRolRepository,
          useValue: mockUsuarioRolRepository,
        },
        {
          provide: UsuarioRepository,
          useValue: mockUsuarioRepository,
        },
        {
          provide: PersonaRepository,
          useValue: mockPersonaRepository,
        },
        {
          provide: EntidadRepository,
          useValue: mockEntidadRepository,
        },
        {
          provide: CierreRepository,
          useValue: mockCierreRepository,
        },
        {
          provide: RolRepository,
          useValue: mockRolRepository,
        },
        {
          provide: AuthorizationService,
          useValue: mockAuthorizationService,
        },
        {
          provide: GrupoUsuarioService,
          useValue: mockGrupoUsuarioService,
        },
        {
          provide: EntidadArbolService,
          useValue: mockEntidadArbolService,
        },
        {
          provide: PersonaService,
          useValue: mockPersonaService,
        },
        {
          provide: SegipService,
          useValue: mockSegipServices,
        },
        {
          provide: IOPService,
          useValue: mockIopServices,
        },
      ],
      imports: [MensajeriaModule],
    }).compile()

    service = module.get<UsuarioService>(UsuarioService)
    Object.defineProperty(service, 'usuarioRepository', {
      value: mockUsuarioRepository,
    })
  })

  describe('listar', () => {
    it('Debería obtener la lista de usuarios para administrador de unidad', async () => {
      const idRol = TextService.generateUuid()
      const usuarioAuditoria = TextService.generateUuid()
      const paginacion = new FiltrosUsuarioDto()

      mockRolRepository.buscarPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        rol: RolEnum.ADMINISTRADOR_UNIDAD,
      })
      mockUsuarioRepository.listar.mockResolvedValue([[resUsuarioList], 1])
      const usuarios = await service.listar(idRol, paginacion, usuarioAuditoria)

      expect(usuarios).toBeInstanceOf(Array)
      expect(usuarios.length).toEqual(2)
    })

    it('Debería obtener la lista de usuarios para administrador de entidad', async () => {
      const idRol = TextService.generateUuid()
      const usuarioAuditoria = TextService.generateUuid()
      const paginacion = new FiltrosUsuarioDto()

      mockRolRepository.buscarPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        rol: RolEnum.ADMINISTRADOR_ENTIDAD,
      })
      mockUsuarioRepository.listar.mockResolvedValue([[resUsuarioList], 1])
      const usuarios = await service.listar(idRol, paginacion, usuarioAuditoria)

      expect(usuarios).toBeInstanceOf(Array)
      expect(usuarios.length).toEqual(2)
    })

    it('Debería obtener la lista de usuarios con id de entidad', async () => {
      const idRol = TextService.generateUuid()
      const usuarioAuditoria = TextService.generateUuid()
      const paginacion = new FiltrosUsuarioDto()
      const idEntidad = TextService.generateUuid()

      mockRolRepository.buscarPorId.mockResolvedValue(resRol)
      mockUsuarioRepository.listar.mockResolvedValue([[resUsuarioList], 1])
      mockCierreRepository.obtenerHijos.mockResolvedValue([{ id: idEntidad }])
      const usuarios = await service.listar(
        idRol,
        paginacion,
        usuarioAuditoria,
        idEntidad
      )

      expect(usuarios).toBeInstanceOf(Array)
      expect(usuarios.length).toEqual(2)
    })

    it('Debería lanzar excepción si no se encuentra el rol', async () => {
      const idRol = TextService.generateUuid()
      const usuarioAuditoria = TextService.generateUuid()
      const paginacion = new FiltrosUsuarioDto()

      mockRolRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        service.listar(idRol, paginacion, usuarioAuditoria)
      ).rejects.toThrow(Messages.NOT_FOUND_ROLE)
    })
  })

  describe('existeUsuario', () => {
    it('Debería retornar true si existe el usuario', async () => {
      mockUsuarioRepository.recuperar.mockResolvedValue([
        { id: TextService.generateUuid() },
      ])

      const existe = await service.existeUsuario()

      expect(existe).toBeTruthy()
    })

    it('Debería retornar false si no existe el usuario', async () => {
      mockUsuarioRepository.recuperar.mockResolvedValue([])

      const existe = await service.existeUsuario()

      expect(existe).toBeFalsy()
    })

    it('Debería lanzar una excepción si el id del usuario es nulo', async () => {
      mockUsuarioRepository.recuperar.mockResolvedValue(null)

      await expect(service.existeUsuario()).rejects.toThrow(
        PreconditionFailedException
      )
    })
  })

  describe('buscarUsuario', () => {
    it('Debería obtener la información relacionada con el usuario', async () => {
      const { id } = resUsuarioPerfil
      mockUsuarioRepository.buscarUsuario.mockResolvedValue(resUsuarioPerfil)

      const usuario = await service.buscarUsuario(id)

      expect(usuario).toBeDefined()
      expect(usuario).toHaveProperty('id')
      expect(usuario).toHaveProperty('persona')
      expect(usuario).toHaveProperty('usuarioRol')
      expect(usuario?.usuarioRol).toBeInstanceOf(Array)
    })
  })

  describe('crearConPersonaExistente', () => {
    it('Debería lanzar NotFoundException si no existe rol SOLICITANTE', async () => {
      const idPersona = TextService.generateUuid()

      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(null)
      mockUsuarioRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        estado: 'ACTIVE',
      })
      mockRolRepository.buscarPorNombreRol.mockResolvedValue(null)

      await expect(
        service.crearConPersonaExistente(
          idPersona,
          '12345678',
          { correoElectronico: 'correo' },
          TextService.generateUuid()
        )
      ).rejects.toThrow(Messages.NO_PERMISSION_FOUND)
    })

    it('Debería crear un usuario con una persona existente', async () => {
      const idPersona = TextService.generateUuid()
      const usuario = { id: TextService.generateUuid(), estado: 'ACTIVO' }
      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(
        usuario
      )
      mockUsuarioRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        estado: 'ACTIVE',
      })

      mockRolRepository.buscarPorNombreRol.mockResolvedValue({
        id: TextService.generateUuid(),
        rol: RolEnum.SOLICITANTE,
      })

      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        usuarioRol: [
          {
            id: TextService.generateUuid(),
            idRol: TextService.generateUuid(),
          },
        ],
      })

      const result = await service.crearConPersonaExistente(
        idPersona,
        '12345678',
        { correoElectronico: 'correo' },
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', usuario.id)
    })

    it('Debería crear un usuario con una persona existente con rol SOLICITANTE ', async () => {
      const idPersona = TextService.generateUuid()
      const usuario = { id: TextService.generateUuid(), estado: 'ACTIVO' }
      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(
        usuario
      )
      mockUsuarioRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        estado: 'ACTIVE',
      })

      const idRolSolicitante = TextService.generateUuid()
      mockRolRepository.buscarPorNombreRol.mockResolvedValue({
        id: idRolSolicitante,
        rol: RolEnum.SOLICITANTE,
      })

      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        usuarioRol: [
          {
            id: TextService.generateUuid(),
            idRol: idRolSolicitante,
          },
        ],
      })

      const result = await service.crearConPersonaExistente(
        idPersona,
        '12345678',
        { correoElectronico: 'correo' },
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', usuario.id)
    })
  })

  describe('crearConCiudadaniaV2', () => {
    const personaCiudadania: PersonaDto = {
      tipoDocumento: 'CI',
      nroDocumento: '7171717',
      nombres: 'JUAN',
      primerApellido: 'PEREZ',
      segundoApellido: 'PEREZ',
      fechaNacimiento: new Date('1999-11-11'),
      telefono: '78451245',
      uuidCiudadano: TextService.generateUuid(),
    }
    const usuario = {
      id: TextService.generateUuid(),
      estado: UsuarioEstado.ACTIVE,
    }

    it('Debería crear el primer usuario con rol SOLICITANTE y ADMINISTRADOR', async () => {
      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })

      mockUsuarioRepository.recuperar.mockResolvedValue([])
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(null)
      mockRolRepository.buscarPorNombreRol.mockResolvedValue(resRol)
      mockPersonaRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        ...personaCiudadania,
      })
      mockUsuarioRepository.crear.mockResolvedValue(usuario)

      const result = await service.crearConCiudadaniaV2(
        personaCiudadania,
        { correoElectronico: 'fake@yopmail.com' },
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', usuario.id)
      expect(result).toHaveProperty('estado', UsuarioEstado.ACTIVE)
    })

    it('Debería lanzar excepción si no se encuentra el rol ADMINISTRADOR', async () => {
      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })

      mockUsuarioRepository.recuperar.mockResolvedValue([])
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(null)
      mockRolRepository.buscarPorNombreRol.mockResolvedValueOnce(resRol)
      mockPersonaRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        ...personaCiudadania,
      })
      mockUsuarioRepository.crear.mockResolvedValue(usuario)
      mockRolRepository.buscarPorNombreRol.mockResolvedValueOnce(null)

      await expect(
        service.crearConCiudadaniaV2(
          personaCiudadania,
          { correoElectronico: 'fake@yopmail.com' },
          TextService.generateUuid()
        )
      ).rejects.toThrow(Messages.NO_PERMISSION_FOUND)
    })

    it('Debería crear el primer usuario con ciudadanía', async () => {
      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })

      mockUsuarioRepository.recuperar.mockResolvedValue([usuario])
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(null)
      mockRolRepository.buscarPorNombreRol.mockResolvedValue(resRol)
      mockPersonaRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        ...personaCiudadania,
      })
      mockUsuarioRepository.crear.mockResolvedValue(usuario)

      const result = await service.crearConCiudadaniaV2(
        personaCiudadania,
        { correoElectronico: 'fake@yopmail.com' },
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', usuario.id)
      expect(result).toHaveProperty('estado', UsuarioEstado.ACTIVE)
    })

    it('Debería lanzar una excepción si la persona con ciudadanía ya existe', async () => {
      mockUsuarioRepository.runTransaction.mockImplementation(async (op) => {
        const fakeTransaction = {} as EntityManager
        return await op(fakeTransaction)
      })

      mockUsuarioRepository.recuperar.mockResolvedValue([usuario])
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(
        usuario
      )

      await expect(
        service.crearConCiudadaniaV2(
          personaCiudadania,
          { correoElectronico: 'fake@yopmail.com' },
          TextService.generateUuid()
        )
      ).rejects.toThrow(PreconditionFailedException)

      await expect(
        service.crearConCiudadaniaV2(
          personaCiudadania,
          { correoElectronico: 'fake@yopmail.com' },
          TextService.generateUuid()
        )
      ).rejects.toThrow(Messages.EXISTING_USER)
    })

    it('Debería lanzar una excepción si el rol SOLICITANTE no existe', async () => {
      mockUsuarioRepository.runTransaction.mockImplementation((op) => {
        return op({} as any)
      })

      mockUsuarioRepository.recuperar.mockResolvedValue([usuario])
      mockUsuarioRepository.verificarExisteUsuarioPorCI.mockResolvedValue(null)
      mockRolRepository.buscarPorNombreRol.mockResolvedValue(null)

      await expect(
        service.crearConCiudadaniaV2(
          personaCiudadania,
          { correoElectronico: 'fake@yopmail.com' },
          TextService.generateUuid()
        )
      ).rejects.toThrow(Messages.NO_PERMISSION_FOUND)
    })
  })

  describe('verificarPermisos', () => {
    it('Debería lanzar ForbiddenException si usuarioAuditoria es igual a id', async () => {
      const usuarioAuditoria = TextService.generateUuid()
      const id = usuarioAuditoria

      await expect(() =>
        service.verificarPermisos(usuarioAuditoria, id)
      ).toThrow(ForbiddenException)

      await expect(() =>
        service.verificarPermisos(usuarioAuditoria, id)
      ).toThrow(Messages.EXCEPTION_OWN_ACCOUNT_ACTION)
    })

    it('No debería lanzar excepción si usuarioAuditoria es distinto de id', async () => {
      const usuarioAuditoria = TextService.generateUuid()
      const id = TextService.generateUuid()

      await expect(() =>
        service.verificarPermisos(usuarioAuditoria, id)
      ).not.toThrow()
    })
  })

  describe('actualizarUsuario', () => {
    const idUsuario = TextService.generateUuid()
    const sesion = {
      idRol: TextService.generateUuid(),
      idEntidad: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR_ENTIDAD,
    }

    const idRol = TextService.generateUuid()
    const actualizarUsuario = {
      persona: resUsuarioList.persona,
      roles: [idRol],
      idEntidad: 'ent1',
      idsGrupos: [TextService.generateUuid()],
    }

    it('Debería actualizar un usuario con sesion de ADMINISTRADOR PLATAFORMA', async () => {
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        ...resUsuarioList,
        id: idUsuario,
      })
      mockPersonaRepository.buscarPersonaPorCI.mockResolvedValue(
        resUsuarioList.persona
      )
      mockRolRepository.buscarPorNombresRoles.mockResolvedValue([])
      mockUsuarioRolRepository.obtenerRolesPorUsuario.mockResolvedValue([
        { idRol: TextService.generateUuid() },
      ])
      mockRolRepository.obtenerPoridRolSuperior.mockResolvedValue([
        { id: TextService.generateUuid(), estado: 'ACTIVO' },
      ])
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue([
        { id: TextService.generateUuid() },
      ])
      mockRolRepository.buscarPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        rol: RolEnum.ADMINISTRADOR_PLATAFORMA,
      })
      mockRolRepository.buscarPorNombresRoles.mockResolvedValue([resRol])
      mockRolRepository.buscarPorIdsRoles.mockResolvedValue([
        {
          id: idRol,
          rol: RolEnum.ADMINISTRADOR_PLATAFORMA,
        },
      ])

      const result = await service.actualizarUsuario(
        idUsuario,
        { ...actualizarUsuario, idEntidad: undefined },
        { ...sesion, nombreRol: RolEnum.ADMINISTRADOR }
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', idUsuario)
    })

    it('Debería actualizar un usuario con sesion de ADMINISTRADOR UNIDAD', async () => {
      mockRolRepository.buscarPorIdsRoles.mockResolvedValue([
        { id: TextService.generateUuid(), rol: RolEnum.ADMINISTRADOR_UNIDAD },
      ])
      mockEntidadRepository.buscarPorId.mockResolvedValue({
        id: 'ent1',
        estado: 'ACTIVO',
      })
      mockEntidadArbolService.esEntidadHijoDirecto.mockResolvedValue(true)
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        ...resUsuarioList,
        id: idUsuario,
      })

      const result = await service.actualizarUsuario(
        idUsuario,
        actualizarUsuario,
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', idUsuario)
    })

    it('Debería lanzar una excepción si el usuario no existe', async () => {
      mockRolRepository.buscarPorIdsRoles.mockResolvedValue([
        { id: TextService.generateUuid(), rol: RolEnum.ADMINISTRADOR_UNIDAD },
      ])
      mockEntidadRepository.buscarPorId.mockResolvedValue({
        id: 'ent1',
        estado: 'ACTIVO',
      })
      mockEntidadArbolService.esEntidadHijoDirecto.mockResolvedValue(true)
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue(null)
      await expect(() =>
        service.actualizarUsuario(idUsuario, actualizarUsuario, sesion)
      ).rejects.toThrow(NotFoundException)

      await expect(() =>
        service.actualizarUsuario(idUsuario, actualizarUsuario, sesion)
      ).rejects.toThrow(Messages.INVALID_USER)
    })
  })

  describe('actualizarDatos', () => {
    const usuarioDto = new ActualizarUsuarioRolDto()
    usuarioDto.correoElectronico = 'fake@gmail.com'
    usuarioDto.roles = ['12323333']
    const idUsuario = TextService.generateUuid()
    const idUsuarioAuditoria = TextService.generateUuid()

    it('Debería lanzar una excepción si el usuario no existe', async () => {
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue(null)

      await expect(() =>
        service.actualizarDatos(idUsuario, usuarioDto, idUsuarioAuditoria)
      ).rejects.toThrow(NotFoundException)

      await expect(() =>
        service.actualizarDatos(idUsuario, usuarioDto, idUsuarioAuditoria)
      ).rejects.toThrow(Messages.INVALID_USER)
    })

    it('Debería lanzar una excepción si la persona no existe', async () => {
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        ...resUsuarioList,
        id: idUsuario,
        correoElectronico: 'fake-1@gmail.com',
      })
      mockPersonaRepository.buscarPersonaPorCI.mockResolvedValue(null)

      await expect(() =>
        service.actualizarDatos(idUsuario, usuarioDto, idUsuarioAuditoria)
      ).rejects.toThrow(Messages.INVALID_USER)
    })

    it('Debería retornar el ID si logra actualizar los registros', async () => {
      usuarioDto.persona = {} as PersonaDto
      usuarioDto.roles = [RolEnum.OPERADOR]
      usuarioDto.ciudadaniaDigital = true

      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        ...resUsuarioList,
        id: idUsuario,
        correoElectronico: 'fake-1@gmail.com',
      })
      mockPersonaRepository.buscarPersonaPorCI.mockResolvedValue(
        resUsuarioList.persona
      )
      mockUsuarioRepository.buscarUsuarioPorCorreo.mockResolvedValue(null)
      mockUsuarioRepository.actualizar.mockResolvedValue({
        id: idUsuario,
      })

      const result = await service.actualizarDatos(
        idUsuario,
        usuarioDto,
        idUsuarioAuditoria
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', idUsuario)
    })

    it('Debería lanzar una excepción si el correo del usuario ya existe', async () => {
      usuarioDto.persona = {} as PersonaDto

      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        ...resUsuarioList,
        id: idUsuario,
        correoElectronico: 'fake-1@gmail.com',
      })
      mockPersonaRepository.buscarPersonaPorCI.mockResolvedValue(
        resUsuarioList.persona
      )
      mockUsuarioRepository.buscarUsuarioPorCorreo.mockResolvedValue({
        id: TextService.generateUuid(),
      })

      await expect(() =>
        service.actualizarDatos(idUsuario, usuarioDto, idUsuarioAuditoria)
      ).rejects.toThrow(Messages.EXISTING_EMAIL)
    })
  })

  describe('actualizarRolesUsuarioEnAgencia', () => {
    const idRol = TextService.generateUuid()
    const rolesUsuarioAgencia = {
      idEntidad: TextService.generateUuid(),
      idUsuario: TextService.generateUuid(),
      idRoles: [idRol],
    }
    const sesion = {
      idRol: TextService.generateUuid(),
      idEntidad: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR,
    }
    it('Debería actualizar los roles de un usuario en una agencia', async () => {
      mockRolRepository.buscarPorNombresRoles.mockResolvedValue([
        { id: idRol, nombre: 'OPERADOR' },
      ])
      mockUsuarioRolRepository.listarPorIdUsuarioIdEntidad.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          idRol: idRol,
          estado: 'ACTIVO',
        },
      ])

      await service.actualizarRolesUsuarioEnAgencia(rolesUsuarioAgencia, sesion)

      expect(mockUsuarioRolRepository.inactivar).toHaveBeenCalledWith(
        rolesUsuarioAgencia.idUsuario,
        [idRol],
        sesion.usuarioAuditoria,
        undefined
      )
    })

    it('Debería crear los roles de un usuario en una agencia', async () => {
      mockRolRepository.buscarPorNombresRoles.mockResolvedValue([
        { id: idRol, nombre: 'OPERADOR' },
      ])
      mockUsuarioRolRepository.listarPorIdUsuarioIdEntidad.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          idRol: TextService.generateUuid(),
          estado: 'ACTIVO',
        },
      ])

      await service.actualizarRolesUsuarioEnAgencia(rolesUsuarioAgencia, sesion)

      expect(mockUsuarioRolRepository.inactivar).toHaveBeenCalledWith(
        rolesUsuarioAgencia.idUsuario,
        [idRol],
        sesion.usuarioAuditoria,
        undefined
      )
    })
  })

  describe('buscarUsuarioPerfil', () => {
    it('Debería obtener la información relacionada con el usuario', async () => {
      const { id } = resUsuarioPerfil
      const idRol = TextService.generateUuid()
      mockRolRepository.obtenerEntidadPorUsuarioRol.mockResolvedValue({
        id: TextService.generateUuid(),
        idRol: idRol,
        rol: RolEnum.OPERADOR,
      })
      const usuario = await service.buscarUsuarioPerfil(id, idRol)

      expect(usuario).toBeDefined()
      expect(usuario).toHaveProperty('id')
      expect(usuario).toHaveProperty('persona')
      expect(usuario).toHaveProperty('roles')
    })

    it('Debería lanzar una excepción si el usuario no existe', async () => {
      const { id } = resUsuarioPerfil
      const idRol = TextService.generateUuid()
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue(null)

      await expect(() =>
        service.buscarUsuarioPerfil(id, idRol)
      ).rejects.toThrow(Messages.INVALID_USER)
    })

    it('Debería lanzar una excepción si no se encontró el rol padre', async () => {
      const { id } = resUsuarioPerfil
      const idRol = TextService.generateUuid()
      mockUsuarioRepository.buscarUsuarioRolPorId.mockResolvedValue({
        ...resUsuarioPerfil,
        id: id,
      })
      mockRolRepository.obtenerEntidadPorUsuarioRol.mockResolvedValue(null)

      await expect(() =>
        service.buscarUsuarioPerfil(id, idRol)
      ).rejects.toThrow(Messages.NOT_FOUND_ROLE)
    })
  })

  describe('obtenerPorId', () => {
    const idUsuario = TextService.generateUuid()

    it('Debería obtener usuario por id', async () => {
      mockUsuarioRepository.obtenerPorId.mockResolvedValue({
        ...resUsuarioPerfil,
        id: idUsuario,
      })
      const result = await service.obtenerPorId(idUsuario)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('persona')
    })

    it('Debería lanzar una excepción si el usuario no existe', async () => {
      mockUsuarioRepository.obtenerPorId.mockResolvedValue(null)

      await expect(() => service.obtenerPorId(idUsuario)).rejects.toThrow(
        NotFoundException
      )
      await expect(() => service.obtenerPorId(idUsuario)).rejects.toThrow(
        Messages.NOT_FOUND_USER
      )
    })
  })

  describe('buscarUsuarioPorCI', () => {
    it('Debería obtener usuario por nro documento', async () => {
      const { persona } = resUsuarioList
      mockUsuarioRepository.buscarUsuarioPorCI.mockResolvedValue({
        id: TextService.generateUuid(),
        persona,
      })
      const result = await service.buscarUsuarioPorCI(persona)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('persona')
    })
  })

  describe('actualizarContadorBloqueos', () => {
    it('Debería actualizar el contador de intentos de inicio de sesión', async () => {
      const idUsuario = TextService.generateUuid()
      const intentos = 1
      mockUsuarioRepository.actualizarContadorBloqueos.mockResolvedValue({
        ...resUsuarioList,
        id: idUsuario,
        intentos: intentos,
      })

      const result = await service.actualizarContadorBloqueos(
        idUsuario,
        intentos
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id', idUsuario)
    })
  })

  describe('actualizarDatosPersona', () => {
    it('Debería actualizar los datos de la persona', async () => {
      const persona = {
        nombres: 'JUAN',
        primerApellido: 'PEREZ',
        segundoApellido: 'PEREZ',
        nroDocumento: '12345678',
      }

      mockUsuarioRepository.actualizarDatosPersona.mockResolvedValue({
        affected: 1,
      })

      const result = await service.actualizarDatosPersona(persona)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })
  })

  describe('constrastarPersona', () => {
    it('Debería actualizar los datos de la persona si la persona es encontrada', async () => {
      const iop = TextService.generateUuid()
      mockSegipServices.contrastarUsuario.mockResolvedValue({
        finalizado: true,
        mensaje: 'Contrastado',
        iop,
      })
      mockPersonaRepository.buscarPersonaPorCI.mockResolvedValue(
        resUsuarioList.persona
      )

      const result = await service.constrastarPersona(
        resUsuarioList.persona,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado', true)
      expect(result).toHaveProperty('mensaje')
      expect(result).toHaveProperty('iop', iop)
    })

    it('Debería crear los datos de la persona si la persona no es encontrada', async () => {
      const iop = TextService.generateUuid()
      mockSegipServices.contrastarUsuario.mockResolvedValue({
        finalizado: true,
        mensaje: 'Contrastado',
        iop,
      })
      mockPersonaRepository.buscarPersonaPorCI.mockResolvedValue(null)

      const result = await service.constrastarPersona(
        resUsuarioList.persona,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado', true)
      expect(result).toHaveProperty('mensaje')
      expect(result).toHaveProperty('iop', iop)
    })
  })

  describe('activarUsuarioEntidad', () => {
    const idEntidad = TextService.generateUuid()
    const sesion = {
      idEntidad: idEntidad,
      idRol: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR,
    }
    const idUsuario = TextService.generateUuid()

    it('Debería activar el usuario', async () => {
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          estado: 'ACTIVO',
          idEntidad: idEntidad,
          idRol: TextService.generateUuid(),
        },
      ])

      mockEntidadRepository.buscarPorId.mockResolvedValue({
        id: idEntidad,
        estado: 'PUBLICADO',
      })

      mockUsuarioRolRepository.activarUsuarioEntidad.mockResolvedValue({
        affected: 1,
      })

      const result = await service.activarUsuarioEntidad(
        idUsuario,
        idEntidad,
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })

    it('Debería lanzar una excepción si la entidad es diferente a la del usuario', async () => {
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          estado: 'ACTIVO',
          idEntidad: TextService.generateUuid(),
          idRol: TextService.generateUuid(),
        },
      ])
      await expect(
        service.activarUsuarioEntidad(idUsuario, idEntidad, sesion)
      ).rejects.toThrow(Messages.NOT_FOUND_ENTITY)
    })

    it('Debería lanzar una excepción si el usuario no tiene roles', async () => {
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue(
        []
      )
      await expect(
        service.activarUsuarioEntidad(idUsuario, idEntidad, sesion)
      ).rejects.toThrow(Messages.INVALID_USER)
    })
  })

  describe('inactivarUsuarioEntidad', () => {
    const idEntidad = TextService.generateUuid()
    const sesion = {
      idEntidad: idEntidad,
      idRol: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR,
    }
    const idUsuario = TextService.generateUuid()
    it('Debería inactivar el usuario', async () => {
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          estado: 'ACTIVO',
          idEntidad: idEntidad,
          idRol: TextService.generateUuid(),
        },
      ])

      mockUsuarioRolRepository.inactivarUsuarioEntidad.mockResolvedValue({
        affected: 1,
      })

      const result = await service.inactivarUsuarioEntidad(
        idUsuario,
        idEntidad,
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })

    it('Debería lanzar una excepción si la entidad es diferente a la del usuario', async () => {
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          estado: 'ACTIVO',
          idEntidad: TextService.generateUuid(),
          idRol: TextService.generateUuid(),
        },
      ])
      await expect(
        service.inactivarUsuarioEntidad(idUsuario, idEntidad, sesion)
      ).rejects.toThrow(Messages.NOT_FOUND_ENTITY)
    })

    it('Debería lanzar una excepción si el usuario no tiene roles', async () => {
      mockUsuarioRolRepository.obtenerRolesEstadoPorUsuario.mockResolvedValue(
        []
      )
      await expect(
        service.inactivarUsuarioEntidad(idUsuario, idEntidad, sesion)
      ).rejects.toThrow(Messages.INVALID_USER)
    })
  })

  describe('obtenerUsuariosPorEntidades', () => {
    it('Debería obtener los usuarios por entidades', async () => {
      const idEntidades = [TextService.generateUuid()]

      mockUsuarioRepository.obtenerUsuariosPorEntidades.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          usuarioRol: [
            {
              id: TextService.generateUuid(),
              idEntidad: idEntidades[0],
              idRol: TextService.generateUuid(),
            },
          ],
        },
      ])

      const result = await service.obtenerUsuariosPorEntidades(idEntidades)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0].usuarioRol[0]).toHaveProperty(
        'idEntidad',
        idEntidades[0]
      )
    })
  })

  describe('obtenerUsuariosPorEntidad', () => {
    it('Debería obtener los usuarios por entidad', async () => {
      const idEntidad = TextService.generateUuid()

      mockUsuarioRepository.obtenerUsuariosPorEntidad.mockResolvedValue([
        {
          id: TextService.generateUuid(),
          usuarioRol: [
            {
              id: TextService.generateUuid(),
              idEntidad: idEntidad,
              idRol: TextService.generateUuid(),
            },
          ],
        },
      ])

      const result = await service.obtenerUsuariosPorEntidad(idEntidad)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result[0].usuarioRol[0]).toHaveProperty('idEntidad', idEntidad)
    })
  })

  describe('actualizarDatosBloqueo', () => {
    it('Debería actualizar los datos de bloqueo', async () => {
      mockUsuarioRepository.actualizarDatosBloqueo.mockResolvedValue({
        affected: 1,
      })

      const result = await service.actualizarDatosBloqueo(
        TextService.generateUuid(),
        TextService.generateUuid(),
        dayjs().toDate()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })
  })

  describe('obtenerRolActual', () => {
    const idRol = TextService.generateUuid()

    it('Debería lanzar excepción si no cuenta con roles', () => {
      expect(() => service.obtenerRolActual([], idRol)).toThrow(
        UnauthorizedException
      )
    })

    it('Debería lanzar excepción si cuenta con roles incorrectos', () => {
      const roles = [
        {
          rol: 'ADMINISTRADOR ENTIDAD',
          idRol: TextService.generateUuid(),
        },
      ]
      expect(() => service.obtenerRolActual(roles, idRol)).toThrow(
        Messages.INVALID_ROLE
      )
    })

    it('Debería obtener el rol actual con idRol', async () => {
      const roles = [
        {
          rol: 'ADMINISTRADOR ENTIDAD',
          idRol: idRol,
        },
      ]

      const result = await service.obtenerRolActual(roles, idRol)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('idRol', idRol)
      expect(result).toHaveProperty('rol', 'ADMINISTRADOR ENTIDAD')
    })

    it('Debería obtener el primer rol', async () => {
      const roles = [
        {
          rol: 'ADMINISTRADOR ENTIDAD',
          idRol: idRol,
        },
      ]

      const result = await service.obtenerRolActual(roles, undefined)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('idRol', idRol)
      expect(result).toHaveProperty('rol', 'ADMINISTRADOR ENTIDAD')
    })
  })

  describe('actualizarMultiple', () => {
    it('Debería actualizar usuario rol múltiples', async () => {
      mockUsuarioRepository.actualizarUsuarioRolMultiple.mockResolvedValue({
        affected: 1,
      })

      const result = await service.actualizarMultiple(
        [TextService.generateUuid()],
        resUsuarioList,
        TextService.generateUuid()
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })
  })

  describe('inactivarUsuarioAdministradorPlataforma', () => {
    const idEntidad = TextService.generateUuid()
    const sesion = {
      idEntidad: idEntidad,
      idRol: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR,
    }
    const idUsuario = TextService.generateUuid()

    it('Debería inactivar el usuario administrador de plataforma', async () => {
      mockUsuarioRolRepository.obtenerRolAdministradorPlataformaPorUsuario.mockResolvedValue(
        {
          id: TextService.generateUuid(),
          estado: 'ACTIVO',
          rol: RolEnum.ADMINISTRADOR_PLATAFORMA,
          idUsuario: TextService.generateUuid(),
        }
      )
      mockUsuarioRolRepository.inactivarUsuarioEntidad.mockResolvedValue({
        affected: 1,
      })

      const result = await service.inactivarUsuarioAdministradorPlataforma(
        idUsuario,
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })

    it('Debería validar que sea un administrador de plataforma', async () => {
      mockUsuarioRolRepository.obtenerRolAdministradorPlataformaPorUsuario.mockResolvedValue(
        null
      )
      await expect(
        service.inactivarUsuarioAdministradorPlataforma(idUsuario, sesion)
      ).rejects.toThrow(Messages.INVALID_USER)
    })
  })

  describe('activarUsuarioAdministradorPlataforma', () => {
    const idEntidad = TextService.generateUuid()
    const sesion = {
      idEntidad: idEntidad,
      idRol: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR,
    }
    const idUsuario = TextService.generateUuid()

    it('Debería activar el usuario administrador de plataforma', async () => {
      mockUsuarioRolRepository.obtenerRolAdministradorPlataformaPorUsuario.mockResolvedValue(
        {
          id: TextService.generateUuid(),
          estado: 'INACTIVO',
          rol: RolEnum.ADMINISTRADOR_PLATAFORMA,
          idUsuario: TextService.generateUuid(),
        }
      )
      mockUsuarioRolRepository.activarUsuarioEntidad.mockResolvedValue({
        affected: 1,
      })

      const result = await service.activarUsuarioAdministradorPlataforma(
        idUsuario,
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('affected', 1)
    })

    it('Debería validar que sea un administrador de plataforma', async () => {
      mockUsuarioRolRepository.obtenerRolAdministradorPlataformaPorUsuario.mockResolvedValue(
        null
      )
      await expect(
        service.activarUsuarioAdministradorPlataforma(idUsuario, sesion)
      ).rejects.toThrow(Messages.INVALID_USER)
    })
  })

  describe('obtenerUsuarioOperador', () => {
    const idEntidad = TextService.generateUuid()

    const sesion = {
      idEntidad: idEntidad,
      idRol: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR_UNIDAD,
    }
    it('Debería obtener el usuario operador con sesion de ADMINISTRADOR DE UNIDAD', async () => {
      mockEntidadArbolService.obtenerArbol.mockResolvedValue({
        obtenerRamaComoObjetos: jest.fn().mockReturnValue([{ id: idEntidad }]),
      })

      mockUsuarioRepository.obtenerUsuariosOperadoresPorEntidades.mockResolvedValue(
        [{ id: idEntidad }]
      )
      const result = await service.obtenerUsuarioOperador(sesion)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual([{ id: idEntidad }])
    })

    it('Debería obtener el usuario operador con sesion de SUPERVISOR', async () => {
      mockUsuarioRepository.obtenerUsuariosOperadoresPorEntidades.mockResolvedValue(
        [{ id: idEntidad }]
      )
      const result = await service.obtenerUsuarioOperador({
        ...sesion,
        nombreRol: RolEnum.SUPERVISOR,
      })

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual([{ id: idEntidad }])
    })

    it('Debería lanzar una excepción si no se encuentra el id de la entidad en la sesion', async () => {
      await expect(
        service.obtenerUsuarioOperador({ ...sesion, idEntidad: undefined })
      ).rejects.toThrow(Messages.NOT_FOUND_ENTITY)
    })

    it('Debería lanzar una excepción si rol no es ADMINISTRADOR DE UNIDAD o SUPERVISOR', async () => {
      await expect(
        service.obtenerUsuarioOperador({
          ...sesion,
          nombreRol: RolEnum.ADMINISTRADOR,
        })
      ).rejects.toThrow(Messages.EXCEPTION_UNAUTHORIZED)
    })
  })

  describe('crearUsuario', () => {
    const sesion = {
      idRol: TextService.generateUuid(),
      idEntidad: TextService.generateUuid(),
      usuarioAuditoria: TextService.generateUuid(),
      nombreRol: RolEnum.ADMINISTRADOR_UNIDAD,
    }
    const idRolSolicitante = TextService.generateUuid()
    const idRolOperador = TextService.generateUuid()

    const usuario = {
      id: TextService.generateUuid(),
      correoElectronico: 'correo@yopmail.com',
      iop: TextService.generateUuid(),
      roles: ['1'],
      idEntidad: 'ent1',
      idsGrupos: [TextService.generateUuid()],
    }

    it('Debería crear el usuario, con usuario ya existente', async () => {
      mockRolRepository.buscarPorIdsRoles.mockResolvedValue([
        {
          id: '1',
          rol: 'OPERADOR',
        },
      ])

      mockEntidadRepository.buscarPorId.mockResolvedValue({
        id: 'ent1',
        estado: 'PUBLICADO',
      })

      mockEntidadArbolService.esEntidadHijo.mockResolvedValue(true)
      mockIopServices.obtenerPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        metadata: { idPersona: TextService.generateUuid() },
      })

      mockPersonaService.buscarPersonaId.mockResolvedValue({
        nroDocumento: '12345678',
      })

      mockUsuarioRepository.buscarUsuarioPorCIEstado.mockResolvedValue({
        id: TextService.generateUuid(),
        usuarioRol: [
          {
            idRol: TextService.generateUuid(),
            idEntidad: 'ent1',
            estado: 'ACTIVO',
            rol: {
              id: TextService.generateUuid(),
              rol: RolEnum.SOLICITANTE,
            },
          },
        ],
      })

      mockUsuarioRolRepository.buscarUsuarioRegistrado.mockResolvedValue([
        {
          idRol: TextService.generateUuid(),
          idEntidad: 'ent1',
          estado: 'ACTIVO',
          rol: {
            id: TextService.generateUuid(),
            rol: RolEnum.SOLICITANTE,
          },
        },
      ])

      mockUsuarioRolRepository.obtenerRolesPorUsuario.mockResolvedValue([])

      const result = await service.crearUsuario(usuario, sesion)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
    })

    it('Debería crear el usuario, con usuario nuevo', async () => {
      mockRolRepository.buscarPorIdsRoles.mockResolvedValue([
        {
          id: idRolOperador,
          rol: 'OPERADOR',
        },
      ])

      mockEntidadRepository.buscarPorId.mockResolvedValue({
        id: 'ent1',
        estado: 'PUBLICADO',
      })

      mockRolRepository.buscarPorNombresRoles.mockResolvedValue([
        {
          id: idRolSolicitante,
          rol: RolEnum.SOLICITANTE,
        },
      ])

      mockIopServices.obtenerPorId.mockResolvedValue({
        id: TextService.generateUuid(),
        metadata: { idPersona: TextService.generateUuid() },
      })

      mockPersonaService.buscarPersonaId.mockResolvedValue({
        nroDocumento: '12345678',
      })

      mockUsuarioRepository.buscarUsuarioPorCIEstado.mockResolvedValue(null)
      mockUsuarioRepository.crear.mockResolvedValue({
        id: TextService.generateUuid(),
        estado: 'ACTIVO',
        correoElectronico: 'correo@yopmail.com',
      })

      const result = await service.crearUsuario(
        { ...usuario, roles: [idRolOperador] },
        sesion
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('estado', 'ACTIVO')
    })

    it('Debería lanzar una excepción si tienen asignado el rol de ADMINISTRADOR', async () => {
      const idRolAdministrador = TextService.generateUuid()
      mockUsuarioRepository.buscarUsuarioPorCIEstado.mockResolvedValue({
        id: TextService.generateUuid(),
      })

      mockUsuarioRolRepository.buscarUsuarioRegistrado.mockResolvedValue([
        {
          idRol: TextService.generateUuid(),
          idEntidad: TextService.generateUuid(),
          estado: 'ACTIVO',
          rol: {
            id: TextService.generateUuid(),
            rol: RolEnum.ADMINISTRADOR,
          },
        },
      ])

      await expect(
        service.crearUsuario(
          { ...usuario, roles: [idRolAdministrador] },
          sesion
        )
      ).rejects.toThrow(Messages.INVALID_ROLE_FOR_USER)
    })

    it('Debería lanzar una excepción si el usuario ya se encuentra registrado', async () => {
      const idRol = TextService.generateUuid()

      mockRolRepository.buscarPorNombresRoles.mockResolvedValue([
        {
          id: idRol,
          rol: RolEnum.SUPERVISOR,
        },
      ])

      mockUsuarioRepository.buscarUsuarioPorCIEstado.mockResolvedValue({
        id: TextService.generateUuid(),
        usuarioRol: [
          {
            idRol: idRol,
            idEntidad: TextService.generateUuid(),
            estado: 'ACTIVO',
            rol: {
              id: idRol,
              rol: RolEnum.SUPERVISOR,
            },
          },
        ],
      })

      mockUsuarioRolRepository.buscarUsuarioRegistrado.mockResolvedValue([
        {
          idRol: TextService.generateUuid(),
          idEntidad: TextService.generateUuid(),
          estado: 'ACTIVO',
          rol: {
            id: TextService.generateUuid(),
            rol: RolEnum.SUPERVISOR,
          },
        },
      ])

      await expect(
        service.crearUsuario({ ...usuario, roles: [idRol] }, sesion)
      ).rejects.toThrow(Messages.USER_ALREADY_REGISTERED)
    })
  })
})
