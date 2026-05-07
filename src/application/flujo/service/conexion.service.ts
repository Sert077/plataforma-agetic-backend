import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { ActualizarConexionDto, CrearConexionDto } from '../dto/conexion.dto'
import {
  ConexionTipo,
  ConexionEstado,
  NodoTipo,
  FlujoEstado,
} from '../constant'
import { Messages } from '@/common/constants/response-messages'
import { Nodo } from '../entity/nodo.entity'
import { BaseService } from '@/common/base'
import { Grafo } from './grafo'
import {
  ConexionRepository,
  FlujoRepository,
  NodoRepository,
} from '../repository'

@Injectable()
export class ConexionService extends BaseService {
  constructor(
    @Inject() private readonly conexionRepository: ConexionRepository,
    @Inject() private readonly nodoRepository: NodoRepository,
    @Inject() private readonly flujoRepository: FlujoRepository
  ) {
    super()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    const conexion = await this.conexionRepository.buscarPorId(id, transaccion)
    if (!conexion) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    return conexion
  }

  async crear(
    idNodo: string,
    conexionDto: CrearConexionDto,
    usuarioAuditoria: string
  ) {
    const op = async (transaccion: EntityManager) => {
      const nodoOrigen = await this.nodoRepository.buscarPorId(
        idNodo,
        transaccion
      )
      if (!nodoOrigen) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
      const nodoDestino = await this.nodoRepository.buscarPorId(
        conexionDto?.destino,
        transaccion
      )
      if (!nodoDestino)
        throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
      // Verificar si se puede editar o no por el estado
      await this.verificarFlujoEditable(nodoOrigen.idFlujo, transaccion)
      // Validacion no se puede conectar consigo mismo
      if (nodoOrigen.id === nodoDestino.id)
        throw new NotFoundException(Messages.EXCEPTION_CONEXION_MISMO_NODO)

      const grafo = await this.armarGrafo(nodoOrigen.idFlujo, transaccion)
      await grafo.validarConexion(
        nodoOrigen.id,
        nodoDestino.id,
        conexionDto?.tipo
      )

      const conexion = await this.conexionRepository.crear(
        { ...conexionDto, idNodo },
        usuarioAuditoria,
        transaccion
      )

      let camino
      if (conexionDto.tipo === ConexionTipo.CONTINUAR)
        camino = ConexionTipo.CONTINUAR

      if (
        conexionDto.tipo === ConexionTipo.RECHAZAR ||
        nodoOrigen.camino === ConexionTipo.RECHAZAR
      )
        camino = ConexionTipo.RECHAZAR

      if (
        conexionDto.tipo === ConexionTipo.OBSERVAR ||
        nodoOrigen.camino === ConexionTipo.OBSERVAR
      ) {
        camino = ConexionTipo.OBSERVAR
        if (nodoDestino.tipo === NodoTipo.FORM) camino = nodoDestino.camino
      }

      const tipo = conexionDto.tipo
      const destinoNuloContinuar =
        !nodoDestino.camino || nodoDestino.camino === ConexionTipo.CONTINUAR

      const esContinuar = tipo === ConexionTipo.CONTINUAR
      const esRechazar = tipo === ConexionTipo.RECHAZAR
      const esObservar = tipo === ConexionTipo.OBSERVAR

      const caminoEsContinuar = camino === ConexionTipo.CONTINUAR
      const caminoEsRechazar = camino === ConexionTipo.RECHAZAR
      const caminoEsObservar = camino === ConexionTipo.OBSERVAR

      const caminoRechazoContinuar =
        (esContinuar && caminoEsContinuar && !nodoDestino.camino) ||
        (esRechazar &&
          caminoEsRechazar &&
          (destinoNuloContinuar ||
            nodoDestino.camino === ConexionTipo.OBSERVAR)) ||
        (esContinuar && caminoEsRechazar)

      const caminoObservar =
        (esObservar && caminoEsObservar) || (esContinuar && caminoEsObservar)

      let ids
      if (caminoRechazoContinuar) {
        ids = await grafo.obtenerIdsNodosPosterioresHastaNodoFinal(
          nodoDestino.id,
          nodoDestino.camino,
          true
        )
      } else if (caminoObservar) {
        ids = await grafo.obtenerIdsNodosPosterioresHastaNodoFinal(
          nodoDestino.id,
          nodoDestino.camino,
          false
        )
      } else {
        ids = await grafo.obtenerIdsNodosPosterioresHastaNodoFinal(
          nodoDestino.id,
          'OBSERVAR',
          false
        )
      }

      await this.nodoRepository.actualizarIds(
        ids,
        { camino },
        usuarioAuditoria,
        transaccion
      )
      return { id: conexion.id }
    }
    return await this.nodoRepository.runTransaction(op)
  }

  async clonar(
    idNodo: string,
    conexionDto: CrearConexionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const conexion = await this.conexionRepository.crear(
      { ...conexionDto, idNodo },
      usuarioAuditoria,
      transaccion
    )
    return { id: conexion.id }
  }

  async validarConexionesOrigen(
    idNodo: string,
    tipo: string,
    cantidad: number,
    transaccion?: EntityManager
  ) {
    const conexionesAll = await this.conexionRepository.obtenerConexiones(
      idNodo,
      transaccion
    )
    if (!conexionesAll.length) return
    const conexionesOrigen = conexionesAll.filter(
      (conex) => conex.idNodo === idNodo
    )
    if (conexionesOrigen.length > cantidad - 1)
      throw new NotFoundException(
        `${tipo} ${Messages.EXCEPTION_CONEXION_CANTIDAD_ORIGEN}`
      )
    return
  }

  async validarConexionesFlujoInicio(
    nodoOrigen: Nodo,
    transaccion?: EntityManager
  ) {
    const conexiones = await this.conexionRepository.obtenerConexiones(
      nodoOrigen.id,
      transaccion
    )
    for (const conexion of conexiones) {
      const { idNodo: nodoConectado } = conexion
      if (nodoConectado !== nodoOrigen.id) {
        const nodo = await this.nodoRepository.buscarPorId(
          nodoConectado,
          transaccion
        )
        if (!nodo) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
        if (nodo?.tipo === NodoTipo.INICIO) {
          return true
        } else {
          const valido = await this.validarConexionesFlujoInicio(
            nodo,
            transaccion
          )
          if (valido) return true
        }
      }
    }
    return false
  }

  @TransaccionOpcional(NodoRepository)
  async inactivar(
    id: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const conexion = await this.buscarPorId(id, transaccion)
    await this.verificarFlujoEditable(conexion.nodo.idFlujo, transaccion)

    const destino = await this.nodoRepository.buscarPorId(
      conexion.destino,
      transaccion
    )
    if (!destino) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)

    const origen = await this.nodoRepository.buscarPorId(
      conexion.idNodo,
      transaccion
    )
    if (!origen) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)

    const conexionDto = new ActualizarConexionDto()
    conexionDto.estado = ConexionEstado.INACTIVE
    await this.conexionRepository.actualizar(
      id,
      conexionDto,
      usuarioAuditoria,
      transaccion
    )

    // El nodo origen no tiene conexiones se elimina camino
    const conexionesOrigen = await this.conexionRepository.obtenerConexiones(
      conexion.idNodo,
      transaccion
    )

    if (conexionesOrigen.length === 0 && origen.tipo !== 'inicio') {
      await this.nodoRepository.actualizar(
        conexion.idNodo,
        { camino: null },
        usuarioAuditoria,
        transaccion
      )
    }
    // El nodo destino no tiene conexiones se elimina camino
    const conexionesDestino = await this.conexionRepository.obtenerConexiones(
      destino.id,
      transaccion
    )

    if (conexionesDestino.length === 0) {
      await this.nodoRepository.actualizar(
        destino.id,
        { camino: null },
        usuarioAuditoria,
        transaccion
      )
    }

    const tipoConexion = conexion.tipo

    if (tipoConexion === 'RECHAZAR' || origen.camino === 'RECHAZAR') {
      const grafo = await this.armarGrafo(destino.idFlujo, transaccion)
      const idsRechazo = grafo.obtenerIdsNodosPosterioresPorCamino(
        destino.id,
        'RECHAZAR'
      )
      await await this.nodoRepository.actualizarIds(
        idsRechazo,
        { camino: null },
        usuarioAuditoria,
        transaccion
      )
    }

    return { id, estado: conexionDto.estado }
  }

  async actualizar(
    id: string,
    conexionDto: ActualizarConexionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.conexionRepository.actualizar(
      id,
      conexionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerConexiones(id: string, transaccion?: EntityManager) {
    return await this.conexionRepository.obtenerConexiones(id, transaccion)
  }

  async obtenerConexionesPorIds(ids: string[], transaccion?: EntityManager) {
    return await this.conexionRepository.obtenerConexionesPorIds(
      ids,
      transaccion
    )
  }

  async verificarFlujoEditable(idFlujo: string, transaccion?: EntityManager) {
    const flujo = await this.flujoRepository.buscarPorIdFlujo(
      idFlujo,
      transaccion
    )

    if (flujo?.estado !== FlujoEstado.INACTIVO) {
      throw new ConflictException(Messages.NOT_EDITABLE_FLOW)
    }
  }

  async obtenerNodosDestino(id: string, transaccion?: EntityManager) {
    const conexiones = await this.obtenerConexionesDeUnNodo(id, transaccion)
    const nodosDestino: Nodo[] = []
    for await (const conexion of conexiones) {
      const nodoDestino = await this.nodoRepository.buscarPorId(
        conexion.destino
      )

      if (nodoDestino) {
        nodosDestino.push(nodoDestino)
      }
    }

    return nodosDestino
  }

  async obtenerConexionesDeUnNodo(idNodo: string, transaccion?: EntityManager) {
    return await this.conexionRepository.obtenerConexionesDeUnNodo(
      idNodo,
      transaccion
    )
  }

  async crearSinValidacion(
    idNodo: string,
    conexionDto: CrearConexionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const conexion = await this.conexionRepository.crear(
      { ...conexionDto, idNodo },
      usuarioAuditoria,
      transaccion
    )
    return { id: conexion.id }
  }

  // Armar grafo para validaciones
  async armarGrafo(idFlujo: string, transaccion?: EntityManager) {
    const nodos = await this.nodoRepository.buscarPorIdFlujo(
      idFlujo,
      transaccion
    )
    if (nodos.length === 0) throw new NotFoundException(Messages.NOT_FOUND_NODE)

    const idsNodos: string[] = []
    const newNodos = nodos.map((nodo) => {
      idsNodos.push(nodo.id)
      return nodo
    })

    const conexiones = await this.obtenerConexionesPorIds(idsNodos, transaccion)
    const newConexiones = conexiones.map((conexion) => {
      return {
        ...conexion,
        origen: conexion.idNodo,
        destino: conexion.destino,
      }
    })
    const grafo = new Grafo(newNodos, newConexiones)
    return grafo
  }
}
