import { GeneradorPdfService } from './generador-pdf.service'
import { TipoComponente } from '@/application/entidad/constants'

describe('GeneradorPdfService', () => {
  describe('generarCuerpoDocumentoPdf', () => {
    it('debe generar cuerpo vacío si no hay datos', () => {
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf([])
      expect(result.cuerpo).toBe('')
      expect(result.estilos).toContain('body {')
    })

    it('debe generar cuerpo con componente OBJETO con campos', () => {
      const mockDatos = [
        {
          nombre: 'campo1',
          titulo: 'Campo 1',
          tipo: TipoComponente.OBJETO,
          estructura: [
            {
              nombre: 'f1',
              titulo: 'F1',
              tipo: 'texto',
              columnas: 6,
              valor: 'Valor F1',
            },
            {
              nombre: 'campo1',
              titulo: 'Campo 1',
              tipo: 'texto',
              columnas: 6,
            },
            {
              nombre: 'campo2',
              titulo: 'Campo 2',
              tipo: 'seleccion',
              columnas: 6,
              valor: 'Valor Campo 2',
              selectConfig: {
                fuenteDatos: 'dinamico',
              },
            },
            {
              nombre: 'campo3',
              titulo: 'Campo 3',
              tipo: 'informacion',
              columnas: 6,
              valor: 'Informacion Campo 3',
            },
            {
              nombre: 'campo4',
              titulo: 'Campo 4',
              tipo: 'enlace',
              columnas: 6,
              valor: 'http://www.google.com',
            },
            {
              nombre: 'campo5',
              titulo: 'Campo 5',
              tipo: 'imagen',
              columnas: 6,
              valor: 'iV......',
            },
            {
              nombre: 'campo6',
              titulo: 'Campo 6',
              tipo: 'titulo',
              columnas: 6,
              valor: 'Titulo Campo 6',
            },
            {
              nombre: 'campo7',
              titulo: 'Campo 7',
              tipo: 'check',
              columnas: 6,
              valor: true,
            },
            {
              nombre: 'campo8',
              titulo: 'Campo 8',
              tipo: 'archivo',
              columnas: 6,
              valor: 'archivo hash',
            },
            {
              nombre: 'campo9',
              titulo: 'Campo 9',
              tipo: 'qr',
              columnas: 6,
              valor: 'iV......',
            },
          ],
        },
      ]
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        mockDatos as any
      )
      // Verifica que el cuerpo contenga el título del campo hijo y su valor
      expect(result.cuerpo).toContain('F1')
      expect(result.cuerpo).toContain('Valor F1')
    })

    it('debe generar cuerpo con componente OBJETO con campos seleccionables', () => {
      const mockDatos = [
        {
          nombre: 'objeto1',
          titulo: 'Objeto 1',
          tipo: TipoComponente.OBJETO,
          estructura: [
            {
              nombre: 'campo2',
              titulo: 'Campo 2',
              tipo: 'seleccion',
              columnas: 6,
              valor: 'opcion1::opcion1',
              selectConfig: {
                fuenteDatos: 'estatico',
                componente: 'checkbox-multiple',
                opciones: [
                  { nombre: 'opcion1', titulo: 'Opcion 1' },
                  { nombre: 'opcion2', titulo: 'Opcion 2' },
                ],
              },
            },
            {
              nombre: 'campo3',
              titulo: 'Campo 3',
              tipo: 'seleccion',
              columnas: 6,
              valor: 'opcion1::opcion1',
              selectConfig: {
                fuenteDatos: 'estatico',
                componente: 'radio-simple',
                opciones: [
                  { nombre: 'opcion1', titulo: 'Opcion 1' },
                  { nombre: 'opcion2', titulo: 'Opcion 2' },
                ],
              },
            },
            {
              nombre: 'campo4',
              titulo: 'Campo 4',
              tipo: 'seleccion',
              columnas: 6,
              valor: 'opcion1::opcion1',
              selectConfig: {
                fuenteDatos: 'estatico',
                componente: 'seleccion-multiple',
              },
            },
          ],
        },
      ]
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        mockDatos as any
      )

      expect(result).toBeDefined()
    })

    it('debe generar cuerpo con componente TABLA sin filas', () => {
      const mockDatos = [
        {
          nombre: 'tabla1',
          titulo: 'Tabla 1',
          tipo: TipoComponente.TABLA,
          estructura: { columnas: [], filas: [] },
        },
      ]
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        mockDatos as any
      )
      expect(result.cuerpo).toContain('Tabla 1')
      expect(result.cuerpo).toContain('No hay datos disponibles')
    })

    it('debe generar cuerpo con componente TABLA con filas', () => {
      const mockDatos = [
        {
          nombre: 'tabla1',
          titulo: 'Tabla 1',
          tipo: TipoComponente.TABLA,
          estructura: {
            columnas: [
              {
                nombre: 'f1',
                titulo: 'F1',
              },
            ],
            filas: [{ f1: 'Valor F1' }],
          },
        },
      ]
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        mockDatos as any
      )
      expect(result).toBeDefined()
      expect(result.cuerpo).toContain('Tabla 1')
      expect(result.cuerpo).toContain('Valor F1')
    })

    it('debe generar cuerpo con componente TEXTO_ENRIQUECIDO', () => {
      const mockDatos = [
        {
          nombre: 'texto1',
          titulo: 'Texto 1',
          tipo: TipoComponente.TEXTO_ENRIQUECIDO,
          valorDefecto: '<p>Hola</p>',
          estructura: [],
        },
      ]
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        mockDatos as any
      )
      expect(result.cuerpo).toContain('<p>Hola</p>')
    })

    it('debe generar cuerpo recursivo para componente SECCION', () => {
      const mockDatos = [
        {
          nombre: 'seccion1',
          titulo: 'Sección 1',
          tipo: TipoComponente.SECCION,
          componentes: [
            {
              nombre: 'campo2',
              titulo: 'Campo 2',
              tipo: TipoComponente.OBJETO,
              estructura: [
                {
                  nombre: 'f2',
                  titulo: 'F2',
                  tipo: 'texto',
                  columnas: 6,
                  valor: 'Valor F2',
                },
                {
                  nombre: 'f2',
                  titulo: 'F2',
                  tipo: 'contexto',
                  columnas: 6,
                  valor: 'Valor F2',
                },
              ],
            },
          ],
        },
      ]
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        mockDatos as any
      )
      // Verifica que el cuerpo contenga el valor esperado
      expect(result.cuerpo).toContain('Valor F2')
    })

    it('debe incluir marca de agua en estilos si se pasa parámetro', () => {
      const result = GeneradorPdfService.generarCuerpoDocumentoPdf(
        [],
        'data:image/png;base64,xxx'
      )
      expect(result.estilos).toContain('background:')
      expect(result.estilos).toContain('data:image/png;base64,xxx')
    })
  })

  describe('generarEncabezadoPieDocumentoPdf', () => {
    it('debe generar encabezado con un componente', () => {
      const mockDatos = [
        {
          nombre: 'enc1',
          titulo: 'Encabezado',
          tipo: TipoComponente.OBJETO,
          estructura: [
            {
              nombre: 'f3',
              titulo: 'F3',
              tipo: 'texto',
              columnas: 12,
              valor: 'Valor F3',
            },
          ],
        },
      ]
      const result = GeneradorPdfService.generarEncabezadoPieDocumentoPdf(
        mockDatos as any
      )
      expect(result.cuerpo).toContain('Valor F3')
      expect(result.estilos).toContain('body {')
    })
  })
})
