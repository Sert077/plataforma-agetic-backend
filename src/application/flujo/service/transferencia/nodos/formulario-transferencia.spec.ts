import { Test, TestingModule } from '@nestjs/testing'
import { FormularioTransferencia } from './formulario-transferencia'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'

describe('FormularioTransferencia', () => {
  let service: FormularioTransferencia
  const formularioService = {
    obtenerFormularioPorId: jest.fn(),
  }
  const archivoService = {
    obtener: jest.fn(),
  }
  const peticionService = {
    obtenerPorId: jest.fn(),
  }
  const credencialService = {
    obtenerCredencialPorId: jest.fn(),
  }
  const grupoService = {
    buscarPorId: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FormularioTransferencia,
        {
          provide: FormularioService,
          useValue: formularioService,
        },
        {
          provide: PeticionService,
          useValue: peticionService,
        },
        {
          provide: CredencialService,
          useValue: credencialService,
        },
        {
          provide: ArchivoService,
          useValue: archivoService,
        },
        {
          provide: GrupoService,
          useValue: grupoService,
        },
      ],
    }).compile()

    service = module.get<FormularioTransferencia>(FormularioTransferencia)
  })

  describe('obtenerRecursos', () => {
    it('Debería retornar los recursos de formulario', async () => {
      formularioService.obtenerFormularioPorId.mockResolvedValue({
        id: 'cer1',
        contenedor: {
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
        },
        servicios: ['p1', 'p2'],
      })
      peticionService.obtenerPorId.mockResolvedValue({
        id: 'p1',
        encabezados: [{ clave: 'e1', valor: 'token', dinamico: true }],
        tipo: 'CIFRADO',
        configuracion: {
          iop: { prod: { token: 'token' }, test: { token: 'token' } },
        },
      })
      credencialService.obtenerCredencialPorId.mockResolvedValue({
        id: 'c1',
      })
      grupoService.buscarPorId.mockResolvedValue({ id: 'g1' })
      archivoService.obtener.mockResolvedValue({ id: 'img1' })

      const result = await service.obtenerRecursos(
        {
          id: 'n1',
          idRecurso: 'form1',
          asignacionesPermisos: [{ idGrupo: 'g1' }],
        } as any,
        'ent1'
      )

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ tabla: 'formularios' }),
          expect.objectContaining({ tabla: 'peticiones' }),
          expect.objectContaining({ tabla: 'credenciales' }),
          expect.objectContaining({ tabla: 'grupos' }),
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
      } as any

      const referencias = {
        'old-id': 'new-id',
      }

      const result = service.actualizarReferencias(nodo, referencias)

      expect(result).toBeDefined()
      expect(result.idRecurso).toBe('new-id')
    })
  })
})
