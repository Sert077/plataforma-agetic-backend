import { MigrationInterface, QueryRunner } from 'typeorm'

export class NodoDerivador1751638779515 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('motor.nodos')
    const checkConstraint = table?.checks.find((chk) =>
      chk.expression?.includes('tipo')
    )

    if (checkConstraint) {
      await queryRunner.query(
        `ALTER TABLE motor.nodos DROP CONSTRAINT "${checkConstraint.name}";`
      )
    }

    await queryRunner.query(`
      ALTER TABLE motor.nodos
      ADD CONSTRAINT "CHK_tipo_nodo" CHECK (
        tipo::text = ANY (
          ARRAY[
            'inicio',
            'fin',
            'formulario',
            'iop',
            'ppe',
            'decision',
            'certificado',
            'mensajeria',
            'tarea',
            'derivador'
          ]::text[]
        )
      );
    `)

    await queryRunner.query(`
      INSERT INTO usuarios.casbin_rule (ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES ('p', 'ADMINISTRADOR UNIDAD', '/api/entidades/agencias', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(
      `CREATE TABLE "motor"."plantillas" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(), 
        "_estado" character varying(255) NOT NULL, 
        "_transaccion" character varying(30) NOT NULL, 
        "_usuario_creacion" uuid NOT NULL, 
        "_fecha_creacion" TIMESTAMP NOT NULL DEFAULT now(), 
        "_usuario_modificacion" uuid, 
        "_fecha_modificacion" TIMESTAMP DEFAULT now(), 
        "nombre" character varying(255) NOT NULL, 
        "id_nodo" uuid NOT NULL, 
        "id_entidad" uuid NOT NULL, 
        CONSTRAINT "PK_plantillas_id" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_plantillas_estado" CHECK (_estado IN ('ACTIVO','INACTIVO')),
        CONSTRAINT "REL_plantillas_nodo" UNIQUE ("id_nodo"));
      COMMENT ON COLUMN "motor"."plantillas"."_estado" IS 'Estado del registro'; 
      COMMENT ON COLUMN "motor"."plantillas"."_transaccion" IS 'Tipo de operación ejecutada'; 
      COMMENT ON COLUMN "motor"."plantillas"."_usuario_creacion" IS 'Id de usuario que creó el registro'; 
      COMMENT ON COLUMN "motor"."plantillas"."_fecha_creacion" IS 'Fecha de creación'; 
      COMMENT ON COLUMN "motor"."plantillas"."_usuario_modificacion" IS 'Id de usuario que realizó una modificación'; 
      COMMENT ON COLUMN "motor"."plantillas"."_fecha_modificacion" IS 'Fecha en que se realizó una modificación'; 
      COMMENT ON COLUMN "motor"."plantillas"."id" IS 'Identificador único del plantilla'; 
      COMMENT ON COLUMN "motor"."plantillas"."nombre" IS 'Nombre de la plantilla'; 
      COMMENT ON COLUMN "motor"."plantillas"."id_nodo" IS 'Clave foránea que referencia la tabla de nodos'; 
      COMMENT ON COLUMN "motor"."plantillas"."id_entidad" IS 'Clave foránea que referencia la tabla de entidades';`
    )

    await queryRunner.query(
      `ALTER TABLE "motor"."plantillas" ADD CONSTRAINT "FK_plantillas_nodo" FOREIGN KEY ("id_nodo") REFERENCES "motor"."nodos"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "motor"."plantillas" ADD CONSTRAINT "FK_plantillas_entidad" FOREIGN KEY ("id_entidad") REFERENCES "entidades"."entidades"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )

    await queryRunner.query(`
      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/plantillas', 'GET', 'backend', NULL, NULL, NULL);

      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/plantillas/:id', 'GET', 'backend', NULL, NULL, NULL);
       
      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/plantillas/:id/inactivacion', 'PATCH', 'backend', NULL, NULL, NULL);`)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
