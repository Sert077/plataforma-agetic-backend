import { USUARIO_SISTEMA } from '@/common/constants'
import { BaseException } from '@/core/logger'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class Reportes1755005466302 implements MigrationInterface {
  name = 'Reportes1755005466302'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            INSERT INTO usuarios.modulos 
            (id, nombre, url, label, propiedades, _usuario_creacion ,_fecha_creacion, _estado, _transaccion)
            VALUES (
              DEFAULT,
              'metricas',
              '/metricas',
              'Métricas',
              '{
                  "descripcion": "Sección de métricas del sistema",
                  "orden": 7
              }',
              '${USUARIO_SISTEMA}',
              DEFAULT,
              'ACTIVO',
              'SEEDS'
            );`)

    const ID: Array<{ id: string }> = await queryRunner.query(
      `SELECT id FROM usuarios.modulos as m WHERE m.nombre = 'metricas' AND m.url = '/metricas'`
    )

    if (!ID || (ID.length ?? 0) !== 1) {
      throw new BaseException('No se ha encontrado el id')
    }

    await queryRunner.query(`
            INSERT INTO usuarios.modulos 
            (id, id_modulo, nombre, url, label, propiedades, _usuario_creacion ,_fecha_creacion, _estado, _transaccion)
            VALUES (
              DEFAULT,
              ${ID[0].id},
              'reportes',
              '/admin/reportes',
              'Reportes',
              '{
                  "icono": "solar:chart-bold-duotone",
                  "descripcion": "Generación de reportes de la entidad",
                  "orden": 1
              }',
              '${USUARIO_SISTEMA}',
              DEFAULT,
              'ACTIVO',
              'SEEDS'
            );`)

    // Permisos Frontend
    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR PLATAFORMA', '/admin/reportes', 'read', 'frontend', NULL, NULL, NULL);
        
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR ENTIDAD', '/admin/reportes', 'read', 'frontend', NULL, NULL, NULL);
        
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/admin/reportes', 'read', 'frontend', NULL, NULL, NULL);
        
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/admin/reportes', 'read', 'frontend', NULL, NULL, NULL);`)

    // Permisos Backend listado entidades
    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR PLATAFORMA', '/api/entidades/listado/reportes', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR ENTIDAD', '/api/entidades/listado/reportes', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/entidades/listado/reportes', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/entidades/listado/reportes', 'GET', 'backend', NULL, NULL, NULL);`)

    // Permisos Backend listado trámites publicados
    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR PLATAFORMA', '/api/tramites/listar/publicados', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR ENTIDAD', '/api/tramites/listar/publicados', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/tramites/listar/publicados', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/tramites/listar/publicados', 'GET', 'backend', NULL, NULL, NULL);`)

    // Permisos Backend reportes
    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR PLATAFORMA', '/api/reporte', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR ENTIDAD', '/api/reporte', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/reporte', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/reporte', 'GET', 'backend', NULL, NULL, NULL);
        
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR PLATAFORMA', '/api/reporte/csv/:tipo', 'GET', 'backend', NULL, NULL, NULL);
        
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR ENTIDAD', '/api/reporte/csv/:tipo', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/reporte/csv/:tipo', 'GET', 'backend', NULL, NULL, NULL);
        
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/reporte/csv/:tipo', 'GET', 'backend', NULL, NULL, NULL);`)

    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR PLATAFORMA', '/api/reporte/fecha-refresco', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR ENTIDAD', '/api/reporte/fecha-refresco', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/reporte/fecha-refresco', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/reporte/fecha-refresco', 'GET', 'backend', NULL, NULL, NULL);`)

    // Permisos Backend operadores
    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/usuarios/operadores', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/usuarios/operadores', 'GET', 'backend', NULL, NULL, NULL);`)

    // Modificaciones de trámite certificación
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_certificaciones" ADD COLUMN "fecha_conclusion" timestamp WITHOUT TIME ZONE null`
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "tramites"."tramite_certificaciones"."fecha_conclusion" IS 'Fecha de conclusión del trámite'`
    )

    // Modificaciones de trámite paso
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_pasos" ADD COLUMN "fecha_inicio_atencion" timestamp WITHOUT TIME ZONE null`
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "tramites"."tramite_pasos"."fecha_inicio_atencion" IS 'Fecha de inicio de atención del paso'`
    )
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_pasos" ADD "fecha_conclusion_atencion" timestamp WITHOUT TIME ZONE null`
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "tramites"."tramite_pasos"."fecha_conclusion_atencion" IS 'Fecha de conclusion de atención del paso'`
    )

    // Modificación de flujos modalidad
    await queryRunner.query(`
			ALTER TABLE motor.flujos ADD COLUMN "tipo" varchar NOT NULL DEFAULT 'DIGITAL';
		`)
    await queryRunner.query(
      `COMMENT ON COLUMN "motor"."flujos"."tipo" IS 'Tipo del flujo'`
    )
    await queryRunner.query(
      `ALTER TABLE motor.flujos ADD CONSTRAINT "CHK_tipo_flujo" CHECK (tipo IN ('DIGITAL', 'ASISTIDO'));`
    )

    await queryRunner.query(`
      CREATE MATERIALIZED VIEW tramites.reportes AS
      select
        tc.codigo as codigo_tramite_certificacion,
        tc.id as id_tramite_certificacion,
        tc.id_usuario_solicitante as id_solicitante,
        concat(ps.nombres,' ',ps.primer_apellido,' ',ps.segundo_apellido) as nombre_solicitante,
        t.id as id_tramite,
        t.nombre as nombre_tramite,
        ee.id as id_entidad,
        ee.nombre as nombre_entidad,
        eu.id as id_unidad,
        eu.nombre as nombre_unidad,
        ea.id as id_agencia,
        ea.nombre as nombre_agencia,
        uo_tpo.id as id_usuario_paso,
        concat(po_tpo.nombres,' ',po_tpo.primer_apellido,' ',po_tpo.segundo_apellido) as nombre_usuario_paso,
        ur_tpo_e.id as id_agencia_atencion,
        ur_tpo_e.nombre as nombre_agencia_atencion,
        tpo.estado_bandeja as estado_bandeja_paso,
        tpo.estado_editable as estado_editable_paso,
        tpo.fecha_inicio_atencion as fecha_inicio_atencion,
        tpo.fecha_conclusion_atencion as fecha_conclusion_atencion,
        coalesce(g.es_solicitante, false) as es_solicitante_usuario_paso,
        tc._estado as estado_general,
        tc._fecha_creacion as fecha_creacion,
        tc.fecha_conclusion as fecha_conclusion,
        f.tipo as tipo_gestion,
        (tc.id_tramite_paso_actual = tpo.id) as es_paso_actual,
        mn.tipo as tipo_paso,
        now() as fecha_refresco
        from
          tramites.tramite_certificaciones tc
        left join usuarios.usuarios us on
          tc.id_usuario_solicitante = us.id
        left join usuarios.personas ps on
          ps.id = us.id_persona
        left join tramites.tramites t on
          tc.id_tramite = t.id
        left join entidades.entidades eu on
          eu.id = t.id_entidad
          and exists (
            select 1
            from entidades.cierres ce
            where ce.id_descendiente = eu.id and ce.profundidad = 1
          )
        left join entidades.cierres ce on
          ce.id_descendiente = eu.id
          and profundidad = 1
        left join entidades.entidades ee on
          ee.id = id_ancestro
        left join entidades.entidades ea on
          tc.id_entidad_actual = ea.id
          and exists (
            select 1
            from entidades.cierres c
            where c.id_descendiente = ea.id and c.profundidad >= 1
          )
        left join tramites.tramite_pasos tpo on
          tpo.id_tramite_certificacion = tc.id
        left join motor.nodos mn on
          tpo.id_nodo = mn.id
        left join usuarios.usuarios_roles ur_tpo on
          ur_tpo.id = tpo.id_usuario_rol
        left join usuarios.usuarios uo_tpo on
          ur_tpo.id_usuario = uo_tpo.id
        left join entidades.entidades  ur_tpo_e on
          ur_tpo_e.id = ur_tpo.id_entidad 
        left join usuarios.personas po_tpo on
          po_tpo.id = uo_tpo.id_persona
        left join usuarios.grupos g on
          g.id = tpo.id_grupo
        left join motor.flujos f on
          f.id = tc.id_flujo 
        where tpo._estado = 'ACTIVO' and tc._estado != 'INACTIVO'`)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
