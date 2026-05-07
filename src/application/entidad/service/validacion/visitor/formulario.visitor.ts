import { EntityManager } from 'typeorm'
import { Visitor } from '../interface/visitor.interface'
import { ComponenteFormulario } from '../util/componente-formulario'
import { Injectable, NotFoundException } from '@nestjs/common'
import {
  TipoArchivo,
  TipoFormulario,
  TipoGruposExtensiones,
} from '@/application/entidad/constants'
import { ErroresFormulario } from '../util/errores-formulario'
import { PeticionService } from '../../peticion.service'
import { ParametroService } from '@/application/parametro/service'
import { EvaluadorExpresionService } from '../../evaluador-expresion.service'
import { EMPTY_STRING } from '@/common/constants'
import {
  CampoDto,
  EncabezadoDto,
  ObjetoDto,
  PieDePaginaDto,
  SeccionDto,
  TablaDto,
  TextoEnriquecidoDto,
} from '@/application/entidad/dtos'

@Injectable()
export class FormularioVisitor implements Visitor {
  constructor(
    private readonly peticionService: PeticionService,
    private readonly parametroService: ParametroService,
    private readonly evaluadorService: EvaluadorExpresionService
  ) {}
  async validarEncabezado(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const encabezado = componente.obtenerComponente() as EncabezadoDto
    const nombresCampos = new Set<string>()

    // Verificar nombres unicos de campos
    for (const campo of encabezado.estructura) {
      if (nombresCampos.has(campo.nombre)) {
        erroresFormulario.agregarErrorComponente(
          encabezado,
          `Error en "${encabezado.titulo}" se han encontrado campos duplicados, asegurese que los campos de este objeto tenga identificadores únicos`
        )
        break
      }
      nombresCampos.add(campo.nombre)
    }

    await this.validarHijos(
      encabezado.estructura,
      erroresFormulario,
      contexto,
      transaccion
    )
  }
  async validarPiePagina(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const piePagina = componente.obtenerComponente() as PieDePaginaDto

    const nombresCampos = new Set<string>()

    // Verificar nombres unicos de campos
    for (const campo of piePagina.estructura) {
      if (nombresCampos.has(campo.nombre)) {
        erroresFormulario.agregarErrorComponente(
          piePagina,
          `Error en "${piePagina.titulo}" se han encontrado campos duplicados, asegurese que los campos de este objeto tengan identificadores únicos`
        )
        break
      }
      nombresCampos.add(campo.nombre)
    }

    await this.validarHijos(
      piePagina.estructura,
      erroresFormulario,
      contexto,
      transaccion
    )
  }

  async validarObjeto(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const objeto = componente.obtenerComponente() as ObjetoDto
    const nombresCampos = new Set<string>()

    const nombresVariablesContexto = new Set<string>()
    const objetoContextos = objeto?.contexto?.map(
      (objetoContexto: { variable: string; codigo: string }) =>
        objetoContexto.variable
    )

    // Validar que el objeto tenga al menos un campo
    if (!objeto.estructura.length) {
      erroresFormulario.agregarErrorComponente(
        objeto,
        'Defina al menos un campo para este objeto.'
      )
    }

    // Validar identificadores duplicados
    for (const campo of objeto.estructura) {
      if (
        nombresCampos.has(campo.nombre) &&
        !objetoContextos?.includes(campo.nombre) // salta la validacion para variables de contexto
      ) {
        erroresFormulario.agregarErrorComponente(
          objeto,
          `Este objeto contiene campos con identificadores duplicados.`
        )
        break
      }
      nombresCampos.add(campo.nombre)
    }

    // Validar variables de contexto
    for (const objetoContexto of objetoContextos ?? []) {
      if (nombresVariablesContexto.has(objetoContexto)) {
        erroresFormulario.agregarErrorComponente(
          objeto,
          `Este objeto contiene variables de contexto duplicadas.`
        )
        break
      }
      nombresVariablesContexto.add(objetoContexto)
    }

    // Validar servicio
    for (const accion of objeto.acciones) {
      const peticion = await this.peticionService.obtenerPorId(
        accion?.peticion,
        transaccion
      )

      if (!this.validar(peticion.parametros, accion.mapeoParams)) {
        erroresFormulario.agregarErrorComponente(
          objeto,
          `No se han definido correctamente los parametros para la solicitud ${accion.titulo}.`
        )
      }

      if (!this.validar(peticion.parametrosRuta, accion.mapeoParamsRuta)) {
        erroresFormulario.agregarErrorComponente(
          objeto,
          `No se han definido correctamente los parametros para ruta de la solicitud ${accion.titulo}.`
        )
      }

      if (!this.validar(peticion.body, accion.mapeoBody)) {
        erroresFormulario.agregarErrorComponente(
          objeto,
          `No se han definido correctamente el cuerpo para la solicitud ${accion.titulo}.`
        )
      }
    }

    // Validar expresion de visibilidad
    for (const campo of objeto.estructura) {
      const esCampoContexto = campo.tipo === 'contexto'
      const expresionVisibilidad = campo.visibilidad?.expresion

      if (!esCampoContexto && expresionVisibilidad) {
        const esExpresionValida =
          this.evaluadorService.validarExpresion(expresionVisibilidad).valido
        const mismaReferenciaCampo = expresionVisibilidad.includes(campo.nombre)

        if (!esExpresionValida || mismaReferenciaCampo) {
          const msgExpresionInvalida = !esExpresionValida
            ? 'La expresión de visibilidad no es válida.'
            : EMPTY_STRING
          const msgMismaReferenciaCampo = mismaReferenciaCampo
            ? 'La expresión de visibilidad no puede referenciar al mismo campo.'
            : EMPTY_STRING

          erroresFormulario.agregarErrorComponente(
            objeto,
            `Campo ${campo.titulo}: ${msgExpresionInvalida} ${msgMismaReferenciaCampo}`
          )
          break
        }
      }
    }

    await this.validarHijos(
      objeto.estructura,
      erroresFormulario,
      contexto,
      transaccion
    )
  }

  async validarTabla(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const tabla = componente.obtenerComponente() as TablaDto
    const nombresCampos = new Set<string>()

    // Validar identificadores duplicados
    for (const campo of tabla.estructura) {
      if (nombresCampos.has(campo.nombre)) {
        erroresFormulario.agregarErrorComponente(
          tabla,
          `Esta tabla contiene campos con identificados duplicados.`
        )
        break
      }
      nombresCampos.add(campo.nombre)
    }

    if (!tabla.estructura.length) {
      erroresFormulario.agregarErrorComponente(
        tabla,
        `Defina al menos un campo para esta tabla.`
      )
    }

    await this.validarHijos(
      tabla.estructura,
      erroresFormulario,
      contexto,
      transaccion
    )
  }

  async validarSeccion(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const seccion = componente.obtenerComponente() as SeccionDto

    if (!seccion.componentes.length && seccion.nombre !== 'F07MUL4710') {
      erroresFormulario.agregarErrorComponente(
        seccion,
        `Defina al menos un componente para esta sección.`
      )
    }

    await this.validarHijos(
      seccion.componentes,
      erroresFormulario,
      contexto,
      transaccion
    )
  }

  async validarCampo(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const { tipoFormulario } = contexto
    const campo = componente.obtenerComponente() as CampoDto
    if (campo.tipo === 'seleccion' && campo.condicion) {
      const esArregloValido = campo.condicion.every(
        (item) =>
          this.estaDefinida(item.item) &&
          this.estaDefinida(item.multiple) &&
          this.estaDefinida(item.objeto)
      )

      if (!esArregloValido) {
        erroresFormulario.agregarErrorComponente(
          campo,
          `La lista de objetos dependientes no esta bien configurada.`
        )
      }
    }

    // Valida que los seleccionables tengan al menos una opción
    if (
      campo.tipo === 'seleccion' &&
      !campo.seleccionConfig?.opciones.length &&
      campo.seleccionConfig?.fuenteDatos !== 'dinamico'
    ) {
      erroresFormulario.agregarErrorComponente(
        campo,
        `Defina al menos una opcion para este campo de selección.`
      )
    }

    // Validar campo descripcion de checkbox
    if (
      campo.tipo === 'check' &&
      (!campo.ejemplo || campo.ejemplo.length <= 0)
    ) {
      erroresFormulario.agregarErrorComponente(
        campo,
        `Se requiere una descripcion para el campo check.`
      )
    }

    // Validar campo extensiones de archivos
    if (campo.tipo === 'archivo') {
      if ((campo.archivoConfig.tiposPermitidos.length ?? 0) === 0) {
        erroresFormulario.agregarErrorComponente(
          campo,
          `Agregue al menos una extension.`
        )
      } else {
        let parametros
        switch (campo.archivoConfig.tipo) {
          case TipoArchivo.DOCUMENTOS:
            parametros = await this.parametroService.listarPorGrupo(
              TipoGruposExtensiones.DOCUMENTOS,
              transaccion
            )
            break
          case TipoArchivo.IMAGENES:
            parametros = await this.parametroService.listarPorGrupo(
              TipoGruposExtensiones.IMAGENES,
              transaccion
            )
            break
          default:
            throw new NotFoundException(
              'No se ha encontrado este tipo de archivo'
            )
        }

        const extensiones = parametros.map((parametro) => parametro.codigo)
        const sonExtensionesValidas = campo.archivoConfig.tiposPermitidos.every(
          (tipo) => extensiones.includes(tipo)
        )

        if (!sonExtensionesValidas) {
          erroresFormulario.agregarErrorComponente(
            campo,
            `Se ha definido extensiones inválidas o desconocidas.`
          )
        }
      }
    }

    // Validar campo imagen
    if (campo.tipo === 'imagen' && !campo.valorDefecto) {
      // Agregar error de campo imagen
      erroresFormulario.agregarErrorComponente(
        campo,
        `Se requiere que cargue una imagen para este campo.`
      )
    }
    if (tipoFormulario === TipoFormulario.CERTIFICADO && campo.tipo === 'qr') {
      const qr = contexto.qr as Array<CampoDto>
      qr.push(campo)
    }
  }

  async validarTextoEnriquecido(
    componente: ComponenteFormulario,
    erroresFormulario: ErroresFormulario,
    contexto: any,
    transaccion?: EntityManager
  ) {
    const enriquecido = componente.obtenerComponente() as TextoEnriquecidoDto
    const nombresCampos = new Set<string>()

    if (!enriquecido.valorDefecto || !enriquecido.valorDefecto.length) {
      erroresFormulario.agregarErrorComponente(
        enriquecido,
        `Agregue texto para este componente.`
      )
    }

    // Validar identificadores duplicados
    for (const campo of enriquecido.estructura) {
      if (nombresCampos.has(campo.nombre)) {
        erroresFormulario.agregarErrorComponente(
          enriquecido,
          `Este componente contiene variables de contexto duplicadas.`
        )
        break
      }
      nombresCampos.add(campo.nombre)
    }

    await this.validarHijos(
      enriquecido.estructura,
      erroresFormulario,
      contexto,
      transaccion
    )
  }

  async validarHijos(
    componentes: Array<
      ObjetoDto | SeccionDto | TablaDto | CampoDto | TextoEnriquecidoDto
    >,
    erroresFormulario: ErroresFormulario,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    for (const componente of componentes) {
      const componenteFormulario = new ComponenteFormulario(componente)
      await componenteFormulario.accept(
        this,
        erroresFormulario,
        contexto,
        transaccion
      )
    }
  }

  private validar(peticiones: any, acciones: Array<any> | undefined): boolean {
    if (!peticiones) {
      return true
    }
    if (!acciones) {
      return false
    }
    return peticiones.every((peticion) =>
      acciones.find((accion) => accion.destino === peticion.nombre)
    )
  }

  private estaDefinida(valor: any) {
    return valor !== undefined && valor !== null
  }
}
