import { Test, TestingModule } from '@nestjs/testing'

import { TramitePasoRepository } from '../repository/tramite-paso.repository'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { FlujoRepository } from '@/application/flujo/repository'
import { TramiteRepository } from '../repository/tramite.repository'
import { EntidadRepository } from '@/application/entidad/repository'
import { NodoRepository } from '@/application/flujo/repository'
import { BitacoraTramiteRepository } from '../repository/bitacora-tramite.repository'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { TramiteArchivoService } from './tramite-archivo.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { ConfigService } from '@nestjs/config'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { AsignacionAgenciaService } from './asignacion-agencia.service'
import {
  ConflictException,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { TramitePasoService } from './tramite-paso.service'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'
import { Flujo, Nodo } from '@/application/flujo/entity'
import { Tramite } from '../entity/tramite.entity'
import {
  Cierre,
  Entidad,
  Formulario,
  Peticion,
} from '@/application/entidad/entity'
import { TramitePaso } from '../entity/tramite-paso.entity'
import { TramiteArchivo } from '../entity/tramite-archivo.entity'
import { SesionDto, SesionEntidadDto } from '@/common/dto/sesion.dto'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { NodoTipo } from '@/application/flujo/constant'
import { Rol } from '@/core/authorization/entity/rol.entity'
import { StatusBandejaTramitePaso } from '@/common/constants'

describe('TramitePasoService', () => {
  let service: TramitePasoService
  let tramitePasoRepository: any
  let usuarioRolRepository: any
  let tramiteCertificacionRepository: any
  let flujoRepository: any
  let tramiteRepository: any
  let entidadRepository: any
  let nodoRepository: any
  let bitacoraTramiteRepository: any
  let entidadArbolService: any
  let tramiteArchivoService: any
  let formularioService: any
  let nodoService: any
  let minioFileService: any
  let configService: any
  let peticionService: any
  let asignacionAgenciaService: any

  beforeEach(async () => {
    // Resetea mocks si quieres
    jest.clearAllMocks()

    // --- REPOS / SERVICES MOCKS ---
    tramitePasoRepository = {
      crear: jest.fn(),
      buscarPorId: jest.fn(),
      listar: jest.fn(),
      listarPorIdTramiteCertificacion: jest.fn(),
      obtenerPasoPorId: jest.fn(),
      actualizar: jest.fn(),
      listartPasosTypoCertificadoPorIdTramiteCertificacion: jest.fn(),
      obtenerTodosLosPasosPorIdTramiteCertificacionValidacion: jest.fn(),
      listartPasosPorIdTramiteCertificacion: jest.fn(),
      actualizarEstadoCustom: jest.fn(),
      runTransaction: jest.fn(), // será implementado abajo
      obtenerPasoPorIdCertificacionYIdNodo: jest.fn(),
      buscarPorCiteIdEntidad: jest.fn(),
      obtenerTodosLosPasosTramiteCertificacionValidacion: jest.fn(),
      obtenerCantidadPasosPorTipo: jest.fn(),
      obtenerProductosDeUnPaso: jest.fn(),
      obtenerPasoNodo: jest.fn(),
      dataSource: {
        getRepository: jest.fn().mockReturnValue({
          createQueryBuilder: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            leftJoin: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            orderBy: jest.fn().mockReturnThis(),
            getOne: jest.fn().mockResolvedValue({}),
            getMany: jest.fn().mockResolvedValue([]),
            update: jest.fn().mockReturnThis(),
            set: jest.fn().mockReturnThis(),
            getCount: jest.fn().mockResolvedValue(0),
          }),
          save: jest.fn().mockResolvedValue({ id: '123' }),
          update: jest.fn().mockResolvedValue(true),
        }),
        manager: { transaction: jest.fn() },
      },
    }

    // 👇 hace que pase `instanceof TramitePasoRepository` en el decorador
    Object.setPrototypeOf(
      tramitePasoRepository,
      TramitePasoRepository.prototype
    )
    // 👇 ejecuta la operación transaccional del decorador
    tramitePasoRepository.runTransaction.mockImplementation(
      // eslint-disable-next-line
      async (op: (em: any) => any) => op({} as any)
    )

    usuarioRolRepository = { obtenerPorIdUsuarioYrol: jest.fn() }
    tramiteCertificacionRepository = { buscarPorId: jest.fn() }
    flujoRepository = { buscarPorIdFlujo: jest.fn() }
    tramiteRepository = { buscarPorId: jest.fn() }
    entidadRepository = { buscarPorId: jest.fn() }
    nodoRepository = { buscarPorId: jest.fn() }

    bitacoraTramiteRepository = { crear: jest.fn() }

    entidadArbolService = {
      obtenerArbolEntidad: jest.fn(),
      obtenerEntidadRaiz: jest.fn(),
    }

    tramiteArchivoService = {
      crear: jest.fn(),
      EliminarArchivosDeRespaldoAnterioresDeUnPaso: jest.fn(),
      actualizar: jest.fn(),
      obtenerArchivosPorClaveYIdPaso: jest.fn(),
      obtenerFormDetallePDFPorIdTramitePaso: jest.fn(),
      obtenerFormDetallePorIdTramitePaso: jest.fn(),
      generarPdfFormularioGuardarMinIO: jest.fn(),
      obtenerArchivosTipoCertificadoPorIdPaso: jest.fn(),
    }

    formularioService = {
      obtenerFormularioPorId: jest.fn(),
      obtenerAtributosPorId: jest.fn(),
      obtenerFormularioPdf: jest.fn(),
    }

    nodoService = { buscarPorId: jest.fn() }

    minioFileService = {
      guardarArchivo: jest.fn(),
      obtenerArchivo: jest.fn(),
    }

    configService = { get: jest.fn() }
    peticionService = { obtenerPorId: jest.fn() }
    asignacionAgenciaService = { obtenerAsignaciones: jest.fn() }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramitePasoService,

        { provide: TramitePasoRepository, useValue: tramitePasoRepository },
        { provide: UsuarioRolRepository, useValue: usuarioRolRepository },
        {
          provide: TramiteCertificacionRepository,
          useValue: tramiteCertificacionRepository,
        },
        { provide: FlujoRepository, useValue: flujoRepository },
        { provide: TramiteRepository, useValue: tramiteRepository },
        { provide: EntidadRepository, useValue: entidadRepository },
        { provide: NodoRepository, useValue: nodoRepository },
        {
          provide: BitacoraTramiteRepository,
          useValue: bitacoraTramiteRepository,
        },
        { provide: EntidadArbolService, useValue: entidadArbolService },
        { provide: TramiteArchivoService, useValue: tramiteArchivoService },
        { provide: FormularioService, useValue: formularioService },
        { provide: NodoService, useValue: nodoService },
        { provide: FileMinIOService, useValue: minioFileService },
        { provide: ConfigService, useValue: configService },
        { provide: PeticionService, useValue: peticionService },
        {
          provide: AsignacionAgenciaService,
          useValue: asignacionAgenciaService,
        },
      ],
    }).compile()

    service = module.get<TramitePasoService>(TramitePasoService)
  })

  describe('crear', () => {
    it('debe crear un nuevo tramite paso', async () => {
      tramitePasoRepository.crear.mockResolvedValue({ id: '123' })
      const result = await service.crear({} as any, 'usuario')
      expect(result).toEqual({ id: '123' })
      expect(tramitePasoRepository.crear).toHaveBeenCalled()
    })
  })

  describe('listar', () => {
    it('debe listar los pasos de un tramite certificacion', async () => {
      tramitePasoRepository.listar.mockResolvedValue(['paso1', 'paso2'])
      const result = await service.listar('tramiteId')
      expect(result).toEqual(['paso1', 'paso2'])
    })
  })

  describe('listarPorIdTramiteCertificacion', () => {
    it('debería listar los pasos de un tramite certificacion', async () => {
      const pasos = [{ id: 'tp0001' }, { id: 'tp0001' }]
      tramitePasoRepository.listarPorIdTramiteCertificacion.mockResolvedValue(
        pasos
      )

      const result = await service.listarPorIdTramiteCertificacion('tc0001')
      expect(result).toEqual(pasos)
    })
  })

  describe('buscarPorId', () => {
    it('debe retornar el tramite paso por Id', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue({ id: 'id' })
      const result = await service.buscarPorId('tp0001')
      expect(result).toEqual({ id: 'id' })
    })
  })

  describe('obtenerPorId', () => {
    it('debe lanzar NotFoundException si no encuentra el tramite paso', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue(null)
      await expect(service.obtenerPorId('id')).rejects.toThrow(
        NotFoundException
      )
    })

    it('debe retornar el tramite paso si existe', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue({ id: 'id' })
      const result = await service.obtenerPorId('id')
      expect(result).toEqual({ id: 'id' })
    })
  })

  describe('actualizar', () => {
    it('debe actualizar el tramite paso y registrar en bitácora si estadoEditable existe', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue({
        id: 'id',
        metadata: {},
      })
      tramitePasoRepository.actualizar.mockResolvedValue(true)
      bitacoraTramiteRepository.crear.mockResolvedValue(true)
      const dto = { estadoEditable: 'EDITADO', metadata: { test: true } }
      const result = await service.actualizar('id', dto as any, 'usuario')
      expect(result).toEqual({ id: 'id' })
      expect(bitacoraTramiteRepository.crear).toHaveBeenCalled()
    })
  })

  describe('obtenerInfoTramiteCertificacion', () => {
    it('debería obtener la informacion de trámite certificación', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
      })
      const flujo = new Flujo({ id: 'f0001', nombre: 'Certificación' })
      const tramite = new Tramite({ id: 't0001' })
      const entidad = new Entidad({ id: 'e0001' })
      const cierre = new Cierre({ idDescendiente: 'e0001', idRaiz: 'e0001' })
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      flujoRepository.buscarPorIdFlujo.mockResolvedValue(flujo)
      tramiteRepository.buscarPorId.mockResolvedValue(tramite)
      entidadRepository.buscarPorId.mockResolvedValue(entidad)
      entidadArbolService.obtenerArbolEntidad.mockResolvedValue(cierre)

      const result = await service.obtenerInfoTramiteCertificacion('tc0001')
      expect(result).toEqual({
        tramiteCertificacion,
        tramite,
        flujo,
        entidad,
        idEntidadRaiz: cierre.idRaiz,
      })
    })

    it('debería lanzar una error si el trámite certificación no existe', async () => {
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.obtenerInfoTramiteCertificacion('tc0001')
      ).rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe('obtenerPasosCertificado', () => {
    it('debe listar los pasos de un trámite certificación', async () => {
      const pasos = [{ id: 'tp0001' }, { id: 'tp0002' }]
      tramitePasoRepository.listartPasosTypoCertificadoPorIdTramiteCertificacion.mockResolvedValue(
        pasos
      )
      const result = await service.obtenerPasosCertificado('tc0001')
      expect(result).toEqual(pasos)
    })
  })

  describe('obtenerPasosPorIdTramiteCertificacion', () => {
    it('debe listar los pasos de un trámite certificación', async () => {
      const pasos = [{ id: 'tp0001' }, { id: 'tp0002' }]
      tramitePasoRepository.listartPasosPorIdTramiteCertificacion.mockResolvedValue(
        pasos
      )
      const result =
        await service.obtenerPasosPorIdTramiteCertificacion('tc0001')
      expect(result).toEqual(pasos)
    })
  })

  describe('actualizarEstadoCustom', () => {
    it('debe lanzar PreconditionFailedException si no encuentra tramite paso en actualizarEstadoCustom', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue(null)
      await expect(
        service.actualizarEstadoCustom('id', { estadoCustom: 'X' })
      ).rejects.toThrow(PreconditionFailedException)
    })

    it('debe lanzar PreconditionFailedException si nodo no tiene configuración de estados', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue({ idNodo: 'nodoId' })
      nodoRepository.buscarPorId.mockResolvedValue({ configuracion: {} })
      await expect(
        service.actualizarEstadoCustom('id', { estadoCustom: 'X' })
      ).rejects.toThrow(PreconditionFailedException)
    })

    it('debe lanzar PreconditionFailedException si estadoCustom no pertenece a los estados configurados', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue({ idNodo: 'nodoId' })
      nodoRepository.buscarPorId.mockResolvedValue({
        configuracion: { estados: { entrada: 'A', salida: 'B', proceso: 'C' } },
      })
      await expect(
        service.actualizarEstadoCustom('id', { estadoCustom: 'Z' })
      ).rejects.toThrow(PreconditionFailedException)
    })

    it('debe actualizar el estado custom si es válido', async () => {
      tramitePasoRepository.buscarPorId.mockResolvedValue({ idNodo: 'nodoId' })
      nodoRepository.buscarPorId.mockResolvedValue({
        configuracion: { estados: { entrada: 'A', salida: 'B', proceso: 'C' } },
      })
      tramitePasoRepository.actualizarEstadoCustom.mockResolvedValue(true)
      await expect(
        service.actualizarEstadoCustom('id', { estadoCustom: 'A' })
      ).resolves.toBeUndefined()
    })
  })

  describe('guardarRespaldo', () => {
    it('debe guardar respaldo y llamar a minioFileService', async () => {
      tramiteArchivoService.crear.mockResolvedValue({ id: 'archivoId' })
      minioFileService.guardarArchivo.mockResolvedValue(true)
      const result = await service.guardarRespaldo(
        'entidad',
        'paso',
        'cert',
        'usuario',
        [{ buffer: Buffer.from('test') }] as any
      )
      expect(result).toEqual({ id: 'archivoId' })
      expect(minioFileService.guardarArchivo).toHaveBeenCalled()
    })
  })

  describe('guardarAdjuntosDePasoTramite', () => {
    it('debe lanzar NotFoundException si el paso no está relacionado con ningún trámite', async () => {
      service.obtenerPorId = jest
        .fn()
        .mockResolvedValue({ idTramiteCertificacion: null })
      await expect(
        service.guardarAdjuntosDePasoTramite(
          { usuarioAuditoria: 'user', nombreRol: 'ROL' } as any,
          'paso',
          []
        )
      ).rejects.toThrow(NotFoundException)
    })

    it('debe lanzar NotFoundException si el usuarioRol no existe', async () => {
      service.obtenerPorId = jest.fn().mockResolvedValue({
        idTramiteCertificacion: 'cert',
        idUsuarioRol: 'X',
      })
      service.obtenerInfoTramiteCertificacion = jest
        .fn()
        .mockResolvedValue({ idEntidadRaiz: 'entidad' })
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(null)
      await expect(
        service.guardarAdjuntosDePasoTramite(
          { usuarioAuditoria: 'user', nombreRol: 'ROL' } as any,
          'paso',
          []
        )
      ).rejects.toThrow(NotFoundException)
    })

    it('debe lanzar NotFoundException si el usuario no tiene permiso para modificar el paso', async () => {
      service.obtenerPorId = jest.fn().mockResolvedValue({
        idTramiteCertificacion: 'cert',
        idUsuarioRol: 'X',
      })
      service.obtenerInfoTramiteCertificacion = jest
        .fn()
        .mockResolvedValue({ idEntidadRaiz: 'entidad' })
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue({
        id: 'Y',
      })
      await expect(
        service.guardarAdjuntosDePasoTramite(
          { usuarioAuditoria: 'user', nombreRol: 'ROL' } as any,
          'paso',
          []
        )
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('obtenerArchivoPaso', () => {
    it('debería obtener el archivo de un paso de trámite en base64', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        idTramiteCertificacion: 'tc0001',
      })
      const tramiteArchivo = new TramiteArchivo({
        id: 'ta0001',
        tipo: 'application/pdf',
        nombre: 'test.pdf',
      })
      const fakeFile = {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('fake'),
      } as Express.Multer.File

      const spyObtenerPorId = jest
        .spyOn(service, 'obtenerPorId')
        .mockResolvedValue(tramitePaso)
      tramiteArchivoService.obtenerArchivosPorClaveYIdPaso.mockResolvedValue(
        tramiteArchivo
      )
      minioFileService.obtenerArchivo.mockResolvedValue(fakeFile.buffer)

      const result = await service.obtenerArchivoPaso(
        { usuarioAuditoria: 'u0001', nombreRol: 'OPERADOR' } as SesionDto,
        'ta0001',
        'tp0001'
      )

      expect(spyObtenerPorId).toHaveBeenCalled()
      expect(result).toEqual({
        originalname: tramiteArchivo.nombre,
        type: tramiteArchivo.tipo,
        typefile: 'pdf',
        base64: fakeFile.buffer.toString('base64'),
      })
    })
  })

  describe('generarCitePaso', () => {
    it('debería generar un CITE con la sigla y el codigo de formulario', async () => {
      const entidad = new Entidad({ id: 'e0001', sigla: 'MINEDU' })
      const formulario = { idEntidad: 'e0001' }
      entidadArbolService.obtenerEntidadRaiz.mockResolvedValue(entidad)
      formularioService.obtenerFormularioPorId.mockResolvedValue(formulario)
      tramitePasoRepository.buscarPorCiteIdEntidad.mockResolvedValue(null)

      const form = {
        cite: 'FORM110',
      }
      const result = await service.generarCitePaso('e0001', form, 'n0001')

      const citeEsperado = `${entidad.sigla}/${form.cite}/`
      expect(result).toContain(citeEsperado)
    })
  })

  describe('generarDocumentoPaso', () => {
    it('debería generar un PDF para un paso de trámite', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.FORM }),
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      const tramiteArchivo = {
        type: 'application/pdf',
        typefile: 'pdf',
        base64: 'base64',
        aprobado: true,
        firmado: true,
      }
      const spyValidacionAccesoAInformacion = jest
        .spyOn(service, 'validacionAccesoAInformacion')
        .mockResolvedValue({ tramitePaso, usuarioRol })
      tramiteArchivoService.obtenerFormDetallePDFPorIdTramitePaso.mockResolvedValue(
        tramiteArchivo
      )

      const session = { usuarioAuditoria: 'u0001' } as SesionEntidadDto
      const result = await service.generarDocumentoPaso('tp0001', session)

      expect(spyValidacionAccesoAInformacion).toHaveBeenCalled()
      expect(result).toEqual(tramiteArchivo)
    })

    it('debería lanzar un error si el paso no es de tipo FORMULARIO', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.IOP }),
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      jest
        .spyOn(service, 'validacionAccesoAInformacion')
        .mockResolvedValue({ tramitePaso, usuarioRol })

      const session = { usuarioAuditoria: 'u0001' } as SesionEntidadDto

      await expect(
        service.generarDocumentoPaso('tp0001', session)
      ).rejects.toBeInstanceOf(PreconditionFailedException)
    })
  })

  describe('validacionAccesoAInformacion', () => {
    it('debería lanzar un error se quiere obtener información de un paso que no le pertenece al SOLICITANTE', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        idUsuarioRol: 'ur0002',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        rol: new Rol({ id: 'r0001', rol: 'SOLICITANTE' }),
      })
      jest.spyOn(service, 'obtenerInfoPasoPorId').mockResolvedValue(tramitePaso)
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)

      const validarAcceso = () =>
        service.validacionAccesoAInformacion(
          'tp0001',
          { usuarioAuditoria: 'u0001', nombreRol: 'SOLICITANTE' } as SesionDto,
          true
        )

      await expect(validarAcceso()).rejects.toBeInstanceOf(
        PreconditionFailedException
      )
    })

    it('debería lanzar un error se quiere ejecutar una accion sobre un paso que no le pertenece al OPERADOR', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        idUsuarioRol: 'ur0002',
      })
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        rol: new Rol({ id: 'r0001', rol: 'OPERADOR' }),
      })
      jest.spyOn(service, 'obtenerInfoPasoPorId').mockResolvedValue(tramitePaso)
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)

      const validarAcceso = () =>
        service.validacionAccesoAInformacion(
          'tp0001',
          { usuarioAuditoria: 'u0001', nombreRol: 'OPERADOR' } as SesionDto,
          false
        )

      await expect(validarAcceso()).rejects.toBeInstanceOf(
        PreconditionFailedException
      )
    })
  })

  describe('generarFormularioSolicitudPdf', () => {
    it('debería retornar el PDF del formulario', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        idUsuarioRol: 'ur0002',
      })
      const nodo = new Nodo({
        id: 'n0001',
        idRecurso: 'f0001',
      })
      const detalleForm = {}
      const formulario = new Formulario({
        id: 'f0001',
        nombre: 'Formulario de prueba',
      })
      const formPdf = {
        type: 'application/pdf',
        typefile: 'pdf',
        base64: 'base64',
        originalname: 'Formulario.pdf',
      }
      jest.spyOn(service, 'obtenerPorId').mockResolvedValue(tramitePaso)
      nodoService.buscarPorId.mockResolvedValue(nodo)
      tramiteArchivoService.obtenerFormDetallePorIdTramitePaso.mockResolvedValue(
        detalleForm
      )
      formularioService.obtenerAtributosPorId.mockResolvedValue(formulario)
      formularioService.obtenerFormularioPdf.mockResolvedValue(formPdf)

      const infoTramite = {
        idTramitePasoActual: 'tp0001',
        tramite: { entidad: { id: 'e0001' } },
        tipo: 'PRODUCCION',
      }
      const result = await service.generarFormularioSolicitudPdf(infoTramite)

      expect(result).toEqual({
        formularioPdf: {
          base64: formPdf.base64,
          hash: '',
        },
        nombre: formulario.nombre,
      })
    })
  })

  describe('obtenerInfoPasoPorId', () => {
    it('debería obtener la información de un paso', async () => {
      tramitePasoRepository.obtenerPasoPorId.mockResolvedValue({ id: 'tp0001' })
      const result = await service.obtenerInfoPasoPorId('tp0001')
      expect(result).toEqual({ id: 'tp0001' })
    })
  })

  describe('obtenerProductosDeUnPaso', () => {
    it('debería obtener los productos de un paso', async () => {
      const tramitePaso = new TramitePaso({ id: 'tp0001' })
      jest.spyOn(service, 'obtenerInfoPasoPorId').mockResolvedValue(tramitePaso)
      tramitePasoRepository.obtenerProductosDeUnPaso.mockResolvedValue(
        tramitePaso
      )
      const result = await service.obtenerProductosDeUnPaso('tp0001')
      expect(result).toEqual(tramitePaso)
    })
  })

  describe('obtenerCertificadoPaso', () => {
    it('debería obtener el certificado de un paso', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idUsuarioSolicitante: 'u0001',
      })
      const certificado = {
        base64: 'base64',
        type: 'application/pdf',
        typefile: 'pdf',
        originalname: 'Certificado.pdf',
      }
      jest.spyOn(service, 'obtenerInfoPasoPorId').mockResolvedValue(tramitePaso)
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramiteArchivoService.obtenerArchivosTipoCertificadoPorIdPaso.mockResolvedValue(
        certificado
      )

      const sesion = { usuarioAuditoria: 'u0001' } as SesionEntidadDto
      const result = await service.obtenerCertificadoPaso('tp0001', sesion)

      expect(result).toEqual(certificado)
    })

    it('debería retornar un error si el paso no esta concluido', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
      })
      jest.spyOn(service, 'obtenerInfoPasoPorId').mockResolvedValue(tramitePaso)

      const sesion = { usuarioAuditoria: 'u0001' } as SesionEntidadDto

      await expect(
        service.obtenerCertificadoPaso('tp0001', sesion)
      ).rejects.toBeInstanceOf(PreconditionFailedException)
    })

    it('debería retornar un error si el paso no le corresponde al solicitante', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idUsuarioSolicitante: 'u0001',
      })
      jest.spyOn(service, 'obtenerInfoPasoPorId').mockResolvedValue(tramitePaso)
      tramiteCertificacionRepository.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )

      const sesion = { usuarioAuditoria: 'u0003' } as SesionEntidadDto

      await expect(
        service.obtenerCertificadoPaso('tp0001', sesion)
      ).rejects.toBeInstanceOf(PreconditionFailedException)
    })
  })

  describe('obtenerFormDetallePDFPorIdTramitePaso', () => {
    it('debería obtener el formulario de un paso', async () => {
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.FORM }),
      })
      const formulario = {
        base64: 'base64',
        type: 'application/pdf',
        typefile: 'pdf',
        originalname: 'Formulario.pdf',
        aprobado: true,
        firmado: true,
      }
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)
      tramitePasoRepository.obtenerPasoPorId.mockResolvedValue(tramitePaso)
      tramiteArchivoService.obtenerFormDetallePDFPorIdTramitePaso.mockResolvedValue(
        formulario
      )

      const sesion = { usuarioAuditoria: 'u0001' } as SesionEntidadDto
      const result = await service.obtenerFormDetallePDFPorIdTramitePaso(
        'tp0001',
        sesion
      )

      expect(result).toEqual(formulario)
    })

    it('debería retornar un error si el paso no es de tipo FORMULARIO', async () => {
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
      })
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.CERTIFICADO }),
      })

      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)
      tramitePasoRepository.obtenerPasoPorId.mockResolvedValue(tramitePaso)

      const sesion = { usuarioAuditoria: 'u0001' } as SesionEntidadDto

      await expect(
        service.obtenerFormDetallePDFPorIdTramitePaso('tp0001', sesion)
      ).rejects.toBeInstanceOf(ConflictException)
    })
  })

  describe('obtenerPasoNodo', () => {
    it('debería obtener el paso de un nodo', async () => {
      tramitePasoRepository.obtenerPasoNodo.mockResolvedValue({
        id: 'tp0001',
      })
      const result = await service.obtenerPasoNodo('n0001')
      expect(result).toEqual({ id: 'tp0001' })
    })
  })

  describe('obtenerPasoNodoRecursoPeticion', () => {
    it('debería obtener el paso de un nodo y su petición', async () => {
      const tramitePaso = new TramitePaso({ id: 'tp0001' })
      const nodo = new Nodo({ id: 'n0001' })
      const peticion = new Peticion({ id: 'p0001' })
      jest.spyOn(service, 'obtenerPorId').mockResolvedValue(tramitePaso)
      nodoService.buscarPorId.mockResolvedValue(nodo)
      peticionService.obtenerPorId.mockResolvedValue(peticion)

      const result = await service.obtenerPasoNodoRecursoPeticion('tp0001')
      expect(result).toEqual({ tramitePaso, nodo, peticion })
    })
  })

  describe('obtenerCantidadPasosPorTipo', () => {
    it('debería obtener la cantidad de pasos de un tramite certificacion', async () => {
      tramitePasoRepository.obtenerCantidadPasosPorTipo.mockResolvedValue(10)
      const result = await service.obtenerCantidadPasosPorTipo(
        'tc0001',
        NodoTipo.FORM
      )
      expect(result).toEqual(10)
    })
  })

  describe('obtenerMotivoAnulacion', () => {
    it('debe obtener el motivo de anulación de un paso', async () => {
      service.obtenerPorId = jest
        .fn()
        .mockResolvedValue({ metadata: { motivoAnulacion: 'Motivo' } })
      const result = await service.obtenerMotivoAnulacion('pasoId')
      expect(result).toEqual({ motivo: 'Motivo' })
    })
  })
})
