> <p><a href="./../../README.md">Documentación</a> / <a href="./../secuencias.md">Diagrama de secuencias</a> / Comunicación de vault y minIo</p>

# Diagramas Vault - Minio

## Crear llave y secreto para una ENTIDAD

```mermaid
sequenceDiagram
    title Crear llave y secreto
    autonumber
    participant Frontend
    participant Backend
    participant MSConector
    participant Vault

    Frontend ->> Backend: Habilitar entidad
    activate Backend
    Backend ->> Backend: Crear entidad

    Backend ->> MSConector: crearSecretoEntidad(entidad.id)
    activate MSConector

    MSConector ->> Vault: Crear llave
    activate Vault
    Vault -->> MSConector: llave creada
    deactivate Vault

    MSConector ->> Vault: Crear secreto
    activate Vault
    Vault -->> MSConector: secreto creado
    deactivate Vault

    MSConector -->> Backend: Llave y secreto creado
    deactivate MSConector

    Backend -->> Frontend: Entidad habilitada
    deactivate Backend
```

## Guardar detalle del formulario

El detalle es la información llenada de cierto formulario. típicamente esta informacion es llenada por el solicitante.

```mermaid
sequenceDiagram
    title Guardar detalle del formulario
    autonumber
    participant Proceso
    participant Backend
    participant DB as Base de datos
    participant MinIO
    participant RabbitMQ
    participant MSConector
    participant Vault

    Proceso ->> Backend: Guardar detalle del formulario
    activate Backend

    Backend ->> DB: Obtener idEntidad (entidad raiz)
    activate DB
    DB-->>Backend: Retorna idEntidad (entidad raiz)
    deactivate DB

    Backend ->> Backend: Calcula el hash del nombre y archivo

    Backend ->> MinIO: Verificar si el archivo existe + nombre archivo
    activate MinIO
    Note right of MinIO: nombre archivo = <br>hash archivo + hash nombre
    MinIO -->> Backend: Retorna verificacion
    deactivate MinIO

    alt Si el archivo existe
        Backend -->> Proceso: El archivo ya existe
    end

    Backend ->> RabbitMQ: Cifrar detalle + idEntidad
    activate RabbitMQ
    RabbitMQ ->> MSConector: Cifrar detalle + idEntidad
    activate MSConector
    deactivate RabbitMQ

    MSConector ->> Vault: Obtener llave + idEntidad
    activate Vault
    Vault -->> MSConector: Retorna llave
    deactivate Vault

    MSConector ->> Vault: Cifrar detalle + llave
    activate Vault
    Vault -->> MSConector: Detalle cifrado
    deactivate Vault

    MSConector -->> RabbitMQ: Detalle cifrado
    activate RabbitMQ
    deactivate MSConector
    RabbitMQ -->> Backend: Detalle cifrado
    deactivate RabbitMQ

    Backend ->> MinIO: Guardar detalle cifrado + nombre archivo
    activate MinIO
    MinIO -->> Backend: Detalle guardado
    deactivate MinIO

    Backend -->> Proceso: Detalle guardado
    deactivate Backend
```

## Obtener detalle del formulario

```mermaid
sequenceDiagram
    title Obtener detalle del formulario
    autonumber
    participant Proceso
    participant Backend
    participant DB as Base de datos
    participant MinIO
    participant RabbitMQ
    participant MSConector
    participant Vault

    Proceso ->> Backend: Obtener detalle del formulario
    activate Backend

    Backend ->> DB: Obtener idEntidad (entidad raiz)
    activate DB
    DB-->>Backend: Retorna idEntidad (entidad raiz)
    deactivate DB

    Backend ->> Backend: Calcula el hash del nombre

    Backend ->> MinIO: Obtener detalle + nombre archivo
    activate MinIO
    Note right of MinIO: nombre archivo = <br>hash archivo + hash nombre
    MinIO -->> Backend: Retorna detalle
    deactivate MinIO

    Backend ->> RabbitMQ: Descifrar detalle + idEntidad
    activate RabbitMQ
    RabbitMQ ->> MSConector: Descifrar detalle + idEntidad
    activate MSConector
    deactivate RabbitMQ

    MSConector ->> Vault: Obtener llave + idEntidad
    activate Vault
    Vault -->> MSConector: Retorna llave
    deactivate Vault

    MSConector ->> Vault: Descifrar detalle + llave
    activate Vault
    Vault -->> MSConector: Detalle descifrado
    deactivate Vault

    MSConector -->> RabbitMQ: Detalle descifrado
    activate RabbitMQ
    deactivate MSConector
    RabbitMQ -->> Backend: Detalle descifrado
    deactivate RabbitMQ

    Backend -->> Proceso: Detalle descifrado
    deactivate Backend
```
