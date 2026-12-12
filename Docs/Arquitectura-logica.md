# Arquitectura lógica · Propuesta web

El [mapa de implementación](en/Technical-plan.md) identifica los ficheros, mensajes y fases actuales. En la primera versión el contenido gráfico se envía en el propio mensaje. El protocolo de precarga con confirmación sigue pendiente.

El anfitrión crea la sala e inicia el concurso. Las decisiones compartidas se toman en el servidor. El navegador transforma el estado recibido en imágenes, sonidos y controles. Véase la [decisión de arquitectura](decisions/001-web.md).

## Componentes

```mermaid
flowchart LR
  subgraph Cliente["Navegador de cada jugador"]
    UI["Atril y controles"] --> Red["Conexión"]
    Red --> Vista["Plató, retratos, robot, ruleta y cámaras"]
    Red --> UI
  end
  subgraph Servidor["Servidor de juego"]
    Salas["Salas y permisos"] --> Fases["Reloj y fases"]
    Fases --> Preguntas["Preguntas y validación"]
    Banco[("Banco privado JSON")] --> Preguntas
    Preguntas --> Clasif{"Aciertos"}
    Clasif -->|Cero| Fases
    Clasif -->|Uno| Puntos["Marcador"]
    Clasif -->|Varios| Sorteo["Sorteo y distrito"]
    Sorteo --> Pruebas["Simulación de la prueba"]
    Pruebas -->|Ganador único| Puntos
    Pruebas -->|Empate| Desempate["Muerte súbita"]
    Desempate --> Pruebas
    Puntos --> Fases
    Puntos -->|Cinco puntos| Gala["Estadísticas y premios"]
  end
  Red <-->|Eventos por sala| Salas
```

El reloj identifica la fase y su instante de cierre. Cada actualización lleva el identificador de ronda. El servidor comprueba la pertenencia a la sala, el rol y la fase antes de aceptar una acción. El marcador recuerda si ya se resolvió la ronda. Una vez alcanzados cinco puntos, las acciones de juego quedan cerradas.

## Flujo de una ronda con tres participantes

```mermaid
sequenceDiagram
    participant A as Atril A
    participant S as Servidor
    participant B as Atril B
    participant C as Atril C
    S->>A: Pregunta y plazo
    S->>B: Pregunta y plazo
    S->>C: Pregunta y plazo
    A->>S: Respuesta privada
    B->>S: Respuesta privada
    C->>S: Respuesta privada
    S->>S: Cerrar y validar las respuestas
    S->>A: Respuestas de todos, solución y comentario
    S->>B: Respuestas de todos, solución y comentario
    S->>C: Respuestas de todos, solución y comentario
    S->>S: Sortear una vez entre pruebas disponibles
    S->>A: Acierto, distrito e inicio
    S->>B: Acierto, distrito e inicio
    S->>C: Caída, distrito e inicio como espectador
    Note over A,C: Ruleta y viaje de cámara antes de la salida
    A->>S: Movimiento
    B->>S: Salto
    S->>S: Resolver contactos y adjudicar un punto
    S->>A: Marcador y siguiente fase
    S->>B: Marcador y siguiente fase
    S->>C: Marcador y siguiente fase
```

## Acuerdo mínimo para trabajar en paralelo

| Mensaje previsto | Emisor | Información esencial |
|---|---|---|
| Crear, entrar o iniciar | Navegador | Nombre, código cuando proceda y acción. La conexión identifica al remitente. |
| Vestuario | Navegador | Nombre e identificadores de color, peinado, expresión y accesorio. El servidor valida el catálogo y la disponibilidad del color. |
| Estado público | Servidor | Jugadores con apariencia, puestos, marcador, fase, ronda y hora de cierre. |
| Configuración | Anfitrión | Dificultad y lista de temas, editables antes de empezar. El servidor publica los filtros válidos y la cantidad de preguntas disponibles. |
| Pregunta | Servidor | Plazo común de 10 s, enunciado, formato, opciones, huecos o identificador neutro del recurso visual. La solución se reserva hasta revelar. |
| Confirmación | Navegador | Ronda y respuesta elegida o escrita. |
| Revelación | Servidor | Tras el cierre, solución, cada respuesta confirmada junto al autor, ausencias, clasificados y comentario elegido por el servidor. |
| Sorteo | Servidor | Con varios aciertos, prueba, distrito e instante de inicio. Sin modificadores aleatorios. |
| Control | Navegador | Dirección, salto, empujón, plancha o lanzamiento y secuencia. El servidor comprueba rol, objeto y fase. Nunca asigna puntos desde el cliente. |
| Estado de prueba | Servidor | Posiciones, objetos, obstáculos activos, eliminaciones y tiempo restante. |
| Reacción de grada | Espectador | Aplauso, abucheo o tomate a la diana. Solo afecta a presentación y estadísticas de la grada. El cambio de cámara se resuelve en cada navegador. |
| Gala final | Servidor | Clasificación, estadísticas de la partida y premios. La revancha conserva los avatares y reinicia los contadores. |

## Separación de fases

El servidor acepta movimiento, salto y empujones en espera. Al pasar al concurso cancela las acciones pendientes y reinicia posiciones y contadores. Solo registra estadísticas competitivas durante el concurso. El [selector](Preguntas.md) filtra por dificultad y por la unión de los temas marcados. En Mixta intenta formar bloques de 5/3/2. El reloj solo arranca cuando se ha preparado el contenido. El navegador reproduce una entonación del robot asociada al mensaje, sin condicionar el reloj a la duración del audio. La fase controla la música de fondo y el jugador ajusta el volumen localmente.

## Realización de la pregunta

Dibujar un retrato por avatar en su región de pantalla, con fondos simplificados, y una sola interfaz inferior en HTML. Cada cliente genera los retratos a partir del estado público. No se transmiten vídeo, pulsaciones de escritura ni opciones en curso de otros jugadores. Las expresiones previas al cierre dependen del tiempo o la confirmación. Solo la revelación permite representar el acierto o el fallo.

Para preguntas gráficas, precargar el recurso antes de iniciar el reloj común. Acotar la espera y cambiar de pregunta para toda la sala si un cliente no puede mostrarlo. Las rutas de recursos no deben indicar la respuesta. Al cerrar, pasar al plano de trampillas y activar solo la cámara correspondiente al distrito elegido.

Si la prueba devuelve un empate, el servidor conserva solo a los empatados y activa muerte súbita en ese distrito. Solo un resultado con ganador único llega al marcador.

Cada prueba comparte las operaciones de preparar posiciones, avanzar la simulación y devolver un resultado. Así se puede ensayar el movimiento con una escena provisional mientras se construye la maqueta.
