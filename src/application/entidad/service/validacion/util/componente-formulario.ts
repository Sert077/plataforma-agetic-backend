import { Visitor } from '../interface/visitor.interface'
import { EntityManager } from 'typeorm'
import { ErroresFormulario } from './errores-formulario'
import {
  CampoDto,
  EncabezadoDto,
  ObjetoDto,
  PieDePaginaDto,
  SeccionDto,
  TablaDto,
  TextoEnriquecidoDto,
} from '@/application/entidad/dtos'

export class ComponenteFormulario {
  constructor(
    private componente:
      | ObjetoDto
      | SeccionDto
      | TablaDto
      | CampoDto
      | TextoEnriquecidoDto
      | PieDePaginaDto
      | EncabezadoDto
  ) {}

  obtenerComponente() {
    return this.componente
  }

  async accept(
    visitor: Visitor,
    erroresFormulario: ErroresFormulario,
    contexto: any,
    transaccion?: EntityManager
  ) {
    switch (this.componente.tipo) {
      case 'encabezado':
        return await visitor.validarEncabezado(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
      case 'pie-pagina':
        return await visitor.validarPiePagina(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
      case 'seccion':
        return await visitor.validarSeccion(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
      case 'objeto':
        return await visitor.validarObjeto(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
      case 'tabla':
        return await visitor.validarTabla(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
      case 'texto-enriquecido':
        return await visitor.validarTextoEnriquecido(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
      default:
        // Se trata como campo
        return await visitor.validarCampo(
          this,
          erroresFormulario,
          contexto,
          transaccion
        )
    }
  }
}
