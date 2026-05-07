> <p><a href="./../../README.md">Documentación</a> / <a href="./../secuencias.md">Diagrama de secuencias</a> / Flujo de ejecución</p>

# Nodo formulario

```mermaid
sequenceDiagram
    title Ejecución del nodo formulario
    autonumber

    participant Motor
    participant EF as Estrategia formulario
    participant Mapper
    participant DB as Base de datos

    Motor->>EF: Ejecutar formulario
    activate Motor
    activate EF

    EF->>DB: Obtener formulario
    activate DB
    DB-->>EF: Formulario
    deactivate DB

    EF->>EF: Generar cite

    EF->>DB:Obtener permisos
    activate DB
    DB-->>EF: Permisos
    deactivate DB

    EF->>EF: Realiza logica de estados <br> y grupos para tramite paso

    EF->>DB: Actualizar trámite paso
    activate DB
    DB-->>EF: Confirmación de actualización
    deactivate DB

    EF->>DB: Guardar detalles de ejecución en iop
    activate DB
    DB-->>EF: Confirmación de guardado
    deactivate DB

    alt Si ecurre error
    EF->>Motor: Fallo de ejecución
    end

    EF-->>Motor: Resultado de ejecución

    deactivate EF
    deactivate Motor
```

# Nodo certificado

```mermaid
sequenceDiagram
    title Ejecución del nodo certificado
    autonumber

    participant Motor
    participant EC as Estrategia certificado
    participant Mapper
    participant DB as Base de datos
    participant Minio as MinIO

    Motor->>EC: Ejecutar certificado
    activate Motor
    activate EC

    EC->>DB: Obtener certificado
    activate DB
    DB-->>EC: Certificado
    deactivate DB

    EC->>EC: Generar cite

    EC->>Mapper: Obtener datos entrada
    activate Mapper
    Mapper-->>EC: Datos entrada
    deactivate Mapper

    EC->>EC: Generar QR

    EC->>EC: Generar marca de agua

    EC->>EC: Generar certificado pdf

    alt Si esta configurada la firma
        EC->>EC: Firmar certificado
    end

    EC->>Minio: Guardar certificado cifrado pdf
    activate Minio
    Minio-->>EC: Confirmación de guardado
    deactivate Minio

    EC->>DB: Guardar tramite archivo
    activate DB
    DB-->>EC: Confirmación de guardado
    deactivate DB

    EC->>EC: Confirmar el QR

    break Fallo de ejecución
        EC-->>Motor: Fallo de ejecución
    end

    alt Exitoso
        EC->>DB: Actualizar estado del paso
        activate DB
        DB-->>EC: Confirmación de actualización
        deactivate DB
    end

    EC-->>Motor: Resultado de ejecución

    deactivate EC
    deactivate Motor
```

# Nodo tarea

```mermaid
sequenceDiagram
    title Ejecución del nodo tarea
    autonumber

    participant Motor
    participant ET as Estrategia tarea
    participant Mapper
    participant EE as Evaluador de expresiones
    participant DB as Base de datos

    Motor->>ET: Ejecutar tarea
    activate Motor

    ET->>Mapper: obtener datos entrada
    activate ET
    activate Mapper
    Mapper-->>ET: datos entrada
    deactivate Mapper

    ET->>ET: Verificar configuración
    break configuracion incorrecta
    ET-->>Motor: Fallo de ejecución
    end

    alt Si se configuro tratamiento de datos
    ET->>EE: Realizar tratamiento de datos
    activate EE
    EE-->>ET: datos tratados
    deactivate EE
    end

    alt Si se configuro datos condicionales
    ET->>EE: Evaluar Salida de datos
    activate EE
    EE-->>ET: datos condicionales
    deactivate EE
    end

    alt Si se configuro lista
    ET->>EE: Evaluar listas
    activate EE
    EE-->>ET: listas
    deactivate EE
    end

    ET->>DB: Guardar resultados de evaluación
    activate DB
    DB-->>ET: Confirmación de guardado
    deactivate DB

    ET->>DB: Actualizar estado del paso
    activate DB
    DB-->>ET: Confirmación de actualización
    deactivate DB

    ET-->>Motor: Resultado de ejecución

    deactivate ET
    deactivate Motor
```

# Nodo iop

```mermaid
sequenceDiagram
    title Ejecución del nodo iop
    autonumber

    participant Motor
    participant EI as Estrategia iop
    participant Mapper
    participant DB as Base de datos
    participant PS as Petición Service

    Motor->>EI: Ejecutar iop
    activate Motor
    activate EI

    EI->>Mapper: Obtener datos entrada
    activate Mapper
    Mapper-->>EI: Datos entrada
    deactivate Mapper

    EI->>DB: Obtener la petición por el idRecurso
    activate DB
    DB-->>EI: Petición
    deactivate DB

    EI->>PS: Ejecuta el peticion
    activate PS
    PS-->>EI: Resultado de ejecución
    deactivate PS

    EI->>DB: Guardar datos de ejecución en iop
    activate DB
    DB-->>EI: Confirmación de guardado
    deactivate DB

    alt Si es notificacion
    EI->>DB: Crear notificación de espera
    activate DB
    DB-->>EI: Confirmación de creación
    deactivate DB
    end

    EI->>DB: Actualizar estado del paso
    activate DB
    DB-->>EI: Confirmación de actualización
    deactivate DB

    EI-->>Motor: Resultado de ejecución

    deactivate EI
    deactivate Motor
```

# Nodo pago

```mermaid
sequenceDiagram
    title Ejecución del nodo pago
    autonumber

    participant Motor
    participant EP as Estrategia pago
    participant Mapper
    participant DB as Base de datos

    Motor->>EP: Ejecutar pago
    activate Motor
    activate EP

    EP->>EP: Asigna un el usuario solicitante al paso

    EP->>Mapper: Obtener datos entrada
    activate Mapper
    Mapper-->>EP: Datos con los precios
    deactivate Mapper

    EP->>EP: Genera el detalle de la liquidación

    EP-->>DB: Guarda el detalle de los productos para el trámite paso
    activate DB
    DB-->>EP: Confirmación de guardado
    deactivate DB

    EP-->>Motor: Resultado de ejecución

    deactivate EP
    deactivate Motor
```

# Nodo mensajeria

```mermaid
sequenceDiagram
    title Ejecución del nodo mensajeria
    autonumber

    participant Motor
    participant EM as Estrategia mensajeria
    participant Mapper
    participant SM as Servicio Mensajeria
    participant DB as Base de datos

    Motor->>EM: Ejecutar mensajeria
    activate Motor
    activate EM

    EM->>EM: Recupera la configuración del mensaje

    EM->>Mapper: Obtener datos entrada
    activate Mapper
    Mapper-->>EM: Destinatario y contexto del cuerpo
    deactivate Mapper


    EM->>EM: Obtiene el logo de la entidad

    EM->>EM: Genera el template

    EM->>EM: Arma la estrucutra del mensaje

    EM->>SM: Envia el mensaje
    activate SM
    SM-->>EM: Confirmación de envio
    deactivate SM

    alt error de ejecución
    EM-->>Motor: Fallo de ejecución
    end

    EM->>DB: Actualiza el estado del paso
    activate DB
    DB-->>EM: Confirmación de actualización
    deactivate DB

    EM->>DB: Guarda el detalle de interoperabilidad
    activate DB
    DB-->>EM: Confirmación de guardado
    deactivate DB

    EM-->>Motor: Resultado de ejecución

    deactivate EM
    deactivate Motor
```
