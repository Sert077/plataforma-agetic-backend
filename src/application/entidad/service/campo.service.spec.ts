import { Test, TestingModule } from '@nestjs/testing'

import { CampoRepository } from '../repository'
import { FormularioService } from './formulario.service'
import { ArchivoService } from './archivo.service'
import { PreconditionFailedException } from '@nestjs/common'
import { TipoCampo } from '../constants'
import { CampoService } from './campo.service'

describe('CampoService', () => {
  let service: CampoService
  let campoRespository: any
  let formularioService: any
  let archivoService: any

  beforeEach(async () => {
    campoRespository = {
      buscarPorId: jest.fn(),
      listar: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
    }
    formularioService = {
      buscarPorID: jest.fn(),
    }
    archivoService = {
      obtenerLogoPorEntidad: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampoService,
        { provide: CampoRepository, useValue: campoRespository },
        { provide: FormularioService, useValue: formularioService },
        { provide: ArchivoService, useValue: archivoService },
      ],
    }).compile()

    service = module.get<CampoService>(CampoService)
  })

  it('debe buscar campo por id correctamente', async () => {
    campoRespository.buscarPorId.mockResolvedValue({ id: 'campo1' })
    const result = await service.buscarPorId('campo1')
    expect(result).toEqual({ id: 'campo1' })
  })

  it('debe lanzar PreconditionFailedException si no encuentra campo por id', async () => {
    campoRespository.buscarPorId.mockResolvedValue(null)
    await expect(service.buscarPorId('campo1')).rejects.toThrow(
      PreconditionFailedException
    )
  })

  it('debe listar campos y asignar logo si existe', async () => {
    formularioService.buscarPorID.mockResolvedValue({ tipo: 'TIPO' })
    const campos = [
      { tipo: TipoCampo.LOGO, datos: {} },
      { tipo: 'TEXTO', datos: {} },
    ]
    campoRespository.listar.mockResolvedValue(campos)
    archivoService.obtenerLogoPorEntidad.mockResolvedValue({ id: 'logo1' })
    const result = await service.listar('form1', 'ent1')
    expect(result[0].datos.valorDefecto).toBe('logo1')
    expect(result.length).toBe(2)
  })

  it('debe listar campos y no asignar logo si no existe', async () => {
    formularioService.buscarPorID.mockResolvedValue({ tipo: 'TIPO' })
    const campos = [
      { tipo: TipoCampo.LOGO, datos: {} },
      { tipo: 'TEXTO', datos: {} },
    ]
    campoRespository.listar.mockResolvedValue(campos)
    archivoService.obtenerLogoPorEntidad.mockRejectedValue(new Error('No logo'))
    const result = await service.listar('form1', 'ent1')
    expect(result[0].datos.valorDefecto).toBeUndefined()
    expect(result.length).toBe(2)
  })

  it('debe crear campo correctamente', async () => {
    campoRespository.crear.mockResolvedValue({ id: 'campo1' })
    const result = await service.crear({ descripcion: 'campo' } as any, 'user')
    expect(result).toEqual({ id: 'campo1' })
    expect(campoRespository.crear).toHaveBeenCalled()
  })

  it('debe actualizar campo correctamente', async () => {
    service.buscarPorId = jest.fn().mockResolvedValue({ id: 'campo1' })
    campoRespository.actualizar.mockResolvedValue(true)
    const result = await service.actualizar(
      'campo1',
      { descripcion: 'nueva descripcion' },
      'user'
    )
    expect(result).toEqual({ id: 'campo1' })
    expect(campoRespository.actualizar).toHaveBeenCalled()
  })
})
