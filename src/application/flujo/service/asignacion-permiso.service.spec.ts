import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'

import { AsignacionPermisoService } from './asignacion-permiso.service'
import { AsignacionPermisoRepository } from '../repository'
import { UsuarioAsignadoService } from './usuario-asignado.service'
import { AsignacionPermisoEstado, TipoAsignacionPermisoEnum } from '../constant'
import { Messages } from '@/common/constants/response-messages'

// 👇 Mock del decorador para que no falle en pruebas
jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('AsignacionPermisoService', () => {
  let service: AsignacionPermisoService
  let asignacionPermisoRepository: any
  let usuarioAsignadoService: any

  beforeEach(async () => {
    asignacionPermisoRepository = {
      buscarConfiguracionPorIdNodo: jest.fn(),
      obtenerPermisosGrupoPorIdNodo: jest.fn(),
      obtenerUnoPorIdNodo: jest.fn(),
      obtenerAsignacionesPorIdNodo: jest.fn(),
      inactivar: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      obtenerAsignacionesAcitvosPorIdNodo: jest.fn(),
      inactivarPorIdNodo: jest.fn(),
    }

    usuarioAsignadoService = {
      crear: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsignacionPermisoService,
        {
          provide: AsignacionPermisoRepository,
          useValue: asignacionPermisoRepository,
        },
        { provide: UsuarioAsignadoService, useValue: usuarioAsignadoService },
      ],
    }).compile()

    service = module.get<AsignacionPermisoService>(AsignacionPermisoService)
  })

  it('obtenerPorIdNodo debe mapear usuarios asignados', async () => {
    asignacionPermisoRepository.buscarConfiguracionPorIdNodo.mockResolvedValue([
      {
        id: '1',
        usuariosAsignados: [
          {
            usuario: {
              id: 'u1',
              persona: {
                nombres: 'Juan',
                primerApellido: 'Perez',
                segundoApellido: 'Gomez',
              },
            },
          },
        ],
      },
    ])

    const result = await service.obtenerPorIdNodo('n1')
    expect(result[0].usuariosAsignados[0]).toEqual({
      idUsuario: 'u1',
      nombres: 'Juan',
      apellidos: 'Perez Gomez',
    })
  })

  it('obtenerPermisosGruposPorIdNodo debe retornar permisos', async () => {
    asignacionPermisoRepository.obtenerPermisosGrupoPorIdNodo.mockResolvedValue(
      { permiso: 'p1' }
    )
    const result = await service.obtenerPermisosGruposPorIdNodo('n1')
    expect(result).toEqual({ permiso: 'p1' })
  })

  it('obtenerPermisosGruposPorIdNodo debe lanzar NotFoundException si no existe', async () => {
    asignacionPermisoRepository.obtenerPermisosGrupoPorIdNodo.mockResolvedValue(
      null
    )
    await expect(service.obtenerPermisosGruposPorIdNodo('n1')).rejects.toThrow(
      new NotFoundException(Messages.EXCEPTION_NODO_PERMISOS)
    )
  })

  it('obtenerUnoPorIdNodo debe devolver asignacion', async () => {
    asignacionPermisoRepository.obtenerUnoPorIdNodo.mockResolvedValue({
      id: 'a1',
    })
    const result = await service.obtenerUnoPorIdNodo('n1')
    expect(result).toEqual({ id: 'a1' })
  })

  it('crear debe inactivar asignaciones activas y crear nueva si no hay del mismo tipo', async () => {
    asignacionPermisoRepository.obtenerAsignacionesPorIdNodo.mockResolvedValue([
      { id: 'a1', tipo: 'OTRO', estado: AsignacionPermisoEstado.ACTIV0 },
    ])
    asignacionPermisoRepository.crear.mockResolvedValue({ id: 'nuevo' })

    const dto = { idNodo: 'n1', tipo: TipoAsignacionPermisoEnum.TODOS }
    const result = await service.crear(dto as any, 'user')
    expect(asignacionPermisoRepository.inactivar).toHaveBeenCalled()
    expect(asignacionPermisoRepository.crear).toHaveBeenCalled()
    expect(result).toEqual({ idAsignacion: 'nuevo' })
  })

  it('crear debe actualizar asignacion si existe una activa del mismo tipo', async () => {
    asignacionPermisoRepository.obtenerAsignacionesPorIdNodo.mockResolvedValue([
      {
        id: 'a1',
        tipo: TipoAsignacionPermisoEnum.TODOS,
        estado: AsignacionPermisoEstado.ACTIV0,
      },
    ])
    asignacionPermisoRepository.actualizar.mockResolvedValue(true)

    const dto = { idNodo: 'n1', tipo: TipoAsignacionPermisoEnum.TODOS }
    const result = await service.crear(dto as any, 'user')
    expect(asignacionPermisoRepository.actualizar).toHaveBeenCalled()
    expect(result).toEqual({ idAsignacion: 'a1' })
  })

  it('crear debe activar asignacion si existe una inactiva del mismo tipo', async () => {
    asignacionPermisoRepository.obtenerAsignacionesPorIdNodo.mockResolvedValue([
      {
        id: 'a1',
        tipo: TipoAsignacionPermisoEnum.TODOS,
        estado: AsignacionPermisoEstado.INACTIV0,
      },
    ])
    asignacionPermisoRepository.actualizar.mockResolvedValue(true)

    const dto = { idNodo: 'n1', tipo: TipoAsignacionPermisoEnum.TODOS }
    const result = await service.crear(dto as any, 'user')
    expect(asignacionPermisoRepository.actualizar).toHaveBeenCalledWith(
      'a1',
      expect.objectContaining({ estado: AsignacionPermisoEstado.ACTIV0 }),
      'user',
      undefined
    )
    expect(result).toEqual({ idAsignacion: 'a1' })
  })

  it('crear debe asociar usuarios si el tipo es USUARIO', async () => {
    asignacionPermisoRepository.obtenerAsignacionesPorIdNodo.mockResolvedValue(
      []
    )
    asignacionPermisoRepository.crear.mockResolvedValue({ id: 'nuevo' })
    usuarioAsignadoService.crear.mockResolvedValue({
      idAsignacion: 'nuevo',
      usuarios: ['u1'],
    })

    const dto = {
      idNodo: 'n1',
      tipo: TipoAsignacionPermisoEnum.USUARIO,
      idUsuarios: ['u1'],
    }
    const result = await service.crear(dto as any, 'user')
    expect(usuarioAsignadoService.crear).toHaveBeenCalled()
    expect(result).toEqual({ idAsignacion: 'nuevo', usuarios: ['u1'] })
  })

  it('obtenerAsignacionPorIdNodo debe retornar asignaciones activas', async () => {
    asignacionPermisoRepository.obtenerAsignacionesAcitvosPorIdNodo.mockResolvedValue(
      ['a1']
    )
    const result = await service.obtenerAsignacionPorIdNodo('n1')
    expect(result).toEqual(['a1'])
  })

  it('inactivarPorIdNodo debe llamar a repositorio', async () => {
    asignacionPermisoRepository.inactivarPorIdNodo.mockResolvedValue(true)
    const result = await service.inactivarPorIdNodo('n1', 'user')
    expect(result).toBe(true)
    expect(asignacionPermisoRepository.inactivarPorIdNodo).toHaveBeenCalledWith(
      'n1',
      'user',
      undefined
    )
  })

  it('actualizar debe llamar a repositorio', async () => {
    asignacionPermisoRepository.actualizar.mockResolvedValue(true)
    const result = await service.actualizar(
      'a1',
      { tipo: 'GRUPO' } as any,
      'user'
    )
    expect(result).toBe(true)
    expect(asignacionPermisoRepository.actualizar).toHaveBeenCalledWith(
      'a1',
      { tipo: 'GRUPO' },
      'user',
      undefined
    )
  })
})
