import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import dotenv from 'dotenv'
import { EntityManager } from 'typeorm'

import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { TextService } from '@/common/lib/text.service'
import { FlujoEstado, NodoEstado, NodoTipo } from '../constant'
import {
  ActualizarPosionNodoDto,
  ClonarNodoDto,
  CrearNodoDto,
  NodoDto,
} from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoCertificadoStrategy } from '../strategy/nodo-certificado.strategy'
import { NodoCondicionStrategy } from '../strategy/nodo-condicion.strategy'
import { NodoFinStrategy } from '../strategy/nodo-fin-strategy'
import { NodoFormularioStrategy } from '../strategy/nodo-formulario.strategy'
import { NodoInicioStrategy } from '../strategy/nodo-inicio-strategy'
import { NodoIopStrategy } from '../strategy/nodo-iop.strategy'
import { NodoMensajeriaStrategy } from '../strategy/nodo-mensajeria.strategy'
import { NodoPpeStrategy } from '../strategy/nodo-ppe.strategy'
import { ConexionService } from './conexion.service'
import { NodoTareaStrategy } from '../strategy/nodo-tarea.strategy'
import { NodoDerivadorStrategy } from '../strategy/nodo-derivador.strategy'
import { FlujoRepository, NodoRepository } from '../repository'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { NodoIopCifradoStrategy } from '../strategy/nodo-iop-cifrado.strategy'

dotenv.config()

@Injectable()
export class NodoService extends BaseService {
  private strategies: { [key: string]: NodoStrategy }

  constructor(
    @Inject() private readonly nodoRepository: NodoRepository,
    @Inject() private readonly flujoRepository: FlujoRepository,
    private readonly conexionService: ConexionService,
    private readonly nodoInicioStrategy: NodoInicioStrategy,
    private readonly nodoFinStrategy: NodoFinStrategy,
    private readonly nodoFormularioStrategy: NodoFormularioStrategy,
    private readonly nodoCertificadoStrategy: NodoCertificadoStrategy,
    private readonly nodoCondicionStrategy: NodoCondicionStrategy,
    private readonly nodoIopStrategy: NodoIopStrategy,
    private readonly nodoPpeStrategy: NodoPpeStrategy,
    private readonly nodoMensajeriaStrategy: NodoMensajeriaStrategy,
    private readonly nodoTareaStrategy: NodoTareaStrategy,
    private readonly nodoDerivadorStrategy: NodoDerivadorStrategy,
    private readonly nodoIopCifradoStrategy: NodoIopCifradoStrategy
  ) {
    super()
    this.strategies = {
      [NodoTipo.INICIO]: this.nodoInicioStrategy,
      [NodoTipo.FIN]: this.nodoFinStrategy,
      [NodoTipo.FORM]: this.nodoFormularioStrategy,
      [NodoTipo.CERTIFICADO]: this.nodoCertificadoStrategy,
      [NodoTipo.DECISION]: this.nodoCondicionStrategy,
      [NodoTipo.IOP]: this.nodoIopStrategy,
      [NodoTipo.PPE]: this.nodoPpeStrategy,
      [NodoTipo.MENSAJERIA]: this.nodoMensajeriaStrategy,
      [NodoTipo.TAREA]: this.nodoTareaStrategy,
      [NodoTipo.DERIVADOR]: this.nodoDerivadorStrategy,
      [NodoTipo.IOP_CIFRADO]: this.nodoIopCifradoStrategy,
    }
  }

  obtenerEstrategia(tipo: string): NodoStrategy {
    return this.strategies[tipo]
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    const nodo = await this.nodoRepository.buscarPorId(id, transaccion)
    if (!nodo) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }
    return nodo
  }

  async buscarPorCodigo(codigo: string, transaccion?: EntityManager) {
    const nodo = await this.nodoRepository.buscarPorCodigo(codigo, transaccion)
    if (!nodo) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }
    return nodo
  }

  async buscarPorIdFlujo(id: string, transaccion?: EntityManager) {
    return await this.nodoRepository.buscarPorIdFlujo(id, transaccion)
  }

  async listar(
    idEntidad: string,
    idFlujo: string,
    transaccion?: EntityManager
  ) {
    const resultado = await this.nodoRepository.listar(idFlujo, transaccion)
    const nodosConfiguraciones = await Promise.all(
      await resultado.map(async (nodo) => {
        const nodoConfiguracion = await this.obtenerNodo(
          idEntidad,
          nodo.id,
          transaccion
        )
        return {
          id: nodo.id,
          posicion: nodo.posicion,
          conexiones: nodo.conexiones,
          data:
            nodo.tipo === NodoTipo.INICIO || nodo.tipo === NodoTipo.FIN
              ? {
                  id: nodo.id,
                  nombre: nodo.nombre,
                  tipo: nodo.tipo,
                }
              : { ...nodoConfiguracion },
        }
      })
    )
    return nodosConfiguraciones
  }

  @TransaccionOpcional(NodoRepository)
  async crear(
    idFlujo: string,
    nodoDto: CrearNodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await this.verificarFlujoEditable(idFlujo, transaccion)

    const estrategia = this.obtenerEstrategia(nodoDto.tipo)
    if (!estrategia) {
      throw new PreconditionFailedException(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    }
    const codigoNodo = TextService.generateShortRandomText()
    const result = await estrategia.crear(
      idFlujo,
      { ...nodoDto, codigo: codigoNodo },
      usuarioAuditoria,
      transaccion
    )
    return { ...result, codigo: codigoNodo }
  }

  async clonar(
    idFlujo: string,
    nodoDto: ClonarNodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const estrategia = this.obtenerEstrategia(nodoDto.tipo)
    if (!estrategia) {
      throw new PreconditionFailedException(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    }
    return await estrategia.crear(
      idFlujo,
      { ...nodoDto },
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(NodoRepository)
  async actualizar(
    idNodo: string,
    actualizarNodoDto: any,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const nodo = await this.buscarPorId(idNodo, transaccion)
    await this.verificarFlujoEditable(nodo.idFlujo, transaccion)

    const estrategia = this.obtenerEstrategia(nodo.tipo)
    if (!estrategia) {
      throw new PreconditionFailedException(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    }
    // Ejecutamos las validaciones específicas de la estrategia
    await estrategia.validar(actualizarNodoDto, sesion)
    return await estrategia.actualizar(
      idNodo,
      actualizarNodoDto,
      sesion,
      transaccion
    )
  }

  @TransaccionOpcional(NodoRepository)
  async actualizarPosicion(
    id: string,
    nodoDto: ActualizarPosionNodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.buscarPorId(id, transaccion)
    await this.verificarFlujoEditable(nodo.idFlujo, transaccion)

    return await this.nodoRepository.actualizar(
      id,
      nodoDto,
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(NodoRepository)
  async inactivar(
    idNodo: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.buscarPorId(idNodo, transaccion)

    await this.verificarFlujoEditable(nodo.idFlujo, transaccion)

    const conexiones = await this.conexionService.obtenerConexiones(
      nodo.id,
      transaccion
    )
    if (conexiones) {
      const resultado = conexiones.map(async (conexion) => {
        await this.conexionService.inactivar(
          conexion.id,
          usuarioAuditoria,
          transaccion
        )
      })
      await Promise.all(resultado)
    }
    await this.nodoRepository.actualizar(
      nodo.id,
      { estado: NodoEstado.INACTIVE },
      usuarioAuditoria,
      transaccion
    )
    return { id: nodo.id }
  }

  @TransaccionOpcional(NodoRepository)
  async obtenerNodo(
    idEntidad: string,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.obtenerNodoValidadoEntidad(
      idNodo,
      idEntidad,
      transaccion
    )
    const estrategia = this.obtenerEstrategia(nodo.tipo)
    if (!estrategia) {
      throw new PreconditionFailedException(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    }
    return await estrategia.obtenerNodo(nodo, idEntidad, transaccion)
  }

  async obtenerRecurso(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const estrategia = this.obtenerEstrategia(nodo.tipo)
    if (!estrategia) {
      throw new PreconditionFailedException(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    }
    const configuracion = await estrategia.obtenerNodo(
      nodo,
      idEntidad,
      transaccion
    )
    return configuracion?.recurso ?? configuracion
  }

  async obtenerNodoValidadoEntidad(
    idNodo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.nodoRepository.obtenerNodoValidadoEntidad(
      idNodo,
      idEntidad,
      transaccion
    )
    if (!nodo) {
      throw new NotFoundException(Messages.NOT_FOUND_NODE)
    }
    return nodo
  }

  async obtenerNodoConfiguracion(idNodo: string, transaccion?: EntityManager) {
    return await this.nodoRepository.obtenerNodoFlujo(idNodo, transaccion)
  }

  evaluarNodoSiguiente(nodo: Nodo, idNodoSiguiente: string) {
    const idGrupoOrigen = nodo.asignacionesPermisos[0].idGrupo
    const conexion = nodo.conexiones.find(
      (conexion) => conexion.idNodo === idNodoSiguiente
    )
    if (conexion) {
      const idGrupoDestino = conexion.nodo.asignacionesPermisos[0].idGrupo
      return idGrupoOrigen === idGrupoDestino
    }
    return false
  }

  private async verificarFlujoEditable(
    idFlujo: string,
    transaccion?: EntityManager
  ) {
    const flujo = await this.flujoRepository.buscarPorIdFlujo(
      idFlujo,
      transaccion
    )

    if (flujo?.estado !== FlujoEstado.INACTIVO) {
      throw new ConflictException(Messages.NOT_EDITABLE_FLOW)
    }
  }

  async obtenerNodoInicioDeUnFlujo(
    idFlujo: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.nodoRepository.ObtenerNodoInicio(
      idFlujo,
      transaccion
    )
    if (!nodo) {
      throw new NotFoundException('El flujo no tiene nodo Inicio')
    }
    return nodo
  }

  async crearNodo(
    nodoDto: NodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.nodoRepository.crear(
      nodoDto,
      usuarioAuditoria,
      transaccion
    )
    return { id: nodo.id }
  }

  @TransaccionOpcional(NodoRepository)
  async obtenerNodoSinRecuros(
    idEntidad: string,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.obtenerNodoValidadoEntidad(
      idNodo,
      idEntidad,
      transaccion
    )
    const estrategia = this.obtenerEstrategia(nodo.tipo)
    if (!estrategia) {
      throw new PreconditionFailedException(
        Messages.EXCEPTION_STRATEGIA_NO_ENCONTRADA
      )
    }
    return await estrategia.obtenerNodoSinRecurso(nodo, idEntidad, transaccion)
  }

  async listarSinConfiguraciones(
    idEntidad: string,
    idFlujo: string,
    transaccion?: EntityManager
  ) {
    const resultado = await this.nodoRepository.listar(idFlujo, transaccion)
    const nodosConfiguraciones = await Promise.all(
      await resultado.map(async (nodo) => {
        const nodoConfiguracion = await this.obtenerNodoSinRecuros(
          idEntidad,
          nodo.id,
          transaccion
        )
        return {
          id: nodo.id,
          posicion: nodo.posicion,
          conexiones: nodo.conexiones,
          data:
            nodo.tipo === NodoTipo.INICIO || nodo.tipo === NodoTipo.FIN
              ? {
                  id: nodo.id,
                  nombre: nodo.nombre,
                  tipo: nodo.tipo,
                }
              : { ...nodoConfiguracion },
        }
      })
    )
    return nodosConfiguraciones
  }
}
