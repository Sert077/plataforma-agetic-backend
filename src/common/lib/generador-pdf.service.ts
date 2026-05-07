import {
  CategoriaCampo,
  TipoComponente,
  TipoSeleccion,
} from '@/application/entidad/constants'
import {
  EstructuraTabla,
  ResultadoComponente,
} from '@/application/entidad/interface/certificado-estructura.inteface'
import { Injectable } from '@nestjs/common'
import { insertarValoresATemplate } from '../utils/template'
import { formatearValorCampo, SELECT_SEPARATOR } from '../utils/mapper'

@Injectable()
export class GeneradorPdfService {
  /**
   * Método para generar el html del documento pdf
   */
  static generarCuerpoDocumentoPdf(
    datos: ResultadoComponente[],
    watermarker?: string // base 64 con data/image
  ) {
    let result = ''
    datos.map((componente) => {
      result += generarComponente(componente)
      if (
        componente.tipo === TipoComponente.SECCION &&
        componente.componentes?.length
      ) {
        result += this.generarCuerpoDocumentoPdf(componente.componentes).cuerpo
      }
    })

    return {
      cuerpo: result, // Resultado del HTML generado para el reporteador
      estilos: obtenerEstilos(watermarker), // Constante de estilos a personalizar
    }
  }

  static generarEncabezadoPieDocumentoPdf(datos: any) {
    let result = ''
    datos.map((componente) => {
      result += generarEncabezadoPie(componente)
    })
    return {
      cuerpo: result, // Resultado del HTML generado para el reporteador
      estilos: obtenerEstilos(), // Constante de estilos a personalizar
    }
  }
}

const formatearDatosContexto = (estructuras: Estructura[]) => {
  return estructuras
    .filter((campo) => campo.tipo === 'contexto')
    .reduce((contexto, campo) => {
      return {
        ...contexto,
        [campo.nombre]: formatearValorCampo(campo.valor),
      }
    }, {})
}

const formatearDatosTabla = (obj: any) => {
  return Object.entries(obj).reduce(
    (objFormateado, [key, value]: [string, any]) => {
      objFormateado[key] = formatearValorCampo(value)
      return objFormateado
    },
    {} as Record<string, any>
  )
}

// Generador de componentes
const generarComponente = (componente: Componente) => {
  const { tipo } = componente

  const contenido = (() => {
    switch (tipo) {
      case TipoComponente.OBJETO:
        return generarObjeto(componente)
      case TipoComponente.TABLA:
        return generarTabla(componente)
      case TipoComponente.TEXTO_ENRIQUECIDO:
        return generarTextoEnriquecido(componente)
      default:
        return generarObjeto(componente)
    }
  })()

  return `
    <div class="row mb-2">
      ${contenido}
    </div>
  `
}

const generarEncabezadoPie = (componente) => {
  return `
    <div class="row mb-2" >
      ${generarGrilla(componente.estructura as Estructura[])}
    </div>
  `
}

// Generador de estructura de componentes
const generarObjeto = (componente: Componente) => {
  const { titulo, tipo, estructura, mostrarEncabezado } = componente

  const estructuras = (estructura as Estructura[]) || []
  const contexto = formatearDatosContexto(estructuras)

  let camposHtml = ''

  estructuras.forEach((estructura) => {
    camposHtml += `
      <div class="col-${estructura.columnas}">
        ${generarCampo(estructura, contexto)}
      </div>
    `
  })
  return `
    ${mostrarEncabezado ? `<div class="col-12 title-object title-seccion ${tipo === TipoComponente.SECCION ? 'text-center' : ''}">${titulo}</div>` : ''} 
    ${camposHtml}
  `
}

const generarCampo = (
  estructura: Estructura,
  contexto: Record<string, any>
) => {
  let result = ''

  switch (estructura.tipo) {
    case 'texto':
    case 'fecha':
    case 'area-texto':
    case 'numero':
    case 'hora': {
      result = input(estructura)
      break
    }
    case 'seleccion': {
      result = generarSeleccionable(estructura)
      break
    }
    case 'informacion': {
      result = info(estructura, contexto)
      break
    }
    case 'enlace': {
      result = link(estructura)
      break
    }
    case 'imagen': {
      result = image(estructura)
      break
    }
    case 'titulo': {
      result = title(estructura, contexto)
      break
    }
    case 'check': {
      result = checkbox(estructura)
      break
    }
    case 'archivo': {
      result = fileList(estructura)
      break
    }
    case 'qr': {
      result = qr(estructura)
      break
    }
    default:
      break
  }
  return result
}

const generarSeleccionable = (estructura: Estructura) => {
  const tipoComponente = estructura.selectConfig?.componente
  const esDinamico = estructura.selectConfig?.fuenteDatos === 'dinamico'

  if (esDinamico) {
    return chipList(estructura)
  }

  switch (tipoComponente) {
    case TipoSeleccion.CHECKLIST:
      return checkList(estructura)
    case TipoSeleccion.RADIO:
      return radio(estructura)
    default:
      return chipList(estructura)
  }
}

const generarTextoEnriquecido = (componente: Componente) => {
  const { estructura, mostrarEncabezado, valorDefecto, tipo, titulo } =
    componente

  const contexto = formatearDatosContexto(estructura as Estructura[])
  let result = insertarValoresATemplate(valorDefecto ?? '', contexto)
  // Añadimos los estilos para visualizar la tabla
  result = result.replace('<table', '<table class="table" border="1" ')

  return `
    ${mostrarEncabezado ? `<div class="col-12 title-object title-seccion ${tipo === TipoComponente.SECCION ? 'text-center' : ''}">${titulo}</div>` : ''}
    <div class="col-12">
      ${result}
    </div>
  `
}

const generarTabla = (componente: Componente) => {
  const estructura = componente.estructura as EstructuraTabla

  if (!estructura || (estructura.filas?.length ?? 0) === 0) {
    return `
      <div class="col-12 title-object title-seccion mb-2">${componente.titulo}</div>
      <div class="col-12 text-center">No hay datos disponibles</div>
    `
  }

  const filteredColumns = estructura.columnas.filter(
    (col) => col.categoria !== CategoriaCampo.PRESENTADOR
  )

  const headers = filteredColumns
    .map((col) => `<th>${col.titulo}</th>`)
    .join('')

  const rows = estructura.filas
    .map(formatearDatosTabla)
    .map(
      (fila) =>
        `<tr>${filteredColumns
          .map((col) => `<td>${fila[col.nombre] ? fila[col.nombre] : ''}</td>`)
          .join('')}</tr>`
    )
    .join('')

  return `  
    <div class="col-12 title-object title-seccion mb-2">${componente.titulo}</div>
    <div class="col-12">
      <table class="table table-bordered">
        <thead>
          <tr>${headers}</tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `
}

const generarGrilla = (estructura: Estructura[]) => {
  const contexto = formatearDatosContexto(estructura)

  const table = Array(10) // Assuming a max of 10 rows (adjust as needed)
    .fill(null)
    .map(() => Array(12).fill(null)) // 12 columns per row

  let html = `<table style="width:100%; border-collapse: collapse; table-layout: fixed;">`

  estructura.forEach((item) => {
    let placed = false

    for (let r = 0; r < table.length && !placed; r++) {
      for (let c = 0; c <= 12 - item.columnas; c++) {
        // Check if space is available
        let spaceAvailable = true
        for (let cc = 0; cc < item.columnas; cc++) {
          for (let rr = 0; rr < (item.filas || 1); rr++) {
            if (table[r + rr]?.[c + cc] !== null) {
              spaceAvailable = false
              break
            }
          }
        }

        if (spaceAvailable) {
          // Mark table positions as occupied
          for (let cc = 0; cc < item.columnas; cc++) {
            for (let rr = 0; rr < (item.filas || 1); rr++) {
              table[r + rr][c + cc] = item
            }
          }

          // Insert cell into row
          table[r][c] = {
            html: `
              <td colspan="${item.columnas}" rowspan="${item.filas || 1}" 
                  style="vertical-align: middle; padding: 4px; overflow: hidden">
                ${generarCampo(item, contexto)}
              </td>
            `,
          }

          placed = true
          break
        }
      }
    }
  })

  // Generate HTML rows
  for (let r = 0; r < table.length; r++) {
    let rowHtml = '<tr>'
    for (let c = 0; c < 12; c++) {
      if (table[r][c]?.html) {
        rowHtml += table[r][c].html
        c += (table[r][c].colspan || 1) - 1 // Skip occupied columns
      }
    }
    rowHtml += '</tr>'
    html += rowHtml
  }

  html += `</table>`

  return html
}

// Componentes
const input = (estructura: Estructura) => {
  if (!estructura.valor || estructura.valor === 'Invalid Date') {
    return `
      <div>
        <p class="label">${estructura.titulo}</p>
        <p class="value">
          Sin datos
        </p>
      </div>
    `
  }
  return `
		<div>
			<p class="label">${estructura.titulo}</p>
			<p class="value">${estructura.valor}</p>
		</div>
	`
}

const radio = (estructura: Estructura) => {
  return `
		<div>
			<p class="label">${estructura.titulo}</p>
			<p class="value">
				${estructura.selectConfig?.opciones.map(({ nombre, titulo }) => `<span class="mr-1"><input type="radio" ${isChecked(estructura.valor, nombre, estructura.selectConfig?.multiple)}/> ${titulo}</span>`).join('')}
			</p>
		</div>
	`
}

const checkList = (estructura: Estructura) => {
  return `
		<div>
			<p class="label">${estructura.titulo}</p>
			<p class="value">
				${estructura.selectConfig?.opciones.map(({ nombre, titulo }) => `<span class="mr-1"><input type="checkbox"  ${isChecked(estructura.valor, nombre, estructura.selectConfig?.multiple)}/> ${titulo}</span>`).join('')}
			</p>
		</div>
	`
}

const chipList = (estructura: Estructura) => {
  const esMultiple = estructura.selectConfig?.multiple

  if (
    !estructura.valor ||
    (Array.isArray(estructura.valor) && estructura.valor.length === 0)
  ) {
    return `
      <div>
        <p class="label">${estructura.titulo}</p>
        <p class="value">Sin datos</p>
      </div>
    `
  }
  const valores = esMultiple
    ? (estructura.valor as string[])?.map(
        (item) => item?.split(SELECT_SEPARATOR)?.[1]
      )
    : [(estructura.valor as string)?.split(SELECT_SEPARATOR)?.[1]]

  return `
    <div>
      <p class="label">${estructura.titulo}</p>
      <p class="value">
        ${valores.map((val) => `<span class="${esMultiple ? 'chip' : ''}">${val}</span>`).join('')}
      </p>
    </div>
  `
}

const link = (estructura: Estructura) => {
  return `
		<div class="link">${icons.link} ${estructura.titulo} (${estructura.valor})</div>
	`
}

const info = (estructura: Estructura, contexto: object) => {
  const valor = insertarValoresATemplate(estructura.valor, contexto)
  return `
		<div class="info">
			<p style="font-weight: bold">${icons.info} ${estructura.titulo}</p>
			<p class="info-item">${valor}</p>
		</div>
	`
}

const image = (estructura: Estructura) => {
  return `
    <div class="image text-${estructura.alineacion || 'center'}">
      <div style="
        display: inline-block;
        width: ${estructura.ancho}px;
        height: ${estructura.alto}px;
        background-image: url('${estructura.valor}');
        background-repeat: no-repeat;
        background-position: center;
        background-size: contain;
      ">
      </div>
    </div>
  `
}

const title = (estructura: Estructura, contexto: object) => {
  const valor = insertarValoresATemplate(estructura.valor, contexto)
  return `
		<div>
			${valor}
		</div>
	`
}

const checkbox = (estructura: Estructura) => {
  return `
		<div>
      <input type="checkbox" ${estructura.valor === true ? 'checked' : ''} /> ${estructura.ejemplo}
		</div>
	`
}

const fileList = (estructura: Estructura) => {
  let result = `
    <div>
    <p class="label">${estructura.titulo}</p>
    `
  for (const item of estructura.valor) {
    result += `
      <p class="break-word">${item}</p>
      `
  }
  result += `</div>`

  return result
}

const qr = (estructura: Estructura) => {
  return `
    <div class="image text-${estructura.alineacion || 'center'}">
			<img
				width="${estructura.ancho}px"
				height="${estructura.alto}px"
				src="${estructura.valor}" />
		</div>
  `
}

// Utils
const isChecked = (
  valor: string | string[],
  nombre: string,
  multiple = false
) => {
  let result = ''
  if (multiple && Array.isArray(valor)) {
    const nombres = (valor as string[]).map((item) => item.split('::')[0])
    if (nombres.find((item) => item === nombre)) result = 'checked'
  } else {
    const value = (valor as string)?.split('::')
    if (value && value[0] === nombre) result = 'checked'
  }
  return result
}

// Tipos de datos
interface Opcion {
  nombre: string
  titulo: string
}

interface SelectConfig {
  multiple: boolean
  opciones: Opcion[]
  fuenteDatos: string
  componente: string
}

interface Estructura {
  nombre: string
  titulo: string
  tipo: string
  columnas: number
  filas?: number
  valor: any
  ejemplo?: string
  ancho?: string
  alto?: string
  alineacion?: string
  selectConfig?: SelectConfig
}

export interface Componente {
  nombre: string
  titulo: string
  tipo: string
  mostrarEncabezado?: boolean
  estructura?: Estructura[] | EstructuraTabla
  valorDefecto?: string
}

// Iconos svg para los documentos pdf
const icons = {
  link: `<?xml version="1.0" encoding="utf-8"?>
          <svg width="12px" height="12px" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.05025 1.53553C8.03344 0.552348 9.36692 0 10.7574 0C13.6528 0 16 2.34721 16 5.24264C16 6.63308 15.4477 7.96656 14.4645 8.94975L12.4142 11L11 9.58579L13.0503 7.53553C13.6584 6.92742 14 6.10264 14 5.24264C14 3.45178 12.5482 2 10.7574 2C9.89736 2 9.07258 2.34163 8.46447 2.94975L6.41421 5L5 3.58579L7.05025 1.53553Z" fill="#000000"/>
            <path d="M7.53553 13.0503L9.58579 11L11 12.4142L8.94975 14.4645C7.96656 15.4477 6.63308 16 5.24264 16C2.34721 16 0 13.6528 0 10.7574C0 9.36693 0.552347 8.03344 1.53553 7.05025L3.58579 5L5 6.41421L2.94975 8.46447C2.34163 9.07258 2 9.89736 2 10.7574C2 12.5482 3.45178 14 5.24264 14C6.10264 14 6.92742 13.6584 7.53553 13.0503Z" fill="#000000"/>
            <path d="M5.70711 11.7071L11.7071 5.70711L10.2929 4.29289L4.29289 10.2929L5.70711 11.7071Z" fill="#000000"/>
          </svg>`,
  info: `<?xml version="1.0" encoding="utf-8"?>
          <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 17V11" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="1" cy="1" r="1" transform="matrix(1 0 0 -1 11 9)" fill="#1C274C"/>
          <path d="M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          </svg>`,
}

const obtenerEstilos = (marcaAgua?: string) => {
  // Variable para ajustar los estilos del pdf
  let estiloMarcaDeAgua = ''
  if (marcaAgua) {
    estiloMarcaDeAgua = `
      html, body {
        height: 100%;
        margin: 0;
      }

      body {
        font-family: "Nunito", sans-serif;
        background: url('${marcaAgua}') no-repeat center center fixed;
        background-size: contain;
        position: relative;
        opacity: 0.1; 
      }

      .watermark {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(255, 255, 255, 0.9);
        pointer-events: none;
        z-index: -1;
      }
    `
  } else {
    estiloMarcaDeAgua = `
      body {
        font-family: "Nunito", sans-serif;
      }
    `
  }
  const style = `
<style>
  ${estiloMarcaDeAgua}
  .container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 15px;
    box-sizing: border-box;
    z-index: 1;
  }
  .row {
    margin-left: -15px;
    margin-right: -15px;
  }

  .row:before,
  .row:after {
    content: " ";
    display: table;
  }

  .row:after {
    clear: both;
  }
  [class*="col-"] {
    position: relative;
    min-height: 1px;
    padding-left: 15px;
    padding-right: 15px;
    float: left;
    box-sizing: border-box;
  }
  .col-1 {
    width: 8.33333333%;
  }
  .col-2 {
    width: 16.66666667%;
  }
  .col-3 {
    width: 25%;
  }
  .col-4 {
    width: 33.33333333%;
  }
  .col-5 {
    width: 41.66666667%;
  }
  .col-6 {
    width: 50%;
  }
  .col-7 {
    width: 58.33333333%;
  }
  .col-8 {
    width: 66.66666667%;
  }
  .col-9 {
    width: 75%;
  }
  .col-10 {
    width: 83.33333333%;
  }
  .col-11 {
    width: 91.66666667%;
  }
  .col-12 {
    width: 100%;
  }
  .mb-2 {
    margin-bottom: 2rem;
  }
  .mr-1 {
    margin-right: 8px;
  }

  .offset-1 {
    margin-left: 8.33333333%;
  }
  .offset-2 {
    margin-left: 16.66666667%;
  }
  .offset-3 {
    margin-left: 25%;
  }
  .offset-4 {
    margin-left: 33.33333333%;
  }
  .offset-5 {
    margin-left: 41.66666667%;
  }
  .offset-6 {
    margin-left: 50%;
  }
  .offset-7 {
    margin-left: 58.33333333%;
  }
  .offset-8 {
    margin-left: 66.66666667%;
  }
  .offset-9 {
    margin-left: 75%;
  }
  .offset-10 {
    margin-left: 83.33333333%;
  }
  .offset-11 {
    margin-left: 91.66666667%;
  }
  .clearfix:before,
  .clearfix:after {
    content: " ";
    display: table;
  }

  .clearfix:after {
    clear: both;
  }
  .text-center {
    text-align: center;
  }
  .text-left {
    text-align: left;
  }
  .text-right {
    text-align: right;
  }
  .label {
    font-size: 12px;
    font-weight: bold;
    margin-bottom: -5px;
  }
  .value {
    font-size: 15px;
    display: block;
    white-space: normal;
  }
  .title-object {
    font-size: 20px;
    font-weight: bold;
  }
  .title-seccion {
    /* TODO: Verificar si es necesario background-color en los titulos de la seccion */
    /* background-color: #f5f5f5; */ /* Gris claro */
    padding: 10px 15px;
    border-radius: 8px;
  }

  .info {
    color: rgb(15,101,172);
    border-radius: 8px;
    padding: 2px 8px 8px 8px;
    margin: 10px 0;
    background-color:rgb(229,246,253);
  }
  .info-item {
    padding-left: 18px;
  }
  .image {
    padding: 0px;
  }
  .link {
    padding-top: 8px;
    padding-bottom: 8px;
  }
  .qr {
    padding-top: 80px;
  }
  .rich-text {
    padding-left: 5px;
    padding-right: 5px;
  }

  .table {
    width: 100%;
    border-collapse: collapse;
  }
  .table th,
  .table td {
    padding: 10px;
    text-align: left;
  }
  .table thead {
    background-color: #f5f5f5; /* Light gray */
    border-radius: 8px;
  }
  .table thead th {
    box-sizing: border-box;    
    padding: 10px 15px;
    font-weight: bold;
  }
  .table tbody tr:nth-child(even) {
    background-color: #f9f9f9;
    border-radius: 8px;
  }

  .chip {
    display: inline-block;
    background-color: #f5f5f5;
    padding: 5px 10px;
    border-radius: 16px;
    margin: 4px 4px 4px 0;
  }

  .break-word {
    overflow-wrap: break-word;
    word-break: break-word;
  }

</style>
`
  return style
}
