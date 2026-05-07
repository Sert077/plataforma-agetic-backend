import { NodoTipo } from '@/application/flujo/constant'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { Test, TestingModule } from '@nestjs/testing'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramiteProductoService } from '../../tramite-producto.service'
import { PagoPasoStrategy } from './pago-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'

const nodoMock = new Nodo({
  nombre: 'Pagar trámite',
  tipo: NodoTipo.PPE,
  configuracion: {
    productos: [
      {
        codigo: 'P1',
        precio: 'XYZ.MNO.precio',
        dinamico: true,
        cantidad: 1,
        descripcion: 'Producto 1',
      },
      {
        codigo: 'P2',
        precio: 100,
        dinamico: false,
        cantidad: 2,
        descripcion: 'Producto 2',
      },
    ],
  },
})

describe('PagoPasoStrategy', () => {
  let service: PagoPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let mapperService: jest.Mocked<MapperService>
  let tramiteProductoService: jest.Mocked<TramiteProductoService>
  let usuarioRolRepository: jest.Mocked<UsuarioRolRepository>

  const nodoPago = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PagoPasoStrategy,
        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: TramiteProductoService,
          useValue: {
            crearProductos: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: UsuarioRolRepository,
          useValue: {
            obtenerPorIdUsuarioYrol: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {
            actualizar: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<PagoPasoStrategy>(PagoPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    mapperService = module.get(MapperService)
    tramiteProductoService = module.get(TramiteProductoService)
    usuarioRolRepository = module.get(UsuarioRolRepository)
  })

  describe('crearTramitePaso', () => {
    it('debería retornar un paso de trámite', async () => {
      const idNodo = '0003'
      const idTramiteCertificacion = '0002'
      const tramitePaso = new TramitePaso({
        id: idNodo,
        idTramiteCertificacion,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
      })
      tramitePasoService.crear.mockResolvedValue(tramitePaso)

      const result = await service.crearTramitePaso(
        idNodo,
        idTramiteCertificacion
      )

      expect(result).toEqual(tramitePaso)
    })
  })

  describe('ejecutarNodo', () => {
    it('debería retornar true si genero los productos para pago con exito', async () => {
      const usuarioRol = new UsuarioRol({
        id: 'ur0001',
        idRol: 'r0001',
      })
      usuarioRolRepository.obtenerPorIdUsuarioYrol.mockResolvedValue(usuarioRol)
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tp0001' })
      mapperService.obtenerDatosEntrada.mockResolvedValue({
        precios: {
          P1: 50,
          P2: 100,
        },
      })
      tramiteProductoService.crearProductos.mockResolvedValue([])

      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idUsuarioSolicitante: 'us0001',
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoPago,
        tramiteCertificacion
      )

      const productos = [
        {
          actividadEconomica: '620100',
          cantidad: 1,
          codigo: 'P1',
          descripcion: 'Producto 1',
          precioUnitario: 50,
          unidadMedida: 62,
        },
        {
          actividadEconomica: '620100',
          cantidad: 2,
          codigo: 'P2',
          descripcion: 'Producto 2',
          precioUnitario: 100,
          unidadMedida: 62,
        },
      ]
      expect(tramiteProductoService.crearProductos).toHaveBeenCalledWith(
        productos,
        idTramitePaso,
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })

  describe('obtenerIdNodoSiguiente', () => {
    it('debería retornar el id del nodo siguiente', async () => {
      const conexiones: Conexion[] = [
        new Conexion({
          id: '0005',
          destino: 'N005',
          tipo: 'NORMAL',
        }),
      ]
      const result = await service.obtenerIdNodoSiguiente(conexiones)

      expect(result).toEqual('N005')
    })
  })
})
