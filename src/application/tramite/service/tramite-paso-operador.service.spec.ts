import { Test, TestingModule } from '@nestjs/testing'
import { TramitePasoOperadorService } from './tramite-paso-operador.service'
import { TramitePasoOperadorRepository } from '../repository/tramite-paso-operador.repository'
import { NotFoundException } from '@nestjs/common'
import { TramitePasoOperadorEstado } from '../constants'

class RepoMock extends TramitePasoOperadorRepository {
  obtenerPorId = jest.fn()
  obtenerPorIdUsuarioRolActivo = jest.fn()
  crear = jest.fn()
  actualizar = jest.fn()

  // eslint-disable-next-line
  runTransaction = jest.fn(async (op: (em: any) => any) => op({} as any))
}

describe('TramitePasoOperadorService', () => {
  let service: TramitePasoOperadorService
  let repo: RepoMock

  beforeEach(async () => {
    repo = new RepoMock({} as any) // dataSource fake

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramitePasoOperadorService,
        { provide: TramitePasoOperadorRepository, useValue: repo },
      ],
    }).compile()

    service = module.get<TramitePasoOperadorService>(TramitePasoOperadorService)
    jest.clearAllMocks()
  })

  it('obtenerPorId: retorna el objeto si existe', async () => {
    const obj = { id: '1' }
    repo.obtenerPorId.mockResolvedValue(obj)
    const result = await service.obtenerPorId('1')
    expect(result).toBe(obj)

    expect(repo.obtenerPorId).toHaveBeenCalledWith('1', undefined)
  })

  it('obtenerPorId: lanza NotFoundException si no existe', async () => {
    repo.obtenerPorId.mockResolvedValue(null)
    await expect(service.obtenerPorId('1')).rejects.toThrow(NotFoundException)
  })

  it('obtenerPorIdUsuarioRolActivo: retorna el objeto si existe', async () => {
    const obj = { id: '2' }
    repo.obtenerPorIdUsuarioRolActivo.mockResolvedValue(obj)
    const result = await service.obtenerPorIdUsuarioRolActivo('2')
    expect(result).toBe(obj)
    expect(repo.obtenerPorIdUsuarioRolActivo).toHaveBeenCalledWith(
      '2',
      undefined
    )
  })

  it('obtenerPorIdUsuarioRolActivo: lanza NotFoundException si no existe', async () => {
    repo.obtenerPorIdUsuarioRolActivo.mockResolvedValue(null)
    await expect(service.obtenerPorIdUsuarioRolActivo('2')).rejects.toThrow(
      NotFoundException
    )
  })

  it('crear: llama al repositorio y retorna el resultado', async () => {
    const dto = { idUsuarioRol: '3' }
    const usuarioAuditoria = 'user'
    const created = { id: 'created' }
    repo.crear.mockResolvedValue(created)

    await repo.runTransaction(async (em) => {
      const result = await service.crear(dto as any, usuarioAuditoria, em)
      expect(result).toBe(created)
      expect(repo.crear).toHaveBeenCalledWith(dto, usuarioAuditoria, em)
    })
  })

  it('actualizarObservacionInactivar: inactiva y agrega observación', async () => {
    const tramitePasoOperadorActual = { id: '4' }
    repo.obtenerPorIdUsuarioRolActivo.mockResolvedValue(
      tramitePasoOperadorActual
    )
    repo.actualizar.mockResolvedValue({})

    await service.actualizarObservacionInactivar('4', 'obs', 'auditor')

    expect(repo.runTransaction).toHaveBeenCalled()

    expect(repo.obtenerPorIdUsuarioRolActivo).toHaveBeenCalledWith(
      '4',
      expect.any(Object)
    )
    expect(repo.actualizar).toHaveBeenCalledWith(
      '4',
      { observacion: 'obs', estado: TramitePasoOperadorEstado.INACTIVO },
      'auditor',
      expect.any(Object)
    )
  })

  it('activar: actualiza el estado y retorna el id', async () => {
    const tramitePasoOperador = { id: '5' }
    repo.obtenerPorId.mockResolvedValue(tramitePasoOperador)
    repo.actualizar.mockResolvedValue({})
    const estado = { estado: TramitePasoOperadorEstado.ACTIVO }
    const usuarioAuditoria = 'auditor'
    const result = await service.activar('5', estado as any, usuarioAuditoria)

    expect(repo.runTransaction).toHaveBeenCalled()
    expect(repo.obtenerPorId).toHaveBeenCalledWith('5', expect.any(Object))
    expect(repo.actualizar).toHaveBeenCalledWith(
      '5',
      estado,
      usuarioAuditoria,
      expect.any(Object)
    )
    expect(result).toEqual({ id: '5' })
  })

  it('inactivar: actualiza el estado y retorna el id', async () => {
    const tramitePasoOperador = { id: '6' }
    repo.obtenerPorId.mockResolvedValue(tramitePasoOperador)
    repo.actualizar.mockResolvedValue({})
    const estado = { estado: TramitePasoOperadorEstado.INACTIVO }
    const usuarioAuditoria = 'auditor'
    const result = await service.inactivar('6', estado as any, usuarioAuditoria)

    expect(repo.runTransaction).toHaveBeenCalled()
    expect(repo.obtenerPorId).toHaveBeenCalledWith('6', expect.any(Object))
    expect(repo.actualizar).toHaveBeenCalledWith(
      '6',
      estado,
      usuarioAuditoria,
      expect.any(Object)
    )
    expect(result).toEqual({ id: '6' })
  })
})
