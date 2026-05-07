import { MigrationInterface, QueryRunner } from 'typeorm'
import { Parametro } from '@/application/parametro/entity'
import { USUARIO_SISTEMA } from '@/common/constants'

export class insertsParametros1617820337609 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // TIPO DOCUMENTO
    const items = [
      {
        id: '129a073b-36bf-414d-91a8-0d18d64dc930',
        codigo: 'CI',
        nombre: 'Cédula de identidad',
        grupo: 'TD',
        descripcion: 'Cédula de Identidad',
        _transaccion: 'SEEDS',
      },
      {
        id: 'd4cbf61a-b1b3-46bc-bbe3-49f9fabf63f0',
        codigo: 'CIE',
        nombre: 'Cédula de identidad de extranjero',
        grupo: 'TD',
        descripcion: 'Cédula de identidad de extranjero',
        _transaccion: 'SEEDS',
      },
      // APPS
      {
        id: 'eedc116b-d376-4ec2-a107-de85ea4c0b8b',
        codigo: 'TAPP-B',
        nombre: 'Backend',
        grupo: 'TAPP',
        descripcion: 'Backend',
        _transaccion: 'SEEDS',
      },
      {
        id: '162e50b7-95bd-4259-8190-c1283d30d370',
        codigo: 'TAPP-F',
        nombre: 'Frontend',
        grupo: 'TAPP',
        descripcion: 'Frontend',
        _transaccion: 'SEEDS',
      },
      // ACCIONES
      // FRONTEND
      {
        id: 'ed24c24e-3c20-4cb4-9190-489af27b7260',
        codigo: 'TACCF-R',
        nombre: 'read',
        grupo: 'TACCF',
        descripcion: 'READ',
        _transaccion: 'SEEDS',
      },
      {
        id: '6da866eb-7124-41d0-b9e1-5dab59453be0',
        codigo: 'TACCF-U',
        nombre: 'update',
        grupo: 'TACCF',
        descripcion: 'UPDATE',
        _transaccion: 'SEEDS',
      },
      {
        id: '4bd350e2-daae-416e-a205-8003567e0014',
        codigo: 'TACCF-C',
        nombre: 'create',
        grupo: 'TACCF',
        descripcion: 'CREATE',
        _transaccion: 'SEEDS',
      },
      {
        id: '7c1ee550-e781-4566-be07-86f4f83351d5',
        codigo: 'TACCF-D',
        nombre: 'delete',
        grupo: 'TACCF',
        descripcion: 'DELETE',
        _transaccion: 'SEEDS',
      },
      // BACKEND
      {
        id: '52884dc4-0d3e-4aef-85d3-fb3974ce80b3',
        codigo: 'TACCB-G',
        nombre: 'GET',
        grupo: 'TACCB',
        descripcion: 'GET',
        _transaccion: 'SEEDS',
      },
      {
        id: '50d78aee-b97a-4328-bc1c-f7fe1d69de37',
        codigo: 'TACCB-U',
        nombre: 'UPDATE',
        grupo: 'TACCB',
        descripcion: 'UPDATE',
        _transaccion: 'SEEDS',
      },
      {
        id: '1ea35b7b-6aee-4c6b-8264-61287f1b10d0',
        codigo: 'TACCF-P',
        nombre: 'PATCH',
        grupo: 'TACC',
        descripcion: 'PATCH',
        _transaccion: 'SEEDS',
      },
      {
        id: '467746b7-b7b8-4ce9-b53b-191ddaec6894',
        codigo: 'TACCB-C',
        nombre: 'POST',
        grupo: 'TACCB',
        descripcion: 'POST',
        _transaccion: 'SEEDS',
      },
      {
        id: 'ac873e46-27db-4cfb-b531-f5e8889f9a7c',
        codigo: 'TACCB-D',
        nombre: 'DELETE',
        grupo: 'TACCB',
        descripcion: 'DELETE',
        _transaccion: 'SEEDS',
      },
      //FORMULARIO DESARROLLADOR
      //Tipo Validacion
      {
        id: '45b34f5e-93c1-4d38-afb9-3c25c29264e1',
        codigo: 'TV-T',
        nombre: 'Solo texto',
        grupo: 'TIPO-VALIDACION',
        descripcion: 'Validacion de entrada solo texto',
      },
      {
        id: '45b34f5e-93c1-4d38-afb9-3c25c29264e2',
        codigo: 'TV-N',
        nombre: 'Numero',
        grupo: 'TIPO-VALIDACION',
        descripcion: 'Validacion de entrada solo numero',
      },
      {
        id: '45b34f5e-93c1-4d38-afb9-3c25c29264e3',
        codigo: 'TV-A',
        nombre: 'Alfanumerico',
        grupo: 'TIPO-VALIDACION',
        descripcion: 'Validacion de entrada alfanumerico',
      },
      {
        id: '45b34f5e-93c1-4d38-afb9-3c25c29264e4',
        codigo: 'TV-F',
        nombre: 'Fecha',
        grupo: 'TIPO-VALIDACION',
        descripcion: 'Validacion de entrada de tipo fecha',
      },
      {
        id: '45b34f5e-93c1-4d38-afb9-3c25c29264e5',
        codigo: 'TV-P',
        nombre: 'Patron',
        grupo: 'TIPO-VALIDACION',
        descripcion: 'Validacion de entrada validado por una expresion regular',
      },
      {
        id: '2fa006e1-e62b-4bcd-8767-58398859da2a',
        codigo: 'M',
        nombre: 'Masculino',
        grupo: 'GE',
        descripcion: 'Masculino',
        _transaccion: 'SEEDS',
      },
      {
        id: '6eddee9b-4f73-4832-94c5-b6710cd73cd1',
        codigo: 'F',
        nombre: 'Femenino',
        grupo: 'GE',
        descripcion: 'Femenino',
        _transaccion: 'SEEDS',
      },
      // Extensiones documento
      {
        id: 'bf51788a-3efb-49cf-8751-7dd9ff388bf9',
        codigo: 'pdf',
        nombre: 'pdf',
        grupo: 'E-DOC',
        descripcion: 'Dcoumento pdf',
        _transaccion: 'SEEDS',
      },
      {
        id: '3d733b1c-b9e7-4e15-aa95-341de501a66d',
        codigo: 'csv',
        nombre: 'csv',
        grupo: 'E-DOC',
        descripcion: 'Documento csv',
        _transaccion: 'SEEDS',
      },
      {
        id: '81e42993-9271-431d-9dc9-30813ededa96',
        codigo: 'odt',
        nombre: 'odt',
        grupo: 'E-DOC',
        descripcion: 'Documento odt',
        _transaccion: 'SEEDS',
      },
      {
        id: '7cd130fd-f43e-4899-b682-8896dbae08cf',
        codigo: 'ods',
        nombre: 'ods',
        grupo: 'E-DOC',
        descripcion: 'Documento ods',
        _transaccion: 'SEEDS',
      },
      {
        id: '9a534e2d-f0f1-4b1e-b1e3-49d2570ed3f6',
        codigo: 'odp',
        nombre: 'odp',
        grupo: 'E-DOC',
        descripcion: 'Documento odp',
        _transaccion: 'SEEDS',
      },
      // Extensiones imagen
      {
        id: 'b97d900e-ef6e-4550-a385-b06a2bc892c9',
        codigo: 'svg',
        nombre: 'svg',
        grupo: 'E-IMG',
        descripcion: 'Imagen svg',
        _transaccion: 'SEEDS',
      },
      {
        id: 'a0e48c38-c1d0-4d1c-9c46-7a5a75f58277',
        codigo: 'png',
        nombre: 'png',
        grupo: 'E-IMG',
        descripcion: 'Imagen png',
        _transaccion: 'SEEDS',
      },
      {
        id: '2e6d0724-6b7e-4c21-8e80-fcd90c643b32',
        codigo: 'jpg',
        nombre: 'jpg',
        grupo: 'E-IMG',
        descripcion: 'Imagen jpg',
        _transaccion: 'SEEDS',
      },
      // Monedas
      {
        id: 'a69d129c-be77-41af-b1af-c7dbf51666fc',
        codigo: 'Bs',
        nombre: 'Bolivianos',
        grupo: 'MONEDA',
        descripcion: 'Moneda en bolivianos',
        extraData: {
          cambio: '1.00',
        },
        _transaccion: 'SEEDS',
      },
      {
        id: '2b4b506b-b7c1-4346-8344-24d4960c5db0',
        codigo: '$',
        nombre: 'Dolares',
        grupo: 'MONEDA',
        descripcion: 'Moneda en dolares',
        extraData: {
          cambio: '6.99',
        },
        _transaccion: 'SEEDS',
      },
      {
        id: 'abf632cf-6dc8-472d-a3e8-da0c64b13abc',
        codigo: 'UFV',
        nombre: 'UFVs',
        grupo: 'MONEDA',
        descripcion: 'Moneda en UNIDAD DE FOMENTO DE VIVIENDA (UFV)',
        extraData: {
          cambio: '2,52',
        },
        _transaccion: 'SEEDS',
      },
      {
        id: '8165ab00-0c9c-4290-908a-316269a2b91d',
        codigo: 'PAGO',
        nombre: 'Componente de pago',
        grupo: 'PARAM',
        descripcion: 'Paramétrica para el componente de pago',
        _transaccion: 'SEEDS',
      },
      {
        id: '23a9aab3-2c6a-41dc-b0d5-446e78e70a55',
        codigo: 'QR',
        nombre: 'Configuración QR',
        grupo: 'PARAM',
        descripcion: 'Paramétrica para el generación de QRs',
        _transaccion: 'SEEDS',
      },
    ]
    const parametros = items.map((item) => {
      return new Parametro({
        id: item.id,
        codigo: item.codigo,
        nombre: item.nombre,
        grupo: item.grupo,
        descripcion: item.descripcion,
        extraData: item.extraData,
        estado: 'ACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(parametros)
  }

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
