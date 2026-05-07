import { MigrationInterface, QueryRunner } from 'typeorm'

export class Asignacion1755005451207 implements MigrationInterface {
  name = 'Asignacion1755005451207'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_certificaciones" ADD COLUMN "id_entidad_actual" uuid NOT NULL`
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "tramites"."tramite_certificaciones"."id_entidad_actual" IS 'id de la entidad actual donde se encuentra el trámite'`
    )

    await queryRunner.query(
      `CREATE TABLE "tramites"."tramite_entidades" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(), 
        "_estado" character varying(255) NOT NULL, 
        "_transaccion" character varying(30) NOT NULL, 
        "_usuario_creacion" uuid NOT NULL, 
        "_fecha_creacion" TIMESTAMP NOT NULL DEFAULT now(), 
        "_usuario_modificacion" uuid, 
        "_fecha_modificacion" TIMESTAMP DEFAULT now(), 
        "id_tramite_certificacion" uuid NOT NULL, 
        "id_entidad" uuid NOT NULL, 
      CONSTRAINT "PK_tramites_entidades" PRIMARY KEY ("id")); 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."_estado" IS 'Estado del registro'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."_transaccion" IS 'Tipo de operación ejecutada'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."_usuario_creacion" IS 'Id de usuario que creó el registro'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."_fecha_creacion" IS 'Fecha de creación'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."_usuario_modificacion" IS 'Id de usuario que realizó una modificación';
      COMMENT ON COLUMN "tramites"."tramite_entidades"."_fecha_modificacion" IS 'Fecha en que se realizó una modificación'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."id" IS 'Código único'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."id_tramite_certificacion" IS 'Identificador referencial del tramite certificacion'; 
      COMMENT ON COLUMN "tramites"."tramite_entidades"."id_entidad" IS 'Identificador referencial de la entidad'`
    )
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_certificaciones" ADD CONSTRAINT "FK_tramite_entidad_actual" FOREIGN KEY ("id_entidad_actual") REFERENCES "entidades"."entidades"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_entidades" ADD CONSTRAINT "FK_tramite_entidad_certificacion" FOREIGN KEY ("id_tramite_certificacion") REFERENCES "tramites"."tramite_certificaciones"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_entidades" ADD CONSTRAINT "FK_tramite_entidad_entidad" FOREIGN KEY ("id_entidad") REFERENCES "entidades"."entidades"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TYPE proyecto.decision_tipo_enum ADD VALUE 'DERIVACION'`
    )
    await queryRunner.query(`
      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/tramites-certificaciones/:idTramiteCertificacion/reasignar-agencias', 'PATCH', 'backend', NULL, NULL, NULL);

      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/entidades/agencias', 'GET', 'backend', NULL, NULL, NULL);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
