import { NodoTipo, ConexionTipo } from '../constant'
import { Messages } from '@/common/constants/response-messages'
import { PreconditionFailedException } from '@nestjs/common'
import { Grafo } from './grafo'

describe('Grafo', () => {
  const nodosBase = [
    { id: 'n1', tipo: NodoTipo.INICIO, camino: '' },
    { id: 'n2', tipo: NodoTipo.FORM, camino: '' },
    { id: 'n3', tipo: NodoTipo.MENSAJERIA, camino: '' },
    { id: 'n4', tipo: NodoTipo.FIN, camino: '' },
  ]

  it('debe construir el grafo correctamente', () => {
    const conexiones = [
      { origen: 'n1', destino: 'n2', tipo: ConexionTipo.CONTINUAR },
    ]
    const grafo = new Grafo(nodosBase, conexiones)

    const nodo = grafo.obtenerNodoPorId('n2')
    expect(nodo?.obtenerIdNodo()).toBe('n2')
    expect(nodo?.obtenerTipo()).toBe(NodoTipo.FORM)
  })

  it('debe lanzar error si conexion apunta a nodo inexistente', () => {
    const conexiones = [
      { origen: 'n1', destino: 'x99', tipo: ConexionTipo.CONTINUAR },
    ]
    expect(() => new Grafo(nodosBase, conexiones)).toThrow(
      Messages.NOT_FOUND_NODE_GRAPH
    )
  })

  describe('validarConexion', () => {
    let grafo: Grafo
    beforeEach(() => {
      const conexiones = [
        { origen: 'n1', destino: 'n2', tipo: ConexionTipo.CONTINUAR },
      ]
      grafo = new Grafo(nodosBase, conexiones)
    })

    it('debe lanzar error si nodos no existen', () => {
      expect(() =>
        grafo.validarConexion('x1', 'x2', ConexionTipo.CONTINUAR)
      ).toThrow(Messages.NOT_FOUND_NODE_GRAPH)
    })

    it('debe lanzar error si no existe camino hacia inicio', () => {
      // creamos un grafo sin conexiones
      const grafo2 = new Grafo(
        [
          { id: 'a1', tipo: NodoTipo.FORM, camino: '' },
          { id: 'a2', tipo: NodoTipo.FORM, camino: '' },
        ],
        []
      )
      expect(() =>
        grafo2.validarConexion('a1', 'a2', ConexionTipo.CONTINUAR)
      ).toThrow(PreconditionFailedException)
    })

    it('debe permitir una conexion válida de INICIO a FORM', () => {
      // Creamos un grafo donde 'n2' no tiene una conexión CONTINUAR previa
      const conexiones: any[] = []
      const grafoNuevo = new Grafo(nodosBase, conexiones)
      const result = grafoNuevo.validarConexion(
        'n1',
        'n2',
        ConexionTipo.CONTINUAR
      )
      expect(result).toBe(true)
    })

    it('debe lanzar error si INICIO conecta a tipo no permitido', () => {
      const conexiones = [
        { origen: 'n1', destino: 'n3', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodosBase, conexiones)
      expect(() =>
        grafo2.validarConexion('n1', 'n3', ConexionTipo.CONTINUAR)
      ).toThrow(PreconditionFailedException)
    })

    it('debe lanzar error si DECISION conecta a FIN', () => {
      const nodos = [
        { id: 'd1', tipo: NodoTipo.DECISION, camino: '' },
        { id: 'f1', tipo: NodoTipo.FIN, camino: '' },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'd1', tipo: ConexionTipo.CONTINUAR },
        { origen: 'd1', destino: 'f1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('d1', 'f1', ConexionTipo.CONTINUAR)
      ).toThrow(PreconditionFailedException)
    })

    it('debe lanzar error si OBSERVAR no conecta a un nodo atrás', () => {
      const nodos = [
        { id: 'iop1', tipo: NodoTipo.IOP, camino: '' },
        { id: 'form1', tipo: NodoTipo.FORM, camino: '' },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'iop1', tipo: ConexionTipo.CONTINUAR },
        { origen: 'iop1', destino: 'form1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('form1', 'form1', ConexionTipo.OBSERVAR)
      ).toThrow('Observar solo puede ir hacia atrás')
    })

    it('debe lanzar error si OBSERVAR no conecta a un nodo atrás de tipo permitido', () => {
      const nodos = [
        { id: 'iop1', tipo: NodoTipo.IOP, camino: '' },
        { id: 'form1', tipo: NodoTipo.FORM, camino: '' },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'iop1', tipo: ConexionTipo.CONTINUAR },
        { origen: 'iop1', destino: 'form1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('form1', 'iop1', ConexionTipo.OBSERVAR)
      ).toThrow('Observar solo puede ir a formulario o mensajeria hacia atrás')
    })

    it('debe lanzar error si camino OBSERVAR no conecta a un formulario atrás', () => {
      const nodos = [
        { id: 'form2', tipo: NodoTipo.IOP, camino: '' },
        { id: 'form1', tipo: NodoTipo.FORM, camino: ConexionTipo.OBSERVAR },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'form1', tipo: '' },
        { origen: 'form1', destino: 'form2', tipo: '' },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('form1', 'form2', ConexionTipo.CONTINUAR)
      ).toThrow('Desde camino observar solo puede ir hacia formulario atrás')
    })

    it('debe lanzar error si RECHAZAR no conecta a un nodo mensajería o fin', () => {
      const nodos = [
        { id: 'iop1', tipo: NodoTipo.IOP, camino: '' },
        { id: 'form1', tipo: NodoTipo.FORM, camino: '' },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'iop1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('iop1', 'form1', ConexionTipo.RECHAZAR)
      ).toThrow('Rechazar solo puede ir a mensajería o fin')
    })

    it('debe lanzar error si camino RECHAZAR no conecta a un nodo mensajería o fin', () => {
      const nodos = [
        { id: 'form2', tipo: NodoTipo.IOP, camino: '' },
        { id: 'form1', tipo: NodoTipo.FORM, camino: ConexionTipo.RECHAZAR },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'form1', tipo: '' },
        { origen: 'form1', destino: 'form2', tipo: '' },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('form1', 'form2', ConexionTipo.CONTINUAR)
      ).toThrow('Desde camino rechazar solo puede ir a mensajería o fin')
    })

    it('debe lanzar error si camino CONTINUAR conecta hacia atrás', () => {
      const nodos = [
        { id: 'form1', tipo: NodoTipo.FORM, camino: ConexionTipo.CONTINUAR },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: ConexionTipo.CONTINUAR },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'form1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('form1', 'i1', ConexionTipo.CONTINUAR)
      ).toThrow(
        'Continuar no puede ir hacia atrás excepto si el camino es Observar o Rechazar'
      )
    })

    it('debe lanzar error si DERIVADOR conecta con FIN', () => {
      const nodos = [
        {
          id: 'der1',
          tipo: NodoTipo.DERIVADOR,
          camino: ConexionTipo.CONTINUAR,
        },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: ConexionTipo.CONTINUAR },
        { id: 'f1', tipo: NodoTipo.FIN, camino: ConexionTipo.CONTINUAR },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'der1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('der1', 'f1', ConexionTipo.CONTINUAR)
      ).toThrow('Derivador no puede conectarse a fin')
    })

    it('debe lanzar error si DERIVADOR conecta con FIN', () => {
      const nodos = [
        {
          id: 'der1',
          tipo: NodoTipo.DERIVADOR,
          camino: ConexionTipo.CONTINUAR,
        },
        { id: 'i1', tipo: NodoTipo.INICIO, camino: ConexionTipo.CONTINUAR },
        { id: 'iop1', tipo: NodoTipo.IOP, camino: ConexionTipo.CONTINUAR },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'iop1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo2 = new Grafo(nodos, conexiones)
      expect(() =>
        grafo2.validarConexion('iop1', 'der1', ConexionTipo.CONTINUAR)
      ).toThrow(`Derivador solo puede tener como origen a un formulario`)
    })
  })

  describe('obtenerIdsNodosPosterioresPorCamino', () => {
    it('debe devolver nodos conectados por camino', () => {
      const nodos = [
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
        { id: 'f1', tipo: NodoTipo.FORM, camino: ConexionTipo.OBSERVAR },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'f1', tipo: ConexionTipo.OBSERVAR },
      ]
      const grafo = new Grafo(nodos, conexiones)

      const ids = grafo.obtenerIdsNodosPosterioresPorCamino(
        'i1',
        ConexionTipo.OBSERVAR
      )
      expect(ids).toContain('i1')
      expect(ids).toContain('f1')
    })

    it('debe lanzar error si nodo no existe', () => {
      const grafo = new Grafo(nodosBase, [])
      expect(() =>
        grafo.obtenerIdsNodosPosterioresPorCamino('x99', ConexionTipo.CONTINUAR)
      ).toThrow(PreconditionFailedException)
    })
  })

  describe('verificarNodosPosterioresPermitidos', () => {
    it('debe lanzar error si encuentra nodo no permitido', () => {
      const nodos = [
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
        { id: 'f1', tipo: NodoTipo.FORM, camino: '' },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'f1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo = new Grafo(nodos, conexiones)

      expect(() =>
        grafo.verificarNodosPosterioresPermitidos('i1', '', [
          NodoTipo.MENSAJERIA,
        ])
      ).toThrow(PreconditionFailedException)
    })
  })

  describe('obtenerIdsNodosPosterioresHastaNodoFinal', () => {
    it('debe devolver nodos hasta el final válido', () => {
      const nodos = [
        { id: 'i1', tipo: NodoTipo.INICIO, camino: '' },
        { id: 'f1', tipo: NodoTipo.FORM, camino: ConexionTipo.CONTINUAR },
      ]
      const conexiones = [
        { origen: 'i1', destino: 'f1', tipo: ConexionTipo.CONTINUAR },
      ]
      const grafo = new Grafo(nodos, conexiones)

      const ids = grafo.obtenerIdsNodosPosterioresHastaNodoFinal(
        'i1',
        ConexionTipo.CONTINUAR,
        false
      )
      expect(ids).toContain('i1')
      expect(ids).toContain('f1')
    })

    it('debe lanzar error si no se encuentra el nodo inicial', () => {
      const nodos = [
        { id: 'f1', tipo: NodoTipo.FORM, camino: ConexionTipo.CONTINUAR },
      ]
      const conexiones = []
      const grafo = new Grafo(nodos, conexiones)

      expect(() =>
        grafo.obtenerIdsNodosPosterioresHastaNodoFinal(
          'i1',
          ConexionTipo.CONTINUAR,
          false
        )
      ).toThrow(Messages.NOT_FOUND_NODE_GRAPH)
    })
  })
})
