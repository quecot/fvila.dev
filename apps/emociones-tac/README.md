# Emociones TAC

Actividad de Pedagogía de la Universitat Autònoma de Barcelona de 2023, de Martina Bastida, Laia Casanovas, Ari Gotta y Francesc Vila. La [versión original](https://github.com/quecot/emociones-tac) contiene la matriz del cuestionario y sus créditos. Esta edición conserva las 32 preguntas, el orden de las emociones y los cinco valores de respuesta.

[Cuestionario](https://emociones-tac.francescvilasubias.workers.dev/) · [Ejemplo con datos ficticios](https://emociones-tac.francescvilasubias.workers.dev/#ejemplo)

## Funcionamiento

Cada bloque contiene cuatro preguntas. Las respuestas de cada bloque se suman de 0 a 16 y se representan en un gráfico radial. Se puede volver a un bloque y corregirlo. Si varias emociones comparten la puntuación máxima, el resumen refleja el empate. El mapa sirve como punto de partida para una reflexión personal.

En el mapa, cada personaje muestra su puntuación al tocarlo. Los botones con los nombres llevan a la explicación y permiten explorar las emociones con el teclado. Tocar el dibujo de la ficha repite el gesto. Si el dispositivo tiene activada la opción de reducir movimiento, se muestran los datos sin animación.

Los datos solo viven en memoria durante la sesión de la página. No hay servidor de respuestas, cookies, analítica ni persistencia en el navegador. La URL solo identifica la vista. El botón para volver a empezar pide confirmación y borra todas las respuestas. El mapa de ejemplo usa sus propios valores.

## Desarrollo

La aplicación utiliza las versiones de Astro, TypeScript y Wrangler del repositorio padre. Ejecuta `bun install --frozen-lockfile` en la raíz del portfolio y otra vez en esta carpeta para instalar las fuentes locales. Desde esta carpeta se puede ejecutar lo siguiente.

- `bun run dev` inicia Astro.
- `bun run check` comprueba tipos, modelo de respuestas, navegación y trazado del mapa.
- `bun run build` genera el sitio estático en `dist`.
- `bun run deploy` publica en el Worker independiente `emociones-tac`. La configuración no añade dominios propios.

Los personajes son dibujos SVG definidos en `src/components/portraits.ts`. Las fuentes Bricolage Grotesque y DM Sans se sirven desde el mismo origen. Sus licencias están en `public/`.
