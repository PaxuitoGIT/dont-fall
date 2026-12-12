# Arquitectura física · Despliegue propuesto

La [primera ejecución local](en/Testing.md) usa un proceso Node.js en 127.0.0.1 y el puerto 3173. Admite HOST y PORT para cambiar el enlace. El despliegue externo y la prueba en dos portátiles quedan pendientes.

Tanto por internet como en red local, un único proceso por instalación sirve los archivos del juego y coordina las salas. Se elige una instancia porque la carga a demostrar es una sala de cuatro jugadores y el estado vive en memoria. [Motivos y alternativas](decisions/001-web.md).

```mermaid
flowchart TB
  subgraph Jugadores["2 a 4 ordenadores"]
    A["Navegador del anfitrión"]
    B["Navegadores de invitados"]
  end
  subgraph Servicio["Una instancia del servicio web"]
    N["Node.js · cliente web y Socket.IO"]
    D[("Preguntas JSON privadas")]
    M[("Salas en memoria")]
    D --> N
    N <--> M
  end
  A <-->|HTTPS y eventos| N
  B <-->|HTTPS y eventos| N
  G["Repositorio GitHub"] --> CI["GitHub Actions"]
  CI -->|Versión validada| N
```

## Datos y límites

| Datos | Ubicación y ciclo de vida |
|---|---|
| Preguntas | Archivo del servidor con identificador único, formato, categoría, nivel, enunciado, opciones o huecos, solución y variantes. El reloj común de 10 s se configura en el servidor. Se valida antes del despliegue. |
| Sala | Código, creador, dificultad, temáticas seleccionadas, fase, ronda, reloj, preguntas usadas y prueba actual. Se libera al quedar vacía o caducar. |
| Jugador | Identificador de sesión, alias, preferencias visuales, puesto, puntos, estadísticas de la partida y estado de clasificación. Solo existe durante la sesión. |
| Respuestas | Privadas en el servidor durante la pregunta. Al cerrar se comparten solo dentro de la sala la solución, las respuestas confirmadas con su autor y el comentario del robot. Se descartan antes de la siguiente. |

No se prevén cuentas ni historial persistente. Reiniciar el proceso interrumpe las partidas. Evitar despliegues durante el ensayo y el pitch. Para ampliar a varias instancias haría falta coordinar dónde vive cada sala y compartir su estado.

## Entornos confirmados

La misma versión admitirá dos instalaciones independientes. La web pública permitirá conectarse desde redes distintas. Para la demo local, un portátil ejecutará el servidor y los demás abrirán su dirección en una red compartida. Los códigos de sala pertenecen a cada instancia. Si se cambia de servidor, habrá que crear una sala nueva.

Incluir en el paquete local el banco, imágenes, fuentes, modelos, música y efectos. Verificarlo en dos equipos con conexión entre sí y sin salida a internet. Una prueba con varias pestañas del mismo portátil no sustituye al ensayo en LAN.

## Entorno, rendimiento y recuperación

- Publicación candidata en un [servicio web de Render compatible con WebSockets](https://render.com/docs/websocket). Usar HTTPS y WSS para internet. Confirmar con el equipo alojamiento, condiciones y acceso desde la universidad antes de comprometerlo.
- Limitar longitud de alias y respuestas, representar los nombres y respuestas como texto literal y rechazar entradas de sala inválidas, acciones fuera de fase o de espectadores. El código de invitación sirve para un grupo privado de clase. No se solicitan credenciales personales.
- Probar un envío de estado a 20 Hz como punto de partida e interpolar la imagen en cada navegador. Medir fluidez y retraso del salto en los equipos de la demo antes de fijar la frecuencia.
- Instalación local de clase con el mismo proceso en un portátil, archivos incluidos localmente y navegadores en una red que permita comunicación entre dispositivos. Si la red los aísla, ensayar varias ventanas locales. Esta última prueba no acredita juego entre equipos remotos.
- Registrar proveedor, URL, versión de Node.js, revisión de Git y navegadores usados cuando haya una instalación real.
