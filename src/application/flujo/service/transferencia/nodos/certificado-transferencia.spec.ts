import { Test, TestingModule } from '@nestjs/testing'
import { CertificadoTransferencia } from './certificado-transferencia'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { ArchivoService } from '@/application/entidad/service/archivo.service'

describe('CertificadoTransferencia', () => {
  let service: CertificadoTransferencia
  const formularioService = {
    obtenerFormularioPorId: jest.fn(),
  }
  const archivoService = {
    obtener: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CertificadoTransferencia,
        {
          provide: FormularioService,
          useValue: formularioService,
        },
        {
          provide: ArchivoService,
          useValue: archivoService,
        },
      ],
    }).compile()

    service = module.get<CertificadoTransferencia>(CertificadoTransferencia)
  })

  describe('obtenerRecursos', () => {
    it('Debería retornar los recursos de certificado', async () => {
      formularioService.obtenerFormularioPorId.mockResolvedValue({
        id: 'cer1',
        contenedor: {
          encabezado: {
            estructura: [
              { tipo: 'imagen', id: 'img1' },
              { tipo: 'logo', id: 'logo1' },
            ],
          },
          cuerpo: {
            componentes: [
              {
                tipo: 'objeto',
                estructura: [
                  { tipo: 'imagen', id: 'img1' },
                  { tipo: 'logo', id: 'logo1' },
                ],
              },
            ],
          },
          piePagina: {
            estructura: [
              { tipo: 'imagen', id: 'img1' },
              { tipo: 'logo', id: 'logo1' },
            ],
          },
        },
      })
      archivoService.obtener
        .mockResolvedValueOnce({ id: 'img1' })
        .mockResolvedValueOnce({ id: 'logo1' })

      const result = await service.obtenerRecursos(
        { id: 'n1', idRecurso: 'cer1' } as any,
        'ent1'
      )

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ tabla: 'certificados' }),
          expect.objectContaining({ tabla: 'imagenes' }),
          expect.objectContaining({ tabla: 'logos' }),
        ])
      )
    })

    it('Debería retornar un array vacio si no hay recursos', async () => {
      const result = await service.obtenerRecursos({ id: 'n1' } as any, 'ent1')

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(expect.arrayContaining([]))
    })
  })

  describe('actualizarReferencias', () => {
    it('debería actualizar las referencias del nodo', () => {
      const nodo = {
        idRecurso: 'old-id',
        configuracion: {
          firma: { tipoFirma: 'token' },
        },
      } as any

      const referencias = {
        'old-id': 'new-id',
      }

      const result = service.actualizarReferencias(nodo, referencias)

      expect(result).toBeDefined()
      expect(result.idRecurso).toBe('new-id')
      expect(result.configuracion.firma.tipoFirma).toBe('token')
    })
  })
})
