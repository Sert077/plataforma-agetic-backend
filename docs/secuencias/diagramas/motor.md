> <p><a href="./../../README.md">Documentación</a> / <a href="./../secuencias.md">Diagrama de secuencias</a> / Motor de trámites</p>

# Diagrama Motor de trámites
El motor usa una arquitectura basada en eventos para ejecutar los nodos de un trámite.

## Ejecución del motor

```mermaid
sequenceDiagram
    title Ejecución del motor de trámitess
    autonumber

    actor Solicitante
    participant S as Servicio iniciador
    participant BE as Bus de eventos
    participant Motor
    participant Estrategia
    participant DB

    Note over S: La ejecución del motor puede <br>comenzar por varios servicios

    S->>BE: Dispara evento RUN_MOTOR
    activate BE

    BE->>Motor: Evento RUN_MOTOR
    activate Motor

    Motor->>DB: Obtiene el nodo
    activate DB
    DB-->>Motor: Retorna el nodo
    deactivate DB

    Motor->>Motor: Obtiene la estrategia a través <br> de una factoría según el tipo de nodo
    Note right of Motor: Se tiene una estrategia <br> por cada tipo de nodo

    Motor->>Estrategia: Delega la creación del trámite paso
    activate Estrategia
    Estrategia->>DB: Crea un trámite paso
    activate DB
    DB-->>Estrategia: Retorna el trámite paso
    deactivate DB
    Estrategia-->>Motor: Retorna el trámite paso
    deactivate Estrategia

    Motor->>DB: Actualiza el trámite paso actual
    activate DB
    DB-->>Motor: Retorna el trámite paso
    deactivate DB

    Motor->>Estrategia: Ejecuta el nodo
    activate Estrategia
    Estrategia-->>Motor: Respuesta
    deactivate Estrategia

    Motor-->>Solicitante: Notificación por socket

    alt El nodo es de tipo automático
    Motor->>DB: Obtener conexiones del nodo
    activate DB
    DB-->>Motor: Retorna conexiones del nodo
    deactivate DB

    Motor->>Estrategia: Obtiene el id del siguiente nodo
    activate Estrategia
    Estrategia-->>Motor: Retorna el id del siguiente nodo
    deactivate Estrategia

    Motor->>BE: Dispara evento RUN_MOTOR
    deactivate Motor
    deactivate BE
end
```
