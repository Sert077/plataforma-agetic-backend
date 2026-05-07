import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { TransferenciaService } from './transferencia.service'
import { FlujoService } from '../flujo.service'
import { NodoService } from '../nodo.service'
import { NodoTransferenciaFactory } from './nodo-transferencia.factory'
import { ConexionService } from '../conexion.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { AsignacionPermisoService } from '../asignacion-permiso.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { TransaccionManager } from '@/common/transacciones/transaccion-manager'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { TextService } from '@/common/lib/text.service'

const sesion = {
  idEntidad: 'ent1',
  usuarioAuditoria: 'user1',
  idRol: 'rol1',
  nombreRol: 'rol1',
}

jest.mock('./utils/archivo-ptc', () => ({
  crearArchivoPtc: jest.fn().mockResolvedValue(Buffer.from('mockFile')),
  obtenerFlujo: jest.fn().mockResolvedValue({
    flujo: {
      nodos: [],
      conexiones: [],
      recursos: {
        credenciales: [],
        peticiones: [],
        formularios: [],
        certificados: [],
        grupos: [],
        asignacionesPermisos: [],
        imagenes: [],
        logos: [],
      },
    },
    metadata: { nombre: 'Flujo Importado', descripcion: 'desc' },
  }),
}))

describe('TransferenciaService', () => {
  let service: TransferenciaService

  // mocks
  const flujoService = { buscarPorId: jest.fn(), crear: jest.fn() }
  const nodoService = { buscarPorIdFlujo: jest.fn(), crearNodo: jest.fn() }
  const conexionService = {
    obtenerConexionesDeUnNodo: jest.fn(),
    crearSinValidacion: jest.fn(),
  }
  const transferenciaFactory = { obtenerNodoTransferencia: jest.fn() }
  const peticionService = {
    obtenerPorCodigo: jest.fn(),
    crear: jest.fn(),
    publicar: jest.fn(),
  }
  const credencialService = {
    obtenerPorCodigo: jest.fn(),
    crear: jest.fn(),
    publicar: jest.fn(),
  }
  const formularioService = {
    obtenerPorCodigo: jest.fn(),
    crearFormulario: jest.fn(),
    publicar: jest.fn(),
    obtenerFormularioPorCite: jest.fn(),
  }
  const asignacionPermisoService = { crear: jest.fn() }
  const grupoService = { buscarPorId: jest.fn() }
  const transaccionManager = { run: jest.fn((cb) => cb({})) }
  const archivoService = {
    guardar: jest.fn(),
    obtenerLogoPorEntidad: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransferenciaService,
        { provide: FlujoService, useValue: flujoService },
        { provide: NodoService, useValue: nodoService },
        { provide: NodoTransferenciaFactory, useValue: transferenciaFactory },
        { provide: ConexionService, useValue: conexionService },
        { provide: PeticionService, useValue: peticionService },
        { provide: CredencialService, useValue: credencialService },
        { provide: FormularioService, useValue: formularioService },
        {
          provide: AsignacionPermisoService,
          useValue: asignacionPermisoService,
        },
        { provide: GrupoService, useValue: grupoService },
        { provide: TransaccionManager, useValue: transaccionManager },
        { provide: ArchivoService, useValue: archivoService },
      ],
    }).compile()

    service = module.get<TransferenciaService>(TransferenciaService)
  })

  describe('exportar', () => {
    it('debe exportar flujo con nodos y recursos', async () => {
      flujoService.buscarPorId.mockResolvedValue({
        nombre: 'f1',
        descripcion: 'desc',
      })
      nodoService.buscarPorIdFlujo.mockResolvedValue([
        { id: 'n1', tipo: 'formulario', asignacionesPermisos: [{ id: 'ap1' }] },
      ])
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue([])
      transferenciaFactory.obtenerNodoTransferencia.mockReturnValue({
        obtenerRecursos: jest
          .fn()
          .mockResolvedValue([{ tabla: 'formularios', datos: { id: 'f1' } }]),
      })

      const result = await service.exportar(
        'f1',
        { contrasena: Buffer.from('123').toString('base64'), nombre: 'flujo1' },
        'ent1'
      )

      expect(result.originalname).toBe('flujo1.ptc')
      expect(result.type).toBe('ptc/flow')
      expect(result.base64).toBeDefined()
      expect(
        transferenciaFactory.obtenerNodoTransferencia
      ).toHaveBeenCalledWith('formulario')
    })
  })

  describe('importar', () => {
    it('debe importar flujo con recursos y nodos', async () => {
      flujoService.crear.mockResolvedValue({ id: 'nuevo-flujo' })
      nodoService.crearNodo.mockResolvedValue({ id: 'n1' })
      archivoService.obtenerLogoPorEntidad.mockResolvedValue({ id: 'logo1' })

      // Mock obtenerFlujo to return at least one nodo to trigger crearNodo
      jest
        // eslint-disable-next-line
        .mocked(require('./utils/archivo-ptc').obtenerFlujo)
        .mockResolvedValue({
          flujo: {
            nodos: [{ id: 'n1', tipo: 'formulario', asignacionesPermisos: [] }],
            conexiones: [],
            recursos: {
              credenciales: [],
              peticiones: [],
              formularios: [],
              certificados: [],
              grupos: [],
              asignacionesPermisos: [],
              imagenes: [],
              logos: [],
            },
          },
          metadata: { nombre: 'Flujo Importado', descripcion: 'desc' },
        })

      transferenciaFactory.obtenerNodoTransferencia.mockReturnValue({
        actualizarReferencias: jest.fn(),
        obtenerRecursos: jest.fn().mockResolvedValue([]),
      })

      const result = await service.importar(
        {
          contrasena: Buffer.from('123').toString('base64'),
          idTramite: 't1',
          reasignacionesGrupos: [],
        },
        { originalname: 'f1.ptc' } as any,
        { idEntidad: 'ent1', usuarioAuditoria: 'user1' } as any
      )

      expect(result).toEqual({ id: 'nuevo-flujo' })
      expect(flujoService.crear).toHaveBeenCalled()
      expect(nodoService.crearNodo).toHaveBeenCalled()
    })

    it('debe importar flujo con recursos de nodo decisión', async () => {
      // Mock obtenerFlujo to return at least one nodo to trigger crearNodo
      jest
        // eslint-disable-next-line
        .mocked(require('./utils/archivo-ptc').obtenerFlujo)
        .mockResolvedValue({
          flujo: {
            nodos: [{ id: 'n1', tipo: 'formulario', asignacionesPermisos: [] }],
            conexiones: [{ id: 'c1', idNodo: 'n1', destino: 'n2' }],
            recursos: {
              credenciales: [
                {
                  id: 'c1',
                  nombre: 'credencial1',
                  descripcion: 'desc',
                },
                {
                  id: 'c2',
                  nombre: 'credencial2',
                  descripcion: 'desc',
                },
              ],
              peticiones: [
                {
                  id: 'p1',
                  codigo: 'p1',
                  encabezados: [
                    { clave: 'token', valor: 'token', dinamico: false },
                    { clave: 'token2', valor: 'token2', dinamico: true },
                  ],
                },
              ],
              formularios: [
                { id: 'f1', contenedor: { cuerpo: { componentes: [] } } },
              ],
              certificados: [
                { id: 'cer1', contenedor: { cuerpo: { componentes: [] } } },
              ],
              grupos: [],
              asignacionesPermisos: [{ id: 'ap1', idGrupo: 'g2' }],
              imagenes: [{ id: 'i1', originalname: 'imagen1', base64: 'iV' }],
              logos: [{ id: 'l1' }],
            },
          },
          metadata: { nombre: 'Flujo Importado', descripcion: 'desc' },
        })

      flujoService.crear.mockResolvedValue({ id: 'nuevo-flujo' })
      // Importar credenciales
      credencialService.obtenerPorCodigo.mockResolvedValueOnce(null)
      credencialService.crear.mockResolvedValue({ id: 'ce1' })
      credencialService.publicar.mockResolvedValue({ id: 'ce1' })
      // Importar peticiones
      peticionService.obtenerPorCodigo.mockResolvedValue(null)
      peticionService.crear.mockResolvedValue({ id: 'pe1' })
      peticionService.publicar.mockResolvedValue({ id: 'pe1' })
      // Importar imagenes
      archivoService.guardar.mockResolvedValue({ id: 'i1' })
      // Importar logos
      archivoService.obtenerLogoPorEntidad.mockResolvedValue({ id: 'l1' })
      // Importar formularios
      formularioService.obtenerPorCodigo.mockResolvedValueOnce(null)
      formularioService.obtenerFormularioPorCite.mockResolvedValueOnce(null)
      formularioService.crearFormulario.mockResolvedValue({ id: 'f1' })
      formularioService.publicar.mockResolvedValue({ id: 'f1' })
      // Importar nodos
      transferenciaFactory.obtenerNodoTransferencia.mockReturnValue({
        actualizarReferencias: jest.fn(),
      })
      nodoService.crearNodo.mockResolvedValue({ id: 'n1' })
      // Importar conexiones
      conexionService.crearSinValidacion.mockResolvedValue({ id: 'c1' })
      // importar asignaciones de permisos
      asignacionPermisoService.crear.mockResolvedValue({ id: 'ap1' })

      const result = await service.importar(
        {
          contrasena: Buffer.from('123').toString('base64'),
          idTramite: 't1',
          reasignacionesGrupos: [{ idGrupo: 'g1', idGrupoImportado: 'g2' }],
        },
        { originalname: 'f1.ptc' } as any,
        sesion
      )

      expect(result).toEqual({ id: 'nuevo-flujo' })
      expect(flujoService.crear).toHaveBeenCalled()
      expect(archivoService.guardar).toHaveBeenCalled()
      expect(formularioService.publicar).toHaveBeenCalled()
    })
  })

  describe('importarAsignacionesPermisos', () => {
    it('debe lanzar NotFoundException si no hay reasignacion de grupo', async () => {
      await expect(
        (service as any).importarAsignacionesPermisos(
          [{ idGrupo: 'g1', idNodo: 'n1', permisos: [], tipo: 'TIPO' }],
          [],
          {},
          { usuarioAuditoria: 'u1' },
          {}
        )
      ).rejects.toThrow(NotFoundException)
    })

    it('debe crear asignacion si existe reasignacion', async () => {
      grupoService.buscarPorId.mockResolvedValue({ id: 'g2' })
      await (service as any).importarAsignacionesPermisos(
        [{ idGrupo: 'g1', idNodo: 'n1', permisos: [], tipo: 'TIPO' }],
        [{ idGrupoImportado: 'g1', idGrupo: 'g2' }],
        { n1: 'nuevoNodo' },
        { usuarioAuditoria: 'u1' },
        {}
      )
      expect(asignacionPermisoService.crear).toHaveBeenCalled()
    })
  })

  describe('generarCite', () => {
    it('debe devolver cite original si no existe duplicado', async () => {
      formularioService.obtenerFormularioPorCite.mockResolvedValue(null)
      const result = await (service as any).generarCite('CITE-1', 'ent1')
      expect(result).toBe('CITE-1')
    })

    it('debe agregar sufijo si cite existe', async () => {
      formularioService.obtenerFormularioPorCite.mockResolvedValue({
        id: 'form1',
      })
      jest.spyOn(TextService, 'generateShortRandomText').mockReturnValue('XYZ')
      const result = await (service as any).generarCite('CITE-1', 'ent1')
      expect(result).toBe('CITE-1-XYZ')
    })
  })
})
