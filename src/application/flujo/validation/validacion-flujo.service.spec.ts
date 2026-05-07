import { Test, TestingModule } from '@nestjs/testing'
import { ValidacionFlujoService } from './validacion-flujo.service'
import { NodoService } from '../service/nodo.service'
import { ConexionService } from '../service/conexion.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { MainVisitor } from './visitor/main.visitor'
import { NotFoundException } from '@nestjs/common'
import { Messages } from '@/common/constants/response-messages'
import { NodoTipo } from '../constant'
import { Nodo } from '../entity/nodo.entity'
import { NodoGrafo } from './util/nodo-grafo'

describe('ValidacionFlujoService', () => {
  let service: ValidacionFlujoService
  let nodoService: jest.Mocked<NodoService>
  let conexionService: jest.Mocked<ConexionService>
  let formularioService: jest.Mocked<FormularioService>
  let mainVisitor: jest.Mocked<MainVisitor>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ValidacionFlujoService,
        { provide: NodoService, useValue: { buscarPorIdFlujo: jest.fn() } },
        {
          provide: ConexionService,
          useValue: { obtenerConexionesPorIds: jest.fn() },
        },
        { provide: FormularioService, useValue: { buscarPorID: jest.fn() } },
        { provide: MainVisitor, useValue: { visit: jest.fn() } },
      ],
    }).compile()

    service = module.get(ValidacionFlujoService)
    nodoService = module.get(NodoService)
    conexionService = module.get(ConexionService)
    formularioService = module.get(FormularioService)
    mainVisitor = module.get(MainVisitor)
  })

  describe('validarFlujo', () => {
    it('debe lanzar NotFoundException si no hay nodos', async () => {
      nodoService.buscarPorIdFlujo.mockResolvedValueOnce([])
      await expect(service.validarFlujo('f1')).rejects.toThrow(
        new NotFoundException(Messages.NODES_REQUIRED)
      )
    })

    it('debe lanzar NotFoundException si conexión apunta a nodo inexistente', async () => {
      nodoService.buscarPorIdFlujo.mockResolvedValueOnce([
        { id: 'n1', tipo: NodoTipo.INICIO } as any,
      ])
      conexionService.obtenerConexionesPorIds.mockResolvedValueOnce([
        { idNodo: 'n1', destino: 'nX' } as any,
      ])

      await expect(service.validarFlujo('f1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_NODE)
      )
    })

    it('debe devolver errores si falta nodo inicio o fin', async () => {
      nodoService.buscarPorIdFlujo.mockResolvedValueOnce([
        { id: 'n1', tipo: 'OTRO', codigo: 'C1' } as any,
      ])
      conexionService.obtenerConexionesPorIds.mockResolvedValueOnce([])

      const result = await service.validarFlujo('f1')
      expect(
        result.some((r) => r.errores.includes(Messages.INIT_NODE_REQUIRED))
      ).toBe(true)
      expect(
        result.some((r) => r.errores.includes(Messages.END_NODE_REQUIRED))
      ).toBe(true)
    })

    it('debe llamar a mainVisitor desde nodo inicio', async () => {
      const nodoInicio = {
        id: 'n1',
        tipo: NodoTipo.INICIO,
        codigo: 'C1',
      } as any
      const nodoFin = { id: 'n2', tipo: NodoTipo.FIN, codigo: 'C2' } as any

      nodoService.buscarPorIdFlujo.mockResolvedValueOnce([nodoInicio, nodoFin])
      conexionService.obtenerConexionesPorIds.mockResolvedValueOnce([])

      const spy = jest
        .spyOn(NodoGrafo.prototype, 'accept')
        .mockResolvedValueOnce(undefined)

      await service.validarFlujo('f1')

      expect(spy).toHaveBeenCalledWith(
        mainVisitor,
        expect.anything(),
        expect.anything(),
        undefined
      )
    })

    it('debe agregar error si un nodo está aislado', async () => {
      const nodoInicio = {
        id: 'n1',
        tipo: NodoTipo.INICIO,
        codigo: 'C1',
      } as any
      nodoService.buscarPorIdFlujo.mockResolvedValueOnce([nodoInicio])
      conexionService.obtenerConexionesPorIds.mockResolvedValueOnce([])

      jest
        .spyOn(NodoGrafo.prototype, 'accept')
        // eslint-disable-next-line
        .mockImplementation(async (_v, _e, ctx) => {
          ctx.visitados.push('otro')
        })

      const result = await service.validarFlujo('f1')
      expect(
        result.some((r) => r.errores.includes(Messages.NODE_ISOLATED))
      ).toBe(true)
    })
  })

  describe('obtenerRecursoNodo', () => {
    it('debe devolver formulario si el nodo es de tipo FORM y tiene idRecurso', async () => {
      const nodo = { tipo: NodoTipo.FORM, idRecurso: 'r1' } as Nodo
      formularioService.buscarPorID.mockResolvedValueOnce({ id: 'r1' } as any)

      const result = await service.obtenerRecursoNodo(nodo)
      expect(result).toEqual({ id: 'r1' })
    })

    it('debe devolver null si no es FORM o no tiene recurso', async () => {
      const nodo = { tipo: 'OTRO' } as Nodo
      const result = await service.obtenerRecursoNodo(nodo)
      expect(result).toBeNull()
    })
  })

  describe('obtenerCodigosFlujo', () => {
    it('debe devolver códigos con metadata si nodo es FORM', () => {
      const nodo = { tipo: NodoTipo.FORM, codigo: 'C1', idRecurso: 'r1' } as any
      const recurso = { metadata: { nombresObjetos: ['a', 'b'] } }
      const nodoGrafo = new NodoGrafo(nodo, recurso)

      const result = service.obtenerCodigosFlujo([nodoGrafo])
      expect(result).toEqual({ C1: ['a', 'b'] })
    })

    it('debe devolver códigos vacíos si no es FORM', () => {
      const nodo = { tipo: 'OTRO', codigo: 'C2' } as any
      const nodoGrafo = new NodoGrafo(nodo, null)

      const result = service.obtenerCodigosFlujo([nodoGrafo])
      expect(result).toEqual({ C2: [] })
    })
  })
})
