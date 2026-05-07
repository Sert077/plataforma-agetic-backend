import { TipoDocumento, USUARIO_SISTEMA } from '@/common/constants'
import { TextService } from '@/common/lib/text.service'
import { Persona } from '@/core/usuario/entity/persona.entity'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import dayjs from 'dayjs'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class Usuario1759241067542 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const DEFAULT_PASS = '123'
    const pass = await TextService.encrypt(DEFAULT_PASS)

    const items = [
      {
        id: '7de306fd-2219-4631-a23b-0c890d734d68',
        usuario: '5066959',
        correoElectonico: '5066959@yopmail.com',
        persona: {
          tipoDocumento: TipoDocumento.CI,
          nroDocumento: '5066959',
          fechaNacimiento: '1994-06-01',
          nombres: 'LEIDY',
          primerApellido: 'APAZA',
          segundoApellido: 'CRUZ',
          telefono: '75481451',
          genero: 'F',
        },
      },
      {
        id: '0445fbf9-80af-41db-ad15-805b78520e41',
        usuario: '10794552',
        correoElectonico: '10794552@yopmail.com',
        persona: {
          tipoDocumento: TipoDocumento.CI,
          nroDocumento: '10794552',
          fechaNacimiento: '1957-10-31',
          nombres: 'OSCAR',
          primerApellido: 'AVIRIRI',
          segundoApellido: 'ATOYAY',
          telefono: '75445451',
          genero: 'M',
        },
      },
      {
        id: 'fb6530a5-4d81-483d-a305-77ba5b2e0832',
        usuario: '4194077',
        correoElectonico: '4194077@yopmail.com',
        persona: {
          tipoDocumento: TipoDocumento.CI,
          nroDocumento: '4194077',
          fechaNacimiento: '1963-06-27',
          nombres: 'HECTOR',
          primerApellido: 'COSTAS',
          segundoApellido: 'JIMENEZ',
          telefono: '68457451',
          genero: 'M',
        },
      },
      {
        id: '8ed8c951-401e-4df3-8eb6-81528643d061',
        usuario: '5137476',
        correoElectonico: '5137476@yopmail.com',
        persona: {
          tipoDocumento: TipoDocumento.CI,
          nroDocumento: '5137476',
          fechaNacimiento: '1994-05-25',
          nombres: 'EDWIN',
          primerApellido: 'IBARRA',
          segundoApellido: 'JILAMITA',
          telefono: '76812456',
          genero: 'M',
        },
      },
    ]

    for (const item of items) {
      const persona = new Persona({
        fechaNacimiento: dayjs(
          item.persona.fechaNacimiento,
          'YYYY-MM-DD'
        ).toDate(),
        genero: item.persona.genero,
        nombres: item.persona.nombres,
        nroDocumento: item.persona.nroDocumento,
        primerApellido: item.persona.primerApellido,
        segundoApellido: item.persona.segundoApellido,
        tipoDocumento: item.persona.tipoDocumento,
        estado: 'ACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
      const personaResult = await queryRunner.manager.save(persona)
      const usuario = new Usuario({
        id: item.id,
        ciudadaniaDigital: false,
        contrasena: pass,
        intentos: 0,
        usuario: item.usuario,
        correoElectronico: item.correoElectonico,
        idPersona: personaResult.id,
        estado: 'ACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(usuario)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
