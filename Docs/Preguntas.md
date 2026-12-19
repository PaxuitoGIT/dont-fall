# Banco de preguntas · Diseño para el MVP

[Volver al GDD](GDD.md) · 12/12/2026 · Versión 1.0

**Objetivo aprobado.** 300 preguntas en castellano, 12 temáticas seleccionables y ocho formatos. Diez segundos para responder. Dificultad Fácil, Media, Difícil o Mixta. Las cantidades por tema son una propuesta editorial. Esta tabla sirve para preparar y revisar las preguntas. Las [300 fichas](Banco-editorial.csv) incluyen el enunciado, la respuesta y la revisión editorial. El servidor lee el [JSON privado](../server/questions.json). Para corregir una pregunta hay que mantener el mismo identificador en ambos archivos.

## Cómo se prepara una partida

El anfitrión elige dificultad y marca una, varias o todas las temáticas. La configuración inicial propuesta es Mixta con todas marcadas. El resto de los jugadores ve el resumen. Una pregunta sirve si corresponde a cualquiera de las temáticas seleccionadas y al nivel elegido. Cada pregunta tiene una sola temática principal y un formato independiente. Una bandera, por ejemplo, es un formato de Geografía.

La sala muestra el número de preguntas distintas disponibles antes de iniciar. El filtro queda fijo durante la partida. Se puede cambiar para la revancha.

| Ejemplo con el reparto propuesto | Preguntas | Comportamiento |
|---|---:|---|
| Todas · Mixta | 300 | Se pueden completar treinta bloques de 5 fáciles, 3 medias y 2 difíciles. |
| Videojuegos e Informática y programación · Mixta | 50 | Veinticinco fáciles, quince medias y diez difíciles. El primer bloque permite el reparto objetivo. |
| Geografía · Fácil | 13 | Se avisa de posibles repeticiones. Solo salen preguntas fáciles de Geografía. |
| Música · Difícil | 5 | «Hay 5 preguntas distintas. A partir de la sexta pueden repetirse». Permitir continuar o ampliar filtros. |
| Ninguna temática | 0 | Se pide elegir al menos una y se ofrece «Seleccionar todas». |

## Diseño del sorteo

1. Filtrar por temática y nivel en el servidor. No enviar el banco ni sus soluciones a los clientes.
2. En Mixta, preparar bloques barajados de cinco fáciles, tres medias y dos difíciles siempre que haya suficientes preguntas inéditas en el conjunto filtrado. Una partida que termina a mitad de bloque puede dar porcentajes distintos.
3. Si una dificultad no alcanza su cuota, completar el bloque con las preguntas inéditas restantes de los temas elegidos. En dificultad fija, mantener siempre el nivel. No ampliar los filtros automáticamente.
4. Si se agota todo el conjunto, barajar de nuevo, sin repetir la última pregunta de inmediato si hay otra disponible. Una pregunta cuya imagen no se cargue se retira de esa sesión para que no bloquee la ronda.
5. Con cero resultados no se puede empezar. Con 1 a 16, mostrar un aviso que permita continuar. Con 17 o más, mostrar el recuento. El umbral es una propuesta para el primer ensayo. Cuatro jugadores pueden necesitar hasta 17 rondas puntuables para que uno llegue a cinco, además de rondas sin aciertos. Si solo queda una pregunta, la repetición será inevitable. Ofrecer un cambio de filtro antes de la partida.

## Reparto propuesto por temática

| Temática | Fácil | Media | Difícil | Total |
|---|---:|---:|---:|---:|
| Cultura general | 13 | 7 | 5 | 25 |
| Videojuegos | 12 | 8 | 5 | 25 |
| Geografía | 13 | 7 | 5 | 25 |
| Historia | 12 | 8 | 5 | 25 |
| Ciencia | 13 | 7 | 5 | 25 |
| Cine y series | 12 | 8 | 5 | 25 |
| Música | 13 | 7 | 5 | 25 |
| Deportes | 12 | 8 | 5 | 25 |
| Tecnología | 13 | 7 | 5 | 25 |
| Matemáticas | 12 | 8 | 5 | 25 |
| Informática y programación | 13 | 7 | 5 | 25 |
| Preguntas absurdas con respuesta real | 12 | 8 | 5 | 25 |
| **Total** | **150** | **90** | **60** | **300** |

El reparto por parejas es orientativo. Codex redactó los primeros 300 borradores. El equipo debe verificar sus respuestas, su tiempo de lectura y la dificultad asignada. La columna de autor propuesto identifica al responsable sugerido de revisión del lote. La de revisor propone una segunda lectura.

Los doce recursos de bandera proceden de flag-icons. Las imágenes se representan mediante pictogramas. Los acertijos absurdos se pueden razonar a partir del enunciado. Las 300 fichas cuentan con una verificación editorial de Codex y una fuente o justificación registrada. Binhao confirma la revisión de las 300 preguntas. No se ha registrado una medición de lectura por pregunta.

## Criterios de edición y revisión

- Un identificador por pregunta, con tema, dificultad, formato, enunciado, solución, variantes válidas, opciones o recurso cuando corresponda y evidencia para verificar la respuesta.
- Mantener separados los contenidos de Tecnología (dispositivos, inventos y usos cotidianos) e Informática y programación (algoritmos, lenguajes y conceptos del grado).
- En Preguntas absurdas con respuesta real, el humor procede del hecho sorprendente. Guardar una fuente que lo confirme y una explicación breve para el presentador.
- Probar lectura y respuesta dentro de los 10 segundos. Evitar dobles negaciones y respuestas ambiguas. Comprobar que las alternativas incorrectas no sean también válidas.
- Revisar entre compañeros las preguntas sugeridas por IA. Comprobar en CI la estructura, identificadores, duplicados, opciones, referencias locales y totales antes de la entrega. Conservar licencias y fuentes de las imágenes.
