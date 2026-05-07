> <p><a href="../README.md">Documentación</a> / Diagrama C4</p>

# Diagrama C4

## 1. Diagrama de contexto

```mermaid
C4Context
title Diagrama de contexto - Plataforma de Trámites de Certificación

Person(administrador, "Administrador", "Funcionario")
Person(plataforma, "Administrador Plataforma", "Funcionario")
Person(entidad, "Administrador Entidad", "Funcionario")
Person(unidad, "Administrador Unidad", "Funcionario")
Person(operador, "Operador", "Funcionario")
Person(supervisor, "Supervisor", "Funcionario")
Person(solicitante, "Solicitante", "Ciudadano")

System(ptc, "Plataforma de Trámites de Certificación", "Permite configurar y gestionar trámites de certificación")

Enterprise_Boundary(extServices, "Servicios externos") {
    System_Ext(ciudadania, "Ciudadania Digital", "Proveedor de identidad.")
    System_Ext(iop, "IOP", "Plataforma de Interoperabilidad.")
    System_Ext(mensajeria, "MENSAJERIA", "Plataforma de Mensajeria.")
    System_Ext(reporteador, "REPORTEADOR", "Servicio de reportes.")
    System_Ext(pasarela_pagos, "PPE", "Pasarela de Pagos del Estado.")
    System_Ext(aprobaciones, "APROBACIONES", "Servicio de Aprobaciones.")
    System_Ext(firmador, "FIRMATIC", "Servicio de firmas digitales por token.")
    System_Ext(firma, "FIRMADOR", "Servicio de firmas digitales.")
}

Rel(administrador, ptc, "Usa")
Rel(plataforma, ptc, "Usa")
Rel(entidad, ptc, "Usa")
Rel(unidad, ptc, "Usa")
Rel(operador, ptc, "Usa")
Rel(supervisor, ptc, "Usa")
Rel(solicitante, ptc, "Usa")

Rel(ptc, ciudadania, "OAuth2")
Rel(ptc, iop, "Rest")
Rel(ptc, mensajeria, "Rest")
Rel(ptc, reporteador, "Rest")
Rel(ptc, pasarela_pagos, "Rest")
Rel(ptc, aprobaciones, "Rest")
Rel(ptc, firmador, "Rest")
Rel(ptc, firma, "Rest")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

```

## 2. Diagrama de contenedores

```mermaid
C4Context
title Diagrama de contenedores - Plataforma de Trámites de Certificación

Person(funcionario, "Funcionario", "Funcionario")
Person(solicitante, "Solicitante", "Ciudadano")

System_Boundary(ptc, "Plataforma de trámites de certificación") {
  System(frontend, "Frontend", "Nextjs")
  System(backend, "Backend", "Nestjs")

  ContainerDb(postgresDB, "Base de datos", "Postgresql")
  Boundary(servicios_internos, "Servicios internos"){
    Container(minio, "MINIO", "Servicio de MINIO.")
    Container(nfs, "NFS", "Servicio de NFS.")
    Container(redis, "REDIS", "Servicio de caché en memoria.")
    Container(rabbit, "RABBIT MQ", "Servicio de Rabbit MQ.")
    System(msConector, "MS Conector Vault", "Servicio que conecta al vault.")
    Container(vault, "VAULT", "Servicio de Vault.")
  }
}

Enterprise_Boundary(extServices, "Servicios externos") {
    System_Ext(firmador, "FIRMATIC", "Servicio de firmas digitales por token.")
    System_Ext(ciudadania, "Ciudadania Digital", "Proveedor de identidad.")
    System_Ext(iop, "IOP", "Plataforma de Interoperabilidad.")
    System_Ext(reporteador, "REPORTEADOR", "Servicio de reportes.")
    System_Ext(mensajeria, "MENSAJERIA", "Plataforma de Mensajeria.")
    System_Ext(pasarela_pagos, "PPE", "Pasarela de Pagos del Estado.")
    System_Ext(aprobaciones, "APROBACIONES", "Servicio de Aprobaciones.")
    System_Ext(firma, "FIRMADOR", "Servicio de firmas digitales.")
}

Rel(funcionario, frontend, "Usa")
Rel(solicitante, frontend, "Usa")
Rel(frontend, backend, "Consume servicios")
Rel(frontend, firmador, "Usa")

Rel(backend, postgresDB, "Lee y escribe")

Rel(backend, minio, "Gestiona archivos")
Rel(backend, nfs, "Gestiona archivos")
Rel(backend, rabbit, "Usa")
Rel(rabbit, msConector, "Usa")
Rel(msConector, vault, "Usa")
Rel(backend, redis, "Lee y escribe en caché de")


Rel(backend, ciudadania, "Autentica vía OAuth2")
Rel(backend, iop, "Consume API")
Rel(backend, mensajeria, "Consume API")
Rel(backend, reporteador, "Consume API")
Rel(backend, pasarela_pagos, "Consume API")
Rel(backend, aprobaciones, "Consume API")
Rel(backend, reporteador, "Consume API")
Rel(backend, firma, "Consume API")



UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="3")


```
