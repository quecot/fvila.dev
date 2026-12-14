# EdgeDB Graph

[Demo en Cloudflare Workers](https://edgedb-graph.francescvilasubias.workers.dev/). Adaptación del proyecto de Carles Mitjans y Francesc Vila para el hackathon EdgeDB × Vercel de 2024. Se conserva la licencia MIT original.

## Uso

Escribe una función de x o elige una de las seis miniaturas. La aplicación compara 241 muestras de la curva entre −6 y 6 con un catálogo local y ordena las funciones por distancia entre sus valores normalizados. Las sugerencias describen semejanzas en ese intervalo. No prueban que dos funciones sean equivalentes.

El proyecto original usaba embeddings de OpenAI y EdgeDB. Esta edición procesa las expresiones en el navegador. Los favoritos se guardan en localStorage y las curvas anteriores se recuperan mediante el historial de la pestaña. Las fórmulas no se incluyen en la URL.

Con el teclado, usa Tab para enfocar la gráfica, las flechas para recorrerla e Inicio o Fin para ir a sus extremos. El botón Atrás del navegador recupera la vista anterior. El logo vuelve al buscador. Escape en el campo de entrada limpia la búsqueda.

## Desarrollo

Ejecuta `bun install --frozen-lockfile` en la raíz del portfolio para instalar Astro, TypeScript y Wrangler. Desde `apps/graph`, usa `bun run dev` para abrir la aplicación y `bun run check` para verificar los tipos y las pruebas. `bun run deploy` compila y publica el Worker independiente `edgedb-graph` en workers.dev.
