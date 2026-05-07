import { Test, TestingModule } from '@nestjs/testing'
import { TramiteEntidadRepository } from '../repository/tramite-entidad.repository'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { NotFoundException, BadRequestException } from '@nestjs/common'
import { TramiteEntidadEstado } from '../constants'
import { AsignacionAgenciaService } from './asignacion-agencia.service'

describe('AsignacionAgenciaService', () => {
  let service: AsignacionAgenciaService
  let tramiteEntidadRepository: any
  let entidadService: any

  beforeEach(async () => {
    tramiteEntidadRepository = {
      crearMultiple: jest.fn(),
      obtenerPorIdTramiteCertificacion: jest.fn(),
      actualizar: jest.fn(),
      obtenerPorId: jest.fn(),
    }
    entidadService = {
      obtenerEntidad: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsignacionAgenciaService,
        {
          provide: TramiteEntidadRepository,
          useValue: tramiteEntidadRepository,
        },
        { provide: EntidadService, useValue: entidadService },
      ],
    }).compile()

    service = module.get<AsignacionAgenciaService>(AsignacionAgenciaService)
  })

  it('debe asignar agencias correctamente', async () => {
    entidadService.obtenerEntidad.mockResolvedValue(true)
    tramiteEntidadRepository.crearMultiple.mockResolvedValue(['asignacion1'])
    const dto = {
      idTramiteCertificacion: 'tramite1',
      idAgencias: ['ent1', 'ent2'],
    }
    const result = await service.asignar(dto, 'usuario')
    expect(entidadService.obtenerEntidad).toHaveBeenCalledTimes(2)
    expect(tramiteEntidadRepository.crearMultiple).toHaveBeenCalled()
    expect(result).toEqual(['asignacion1'])
  })

  it('debe obtener asignaciones por idTramiteCertificacion', async () => {
    tramiteEntidadRepository.obtenerPorIdTramiteCertificacion.mockResolvedValue(
      ['asig']
    )
    const result = await service.obtenerAsignaciones('tramite1')
    expect(result).toEqual(['asig'])
    expect(
      tramiteEntidadRepository.obtenerPorIdTramiteCertificacion
    ).toHaveBeenCalledWith('tramite1', undefined)
  })

  it('debe desasignar agencias correctamente', async () => {
    service.obtenerPorId = jest.fn().mockResolvedValue({ id: 'id' })
    tramiteEntidadRepository.actualizar.mockResolvedValue({
      id: 'id',
      estado: TramiteEntidadEstado.INACTIVO,
      affected: 1,
    })
    const result = await service.desasignar(['id1', 'id2'])
    expect(service.obtenerPorId).toHaveBeenCalledTimes(2)
    expect(tramiteEntidadRepository.actualizar).toHaveBeenCalledTimes(2)
    expect(result[0].affected).toBe(1)
  })

  it('debe lanzar NotFoundException si no encuentra tramiteEntidad en obtenerPorId', async () => {
    tramiteEntidadRepository.obtenerPorId.mockResolvedValue(null)
    await expect(service.obtenerPorId('id')).rejects.toThrow(NotFoundException)
  })

  it('debe retornar tramiteEntidad si existe en obtenerPorId', async () => {
    tramiteEntidadRepository.obtenerPorId.mockResolvedValue({ id: 'id' })
    const result = await service.obtenerPorId('id')
    expect(result).toEqual({ id: 'id' })
  })

  it('debe validar asignación correctamente cuando hay agencias y es válido', () => {
    const tramiteCertificacion = { tramite: { idEntidad: 'ent1' } }
    const agencias = [{ idEntidad: 'ent1' }]
    const session = { idEntidad: 'ent1' }
    expect(() =>
      service.validarAsignacion(
        tramiteCertificacion as any,
        agencias as any,
        session as any
      )
    ).not.toThrow()
  })

  it('debe lanzar BadRequestException si la agencia no es válida', () => {
    const tramiteCertificacion = { tramite: { idEntidad: 'ent1' } }
    const agencias = [{ idEntidad: 'ent2' }]
    const session = { idEntidad: 'ent3' }
    expect(() =>
      service.validarAsignacion(
        tramiteCertificacion as any,
        agencias as any,
        session as any
      )
    ).toThrow(BadRequestException)
  })

  it('debe validar asignación correctamente cuando no hay agencias y es válido', () => {
    const tramiteCertificacion = { tramite: { idEntidad: 'ent1' } }
    const agencias: any[] = []
    const session = { idEntidad: 'ent1' }
    expect(() =>
      service.validarAsignacion(
        tramiteCertificacion as any,
        agencias,
        session as any
      )
    ).not.toThrow()
  })

  it('debe lanzar BadRequestException si no hay agencias y no es válido', () => {
    const tramiteCertificacion = { tramite: { idEntidad: 'ent1' } }
    const agencias: any[] = []
    const session = { idEntidad: 'ent2' }
    expect(() =>
      service.validarAsignacion(
        tramiteCertificacion as any,
        agencias,
        session as any
      )
    ).toThrow(BadRequestException)
  })
})
