import { EntityManager } from 'typeorm'
import { NodoDto } from '../dto/nodo.dto'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository/nodo.repository'
import { ConflictException, Injectable } from '@nestjs/common'
import { Nodo } from '../entity/nodo.entity'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { ActualizarNodoDerivadorDto } from '../dto/nodo-derivador.dto'
import { NodoTipo, PlantillaEstado } from '../constant'
import { Messages } from '@/common/constants/response-messages'
import { PlantillaService } from '../service/plantilla.service'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'

@Injectable()
export class NodoDerivadorStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly plantillaService: PlantillaService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService
  ) {}
  async crear(
    idFlujo: string,
    nodoDto: NodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodoDerivador = await this.nodoRepository.existeNodoTipo(
      idFlujo,
      NodoTipo.DERIVADOR,
      transaccion
    )
    if (nodoDerivador)
      throw new ConflictException(Messages.EXCEPTION_NODO_DERIVADOR)
    const nodo = await this.nodoRepository.crear(
      { ...nodoDto, idFlujo },
      usuarioAuditoria,
      transaccion
    )
    return { id: nodo.id }
  }

  async actualizar(
    idNodo: string,
    actualizarNodoDto: ActualizarNodoDerivadorDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria, idEntidad } = sesion
    const configuracionSanitizada = SanitizacionJsonService.sanitizarJsonObject(
      actualizarNodoDto.configuracion
    )

    const nuevoNodo = new NodoDto()
    nuevoNodo.nombre = actualizarNodoDto.nombre
    nuevoNodo.descripcion = actualizarNodoDto.descripcion
    nuevoNodo.posicion = actualizarNodoDto.posicion
    nuevoNodo.configuracion = configuracionSanitizada

    const esFrecuente = actualizarNodoDto.configuracion?.frecuente || false
    const nombrePlantilla =
      actualizarNodoDto.configuracion.plantilla?.nombre || ''

    const plantillaEncontrada = await this.plantillaService.buscarPorIdNodo(
      idNodo,
      transaccion
    )

    if (esFrecuente && plantillaEncontrada) {
      await this.plantillaService.actualizar(
        plantillaEncontrada.id,
        {
          nombre: nombrePlantilla,
          estado: PlantillaEstado.ACTIVE,
        },
        sesion,
        transaccion
      )
    }

    if (esFrecuente && !plantillaEncontrada) {
      await this.plantillaService.crear(
        {
          idNodo,
          idEntidad,
          nombre: nombrePlantilla,
        },
        usuarioAuditoria,
        transaccion
      )
    }

    if (!esFrecuente && plantillaEncontrada) {
      await this.plantillaService.actualizar(
        plantillaEncontrada.id,
        {
          estado: PlantillaEstado.INACTIVE,
        },
        sesion,
        transaccion
      )
    }

    return await this.nodoRepository.actualizar(
      idNodo,
      nuevoNodo,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerNodo(nodo: Nodo) {
    return await {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }
  async obtenerNodoSinRecurso(nodo: Nodo) {
    return await {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }

  validar(actualizarNodoDto: ActualizarNodoDerivadorDto) {
    // Validamos las expresiones
    this.evaluadorExpresionService.validarExpresionesJson(actualizarNodoDto)
  }
}
