import { Test, TestingModule } from '@nestjs/testing'
import { UsuarioAsignadoService } from './usuario-asignado.service'
import { UsuarioAsignadoRepository } from '../repository'
import { UsuarioAsignadoEstado } from '../constant'

describe('UsuarioAsignadoService', () => {
  let service: UsuarioAsignadoService
  let usuarioAsignadoRepository: any

  beforeEach(async () => {
    usuarioAsignadoRepository = {
      obtenerPorIdAsignacionPermiso: jest.fn(),
      inactivar: jest.fn(),
      activar: jest.fn(),
      obtenerOrdenMax: jest.fn(),
      crear: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioAsignadoService,
        {
          provide: UsuarioAsignadoRepository,
          useValue: usuarioAsignadoRepository,
        },
      ],
    }).compile()

    service = module.get<UsuarioAsignadoService>(UsuarioAsignadoService)
  })

  describe('verificarUsuarioAsignado', () => {
    it('debe identificar usuarios a inactivar, activar y nuevos', () => {
      const usuariosAsignados = [
        { idUsuario: 'u1', estado: UsuarioAsignadoEstado.ACTIV0 },
        { idUsuario: 'u2', estado: UsuarioAsignadoEstado.INACTIV0 },
      ]
      const idsUsuarios = ['u2', 'u3'] // u1 se inactiva, u2 se activa, u3 es nuevo

      const result = service.verificarUsuarioAsignado(
        usuariosAsignados,
        idsUsuarios
      )

      expect(result).toEqual({
        inactivar: ['u1'],
        activar: ['u2'],
        nuevos: ['u3'],
      })
    })

    it('debe devolver arreglos vacíos si no hay cambios', () => {
      const usuariosAsignados = [
        { idUsuario: 'u1', estado: UsuarioAsignadoEstado.ACTIV0 },
      ]
      const idsUsuarios = ['u1']

      const result = service.verificarUsuarioAsignado(
        usuariosAsignados,
        idsUsuarios
      )

      expect(result).toEqual({
        inactivar: [],
        activar: [],
        nuevos: [],
      })
    })
  })

  describe('crear', () => {
    it('debe inactivar, activar y crear usuarios correctamente', async () => {
      usuarioAsignadoRepository.obtenerPorIdAsignacionPermiso.mockResolvedValue(
        [
          { idUsuario: 'u1', estado: UsuarioAsignadoEstado.ACTIV0 },
          { idUsuario: 'u2', estado: UsuarioAsignadoEstado.INACTIV0 },
        ]
      )
      usuarioAsignadoRepository.obtenerOrdenMax.mockResolvedValue(5)
      usuarioAsignadoRepository.inactivar.mockResolvedValue(true)
      usuarioAsignadoRepository.activar.mockResolvedValue(true)
      usuarioAsignadoRepository.crear.mockResolvedValue({ id: 'new' })

      const result = await service.crear('ap1', ['u2', 'u3'], 'auditor')

      expect(result).toEqual({
        inactivar: ['u1'],
        activar: ['u2'],
        nuevos: ['u3'],
      })
      expect(usuarioAsignadoRepository.inactivar).toHaveBeenCalledWith(
        'ap1',
        ['u1'],
        'auditor',
        undefined
      )
      expect(usuarioAsignadoRepository.activar).toHaveBeenCalledWith(
        'ap1',
        ['u2'],
        'auditor',
        undefined
      )
      expect(usuarioAsignadoRepository.crear).toHaveBeenCalledWith(
        { idAsignacionPermiso: 'ap1', idUsuario: 'u3', orden: 6 },
        'auditor',
        undefined
      )
    })

    it('no debe llamar inactivar/activar/crear si no hay cambios', async () => {
      usuarioAsignadoRepository.obtenerPorIdAsignacionPermiso.mockResolvedValue(
        [{ idUsuario: 'u1', estado: UsuarioAsignadoEstado.ACTIV0 }]
      )
      usuarioAsignadoRepository.obtenerOrdenMax.mockResolvedValue(1)

      const result = await service.crear('ap1', ['u1'], 'auditor')

      expect(result).toEqual({ inactivar: [], activar: [], nuevos: [] })
      expect(usuarioAsignadoRepository.inactivar).not.toHaveBeenCalled()
      expect(usuarioAsignadoRepository.activar).not.toHaveBeenCalled()
      expect(usuarioAsignadoRepository.crear).not.toHaveBeenCalled()
    })
  })
})
