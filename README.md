# Plataforma trámites de certificación

<p>
  <a href="./">
    <img src="https://img.shields.io/badge/version-v1.0.0-blue" alt="Versión">
  </a>
  <a href="./LICENSE">
      <img src="https://img.shields.io/static/v1?label=license&message=LPG%20-%20Bolivia&color=green" alt="Licencia: LPG - Bolivia" />
  </a>
</p>

## Descripción general

El backend del Proyecto Plataforma de Trámites y Certificaciones es una plataforma que implementa diferentes tipos de roles: Administrador de plataforma, Administrador de entidad, Administrador de unidad, Operador, Supervisor y Ciudadano, cada uno con sus propias funciones y responsabilidades, proporciona un sistema de creación de tramites, formularios, flujos, credenciales, certificados, pagos y fimas digitales para brindar la gestión de trámites de certificación de cada entidad.

## Tecnologías

| Nombre      | Descripción                                                       | Sitio Web                  |
| ----------- | ----------------------------------------------------------------- | -------------------------- |
| NestJS      | Framework de Node.js con TypeScript para aplicaciones escalables. | https://nestjs.com         |
| Jest        | Framework de prueba de JavaScript de fácil uso.                   | https://jestjs.io          |
| Passport.js | Middleware de autenticación para Node.js.                         | http://www.passportjs.org  |
| OpenAPI     | Estándar de descripción de API para documentación.                | https://www.openapis.org   |
| TypeORM     | ORM para TypeScript y JavaScript para bases de datos.             | https://typeorm.io         |
| PinoJs      | Registro eficiente para aplicaciones Node.js.                     | https://getpino.io         |
| Casbin      | Biblioteca de control de acceso flexible.                         | https://casbin.org         |
| PostgreSQL  | Sistema de gestión de bases de datos relacional.                  | https://www.postgresql.org |
| Docker      | Plataforma de contenedorización para empaquetar aplicaciones.     | https://www.docker.com     |

## Recursos, herramientas y servicios externos

| Tecnológia         | Descripción                                                           |
| ------------------ | --------------------------------------------------------------------- |
| `RabbitMQ`         | Brocker de mensajería para comunicación asíncrona entre aplicaciones. |
| `Redis`            | Base de datos en memoria para almacenamiento de datos clave-valor.    |
| `Segip`            | Contrastar datos del ciudadano.                                       |
| `Aprobaciones CD3` | Servicio de aprobación de documentos de Ciudadanía Digital.           |
| `Firmatic`         | Firma digital por token.                                              |
| `Firmador`         | Firma digital con certificado .p12.                                   |
| `Reporteador`      | Generador de documentos Pdf.                                          |
| `Vault`            | Administrador y cifrado de llaves.                                    |
| `MinIO`            | Gestionador de documentos S3                                          |
| `Mosparo`          | Protección por captcha para formularios públicos                      |

## Documentación

Documentación relacionada con el proyecto:

1. [Instalación y Configuración](INSTALL.md)
2. [Documentación](/docs/README.md)

   - [Arquitectura](/docs/arquitectura/arquitectura.md)
   - [Diagramas C4](/docs/arquitectura/DiagramaC4.md)
   - [Modelado de datos](/docs/database/DiagramaDB.md)
   - [Diccionario de datos](/docs/database/DiccionarioDatos.md)
   - [Diagrama de secuencias](/docs/secuencias/secuencias.md)
   - [Documentación de Permisos](/docs/permisos.md)
   - [Documentación de APIS](/docs/openapi.yaml)

## Manuales 

Manuales de usuario:

1. [MANUAL DE USUARIO - PLATAFORMA DE TRÁMITES DE CERTIFICACIÓN (PTC) (ROL ADMINISTRADOR DE ENTIDAD)](/docs/manuales/MANUAL%20DE%20USUARIO%20-%20PLATAFORMA%20DE%20TRÁMITES%20DE%20CERTIFICACIÓN%20(PTC)%20(ROL%20ADMINISTRADOR%20DE%20ENTIDAD).pdf)
2. [MANUAL DE USUARIO - PLATAFORMA DE TRÁMITES DE CERTIFICACIÓN (PTC) (ROL ADMINISTRADOR DE PLATAFORMA)](/docs/manuales/MANUAL%20DE%20USUARIO%20-%20PLATAFORMA%20DE%20TRÁMITES%20DE%20CERTIFICACIÓN%20(PTC)%20(ROL%20ADMINISTRADOR%20DE%20PLATAFORMA).pdf)
3. [MANUAL DE USUARIO - PLATAFORMA DE TRÁMITES DE CERTIFICACIÓN (PTC) (ROL ADMINISTRADOR DE UNIDAD)](/docs/manuales/MANUAL%20DE%20USUARIO%20-%20PLATAFORMA%20DE%20TRÁMITES%20DE%20CERTIFICACIÓN%20(PTC)%20(ROL%20ADMINISTRADOR%20DE%20UNIDAD).pdf)
4. [MANUAL DE USUARIO - PLATAFORMA DE TRÁMITES DE CERTIFICACIÓN (PTC) (ROL OPERADOR)](/docs/manuales/MANUAL%20DE%20USUARIO%20-%20PLATAFORMA%20DE%20TRÁMITES%20DE%20CERTIFICACIÓN%20(PTC)%20(ROL%20OPERADOR).pdf)
5. [MANUAL DE USUARIO - PLATAFORMA DE TRÁMITES DE CERTIFICACIÓN (PTC) (ROL SOLICITANTE PORTAL PÚBLICO)](/docs/manuales/MANUAL%20DE%20USUARIO%20-%20PLATAFORMA%20DE%20TRÁMITES%20DE%20CERTIFICACIÓN%20(PTC)%20(ROL%20SOLICITANTE%20PORTAL%20PÚBLICO).pdf)
6. [MANUAL DE USUARIO - PLATAFORMA DE TRÁMITES DE CERTIFICACIÓN (PTC) (ROL SUPERVISOR)](/docs/manuales/MANUAL%20DE%20USUARIO%20-%20PLATAFORMA%20DE%20TRÁMITES%20DE%20CERTIFICACIÓN%20(PTC)%20(ROL%20SUPERVISOR).pdf)



## Comandos útiles

1. Crea la base de datos desde cero (con docker)

   ```bash
   $ npm run db:create
   ```

2. Generación del diagrama ERD (deshabilitado hasta tener soporte para TypeOrm 0.3)

   [//]: # 'TODO: Actualizar soporte TypeOrm 0.3 para generar diagramas'

   ```bash
   $ npm run db:diagram
   ```

3. Generación de documentación

   ```bash
   $ npm run compodoc
   ```

## Changelog

1. Generar tag y archivo CHANGELOG. `patch (0.0.x) | minor (0.x.0) | major (x.0.0)`

   ```bash
   $ npm run release -- --release-as patch
   ```

2. Guardar los tags generados

   ```bash
   $ git push --follow-tags origin master
   ```

## Licencia

[LGP-Bolivia](LICENSE).

## Información de contacto

- contacto@agetic.gob.bo
