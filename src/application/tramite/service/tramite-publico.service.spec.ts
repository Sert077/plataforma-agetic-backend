import { Test, TestingModule } from '@nestjs/testing'
import { TramiteRepository } from '../repository/tramite.repository'
import { EntidadRepository } from '@/application/entidad/repository'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { TramitePasoRepository } from '../repository/tramite-paso.repository'
import { TramiteArchivoService } from './tramite-archivo.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { MosparoService } from '@/core/mosparo/service/mosparo.service'
import { NotFoundException, PreconditionFailedException } from '@nestjs/common'
import { TramitePublicoService } from './tramite-publico.service'
import { DocumentoCiteDto } from '../dto/params-id.dto'

describe('TramitePublicoService', () => {
  let service: TramitePublicoService
  let tramiteRepository: any
  let entidadRepository: any
  let tramiteCertificacionRepository: any
  let tramitePasoRepository: any
  let tramiteArchivoService: any
  let entidadArbolService: any
  let mosparoServicio: any

  beforeEach(async () => {
    tramiteRepository = {
      buscarTramite: jest.fn(),
      listarDestacados: jest.fn(),
      obtenerCategoriasPorCatalogoTramite: jest.fn(),
      listarHabilitados: jest.fn(),
      totalTramitesPublicados: jest.fn(),
    }
    entidadRepository = {
      obtenerEntidadesCertificadoras: jest.fn(),
      obtenerCatalogoEntidadGobbo: jest.fn(),
      totalEntidadesCertificadoras: jest.fn(),
    }
    tramiteCertificacionRepository = {
      totalCertificacionesEmitidas: jest.fn(),
    }
    tramitePasoRepository = {
      obtenerPasoPorCiteCertificado: jest.fn(),
      obtenerPasoPorCiteCertificadoInfo: jest.fn(),
    }
    tramiteArchivoService = {
      obtenerArchivosTipoCertificadoPorIdPaso: jest.fn(),
      obtenerArchivoPorHash: jest.fn(),
    }
    entidadArbolService = {
      obtenerEntidadPadre: jest.fn(),
    }
    mosparoServicio = {
      mosparo: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramitePublicoService,
        { provide: TramiteRepository, useValue: tramiteRepository },
        { provide: EntidadRepository, useValue: entidadRepository },
        {
          provide: TramiteCertificacionRepository,
          useValue: tramiteCertificacionRepository,
        },
        { provide: TramitePasoRepository, useValue: tramitePasoRepository },
        { provide: TramiteArchivoService, useValue: tramiteArchivoService },
        { provide: EntidadArbolService, useValue: entidadArbolService },
        { provide: MosparoService, useValue: mosparoServicio },
      ],
    }).compile()

    service = module.get<TramitePublicoService>(TramitePublicoService)
  })

  it('debe buscar trámites y devolver el resultado formateado', async () => {
    tramiteRepository.buscarTramite.mockResolvedValue([
      {
        id: '1',
        nombre: 'Tramite',
        descripcion: 'desc',
        flujos: [{ id: 'f1' }],
      },
    ])
    const result = await service.buscarTramite({} as any)
    expect(result).toEqual([
      { id: '1', nombre: 'Tramite', descripcion: 'desc', idFlujo: 'f1' },
    ])
  })

  it('debe listar destacados y devolver el resultado formateado', async () => {
    tramiteRepository.listarDestacados.mockResolvedValue([
      {
        id: '1',
        nombre: 'Tramite',
        descripcion: 'desc',
        catalogoTramiteId: 'cat1',
        entidadOrigenSigla: 'sigla',
        cantidadCertificaciones: '2',
        idFlujo: 'f1',
        catalogoTramiteSlug: 'slug',
      },
    ])
    tramiteRepository.obtenerCategoriasPorCatalogoTramite.mockResolvedValue([
      { catalogoCategoria: { nombre: 'cat', icono: 'icon' } },
    ])
    const result = await service.listarDestacados()
    expect(result[0].id).toBe('1')
    expect(result[0].categorias[0].nombre).toBe('cat')
  })

  it('debe listar habilitados y devolver el resultado formateado', async () => {
    tramiteRepository.listarHabilitados.mockResolvedValue([
      [
        {
          id: '1',
          nombre: 'Tramite',
          descripcion: 'desc',
          catalogoTramiteId: 'cat1',
          entidadOrigenSigla: 'sigla',
          cantidadCertificaciones: '2',
          idFlujo: 'f1',
          catalogoTramiteSlug: 'slug',
          rectificacion: true,
        },
      ],
      1,
    ])
    tramiteRepository.obtenerCategoriasPorCatalogoTramite.mockResolvedValue([
      { catalogoCategoria: { nombre: 'cat', icono: 'icon' } },
    ])
    const [habilitados, cantidad] = await service.listarHabilitados({} as any)
    expect(habilitados[0].id).toBe('1')
    expect(cantidad).toBe(1)
  })

  it('debe listar entidades certificadoras y devolver el resultado formateado', async () => {
    entidadRepository.obtenerEntidadesCertificadoras.mockResolvedValue([
      {
        id: 'e1',
        nombre: 'Entidad',
        sigla: 'SIG',
        idEntidadGobBo: 'gob',
        cierresAncestros: [
          { descendiente: { nombre: 'desc', tramites: [1, 2] } },
        ],
      },
    ])
    entidadRepository.obtenerCatalogoEntidadGobbo.mockResolvedValue({
      logo: 'logo.png',
    })
    const result = await service.listarEntidadesCertificadoras()
    expect(result[0].id).toBe('e1')
    expect(result[0].logo).toBe('logo.png')
  })

  it('debe obtener estadísticas correctamente', async () => {
    entidadRepository.totalEntidadesCertificadoras.mockResolvedValue(5)
    tramiteRepository.totalTramitesPublicados.mockResolvedValue(10)
    tramiteCertificacionRepository.totalCertificacionesEmitidas.mockResolvedValue(
      20
    )
    const result = await service.obtenerEstadisticas()
    expect(result).toEqual({
      totalCertificaciones: 20,
      totalTramites: 10,
      totalEntidadesC: 5,
    })
  })

  it('debe obtener documento por cite correctamente', async () => {
    const datos: DocumentoCiteDto = {
      cite: 'CITE123',
      dataMosparo: {
        _mosparo_submitToken: 'token',
        _mosparo_validationToken: 'token',
      },
    }
    tramitePasoRepository.obtenerPasoPorCiteCertificado.mockResolvedValue({
      id: 'pasoId',
    })
    tramiteArchivoService.obtenerArchivosTipoCertificadoPorIdPaso.mockResolvedValue(
      'certificado'
    )
    const result = await service.obtenerDocumentoPorCite(datos)
    expect(result).toBe('certificado')
  })

  it('debe lanzar NotFoundException si no encuentra el paso por cite', async () => {
    const datos: DocumentoCiteDto = {
      cite: 'CITE123',
      dataMosparo: {
        _mosparo_submitToken: 'token',
        _mosparo_validationToken: 'token',
      },
    }
    tramitePasoRepository.obtenerPasoPorCiteCertificado.mockResolvedValue(null)
    await expect(service.obtenerDocumentoPorCite(datos)).rejects.toThrow(
      NotFoundException
    )
  })

  it('debe verificar certificado por cite correctamente', async () => {
    mosparoServicio.mosparo.mockResolvedValue(true)
    tramitePasoRepository.obtenerPasoPorCiteCertificadoInfo.mockResolvedValue({
      estadoEditable: 'VALIDO',
      fechaModificacion: new Date(),
      tramiteCertificacion: {
        tramite: { idEntidad: 'entidadId' },
        usuario: {
          persona: {
            nombres: 'Juan',
            primerApellido: 'Perez',
            segundoApellido: 'Lopez',
          },
        },
      },
      metadata: {
        vigencia: { fechaEmision: '2024-01-01', fechaExpiracion: '2024-12-31' },
      },
      cite: 'CITE123',
    })
    entidadArbolService.obtenerEntidadPadre.mockResolvedValue({
      nombre: 'EntidadPadre',
    })
    const result = await service.verificarCertificadoPorCite({
      cite: 'CITE123',
      dataMosparo: {},
    } as any)
    expect(result.entidadEmisora).toBe('EntidadPadre')
    expect(result.solicitante).toBe('Juan Perez Lopez')
    expect(result.cite).toBe('CITE123')
  })

  it('debe lanzar NotFoundException si no encuentra el paso en verificarCertificadoPorCite', async () => {
    mosparoServicio.mosparo.mockResolvedValue(true)
    tramitePasoRepository.obtenerPasoPorCiteCertificadoInfo.mockResolvedValue(
      null
    )
    await expect(
      service.verificarCertificadoPorCite({
        cite: 'CITE123',
        dataMosparo: {},
      } as any)
    ).rejects.toThrow(NotFoundException)
  })

  it('debe lanzar PreconditionFailedException si el certificado está anulado', async () => {
    mosparoServicio.mosparo.mockResolvedValue(true)
    tramitePasoRepository.obtenerPasoPorCiteCertificadoInfo.mockResolvedValue({
      estadoEditable: 'CERTIFICADO_ANULADO',
      fechaModificacion: new Date(),
      tramiteCertificacion: {
        tramite: { idEntidad: 'entidadId' },
        usuario: {
          persona: {
            nombres: 'Juan',
            primerApellido: 'Perez',
            segundoApellido: 'Lopez',
          },
        },
      },
      cite: 'CITE123',
    })
    await expect(
      service.verificarCertificadoPorCite({
        cite: 'CITE123',
        dataMosparo: {},
      } as any)
    ).rejects.toThrow(PreconditionFailedException)
  })

  it('debe verificar certificado por cite PDF correctamente', async () => {
    mosparoServicio.mosparo.mockResolvedValue(true)
    const file = { buffer: Buffer.from('test') }
    const archivoMock = {
      entidad: { nombre: 'Entidad' },
      tramitePaso: {
        metadata: {
          vigencia: {
            fechaEmision: '2024-01-01',
            fechaExpiracion: '2024-12-31',
          },
        },
        cite: 'CITE123',
      },
      tramiteCertificacion: {
        usuario: {
          persona: {
            nombres: 'Juan',
            primerApellido: 'Perez',
            segundoApellido: 'Lopez',
          },
        },
      },
    }
    service['TextService'] = { hashing: jest.fn().mockResolvedValue('hash123') }
    tramiteArchivoService.obtenerArchivoPorHash.mockResolvedValue(archivoMock)
    const result = await service.verificarCertificadoPorCitePdf(
      file as any,
      {} as any
    )
    expect(result.entidadEmisora).toBe('Entidad')
    expect(result.solicitante).toBe('Juan Perez Lopez')
    expect(result.cite).toBe('CITE123')
  })

  it('debe lanzar NotFoundException si no encuentra el archivo por hash en verificarCertificadoPorCitePdf', async () => {
    mosparoServicio.mosparo.mockResolvedValue(true)
    service['TextService'] = { hashing: jest.fn().mockResolvedValue('hash123') }
    tramiteArchivoService.obtenerArchivoPorHash.mockResolvedValue(null)
    await expect(
      service.verificarCertificadoPorCitePdf(
        { buffer: Buffer.from('test') } as any,
        {} as any
      )
    ).rejects.toThrow(NotFoundException)
  })
})
