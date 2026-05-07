> <p><a href="./../../README.md">Documentación</a> / <a href="./../secuencias.md">Diagrama de secuencias</a> / Formulario y llave</p>

# Diagramas de documentos

## Guardado de documento (formularios y certificados)
```mermaid
sequenceDiagram
    title Guardar documento
    autonumber

    participant Frontend
    participant Backend
    participant Minio as MinIO
    participant DB as Base de datos

    Frontend->>Backend: Guardar documento
    activate Backend
    Backend->>DB: Obtener idEntidad (entidad raiz)
    activate DB
    DB-->>Backend: Retorna idEntidad (entidad raiz)
    deactivate DB
    Backend->>Backend: Calcula el hash del documento

    Backend->>Backend: Codifica el documento en base 64
    Backend->>Minio: Guardar el esquema del documento codificado
    activate Minio
    Minio-->>Backend: Archivo guardado
    deactivate Minio

    Backend->>DB: Guardar el formulario
    activate DB
    DB-->>Backend: Confirmación de formulario guardado
    deactivate DB

    Backend-->>Frontend: Documento guardado
    deactivate Backend
```

## Obtención de documento (formularios y certificados)
```mermaid
sequenceDiagram
    title Obtener documento
    autonumber

    participant Frontend
    participant Backend
    participant DB as Base de datos
    participant Minio as MinIO

    Frontend->>Backend: Obtener documento + idFormulario
    activate Backend
    Backend->>DB: Obtener formulario + idFormulario
    activate DB
    DB-->>Backend: Retorna formulario
    deactivate DB

    Backend->>DB: Obtener idEntidad (entidad raiz)
    activate DB
    DB-->>Backend: Retorna idEntidad (entidad raiz)
    deactivate DB

    Backend->>Minio: Obtener archivo con el esquema del documento
    activate Minio
    Minio-->>Backend: Retorna archivo con el esquema del documento codificado
    deactivate Minio

    Backend->>Backend: Decodifica el esquema del documento
    Backend->>Backend: Verifica la integridad del esquema del documento con el hash

    break Si el hash no coincide
        Backend-->>Frontend: El documento ha sido manipulado
    end

    Backend-->>Frontend: Devuelve el documento
    deactivate Backend
```
