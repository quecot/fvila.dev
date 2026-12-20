# Francesc Vila Subias

Portfolio estático en Astro y TypeScript. La portada está en inglés en `/`, en español en `/es/` y en japonés en `/ja/`. Las fichas comparten el mismo identificador en los tres idiomas.

Al entrar desde fuera por `/` o `/work/<slug>/`, el Worker usa el idioma elegido en el selector y, si no hay una preferencia guardada, el del navegador. El catalán lleva a la versión en español. Si ningún idioma coincide, se muestra la página en inglés. Los enlaces internos, las rutas con `/es/` o `/ja/` y las peticiones de Markdown conservan su idioma. El Worker obtiene las rutas de `languages`, `projects` y `experiments`, así que las nuevas fichas se incluyen automáticamente.

## Desarrollo

- `bun install --frozen-lockfile` instala las dependencias.
- `bun run dev` inicia Astro en local.
- `bun run check` valida Astro y TypeScript.
- `bun run build` genera el sitio en `dist/`.
- `bun run preview` sirve ese resultado en local.

## Contenido

En `src/data/projects.ts`, `projects` ordena los ocho trabajos de la galería y `experiments` las pruebas personales que aparecen después de la biografía. Cada grupo tiene su propio orden de navegación. Los cuatro proyectos de la web anterior se conservan en `src/data/earlier.ts`, bajo el ancla original `#projects`. Las traducciones generales, el contacto y la dirección del CV están en `src/data/site.ts`. La biografía de `src/data/bio.ts` se comparte entre el HTML, el Markdown y el buscador.

Cada proyecto usa una portada `public/work/<slug>.webp` y una miniatura `<slug>-thumb.webp`. El campo `focus` fija el encuadre en pantallas estrechas. Si un proyecto o experimento tiene vídeo principal, añade un avance mudo en `public/clips/<slug>-gallery.mp4`. La compilación comprueba que existe. Puedes cambiar el vídeo de la ficha sin renombrar el avance.

La galería reproduce en bucle solo el avance seleccionado mientras está visible. El botón de pausa mantiene la preferencia al cambiar de proyecto. El botón con la duración abre el vídeo completo.

En la cuadrícula, los avances se reproducen en silencio cuando se ve al menos el 20 % de cada portada, también en móvil. Se pausan al salir de pantalla o al ocultar la pestaña. Con el ahorro de datos activo, la cuadrícula conserva las fotos.

En la lista y en los experimentos, el avance se activa al pasar el cursor o enfocar la tarjeta con el teclado. Al salir o pulsar Escape vuelve la imagen fija. En todas las vistas, un toque abre la ficha y la preferencia de movimiento reducido mantiene las portadas estáticas.

Los avances empiezan con un primer plano y después muestran la web completa. Al cambiar el montaje, ajusta el segundo de transición de cada proyecto en `revealAt` de `src/scripts/previews.ts`. El campo opcional `mobile` añade una captura de móvil junto a la de escritorio en la ficha.

En las fichas los vídeos empiezan en silencio al entrar en pantalla y se pausan al salir. Con la reducción de movimiento activada se conserva la portada estática y los vídeos se reproducen a petición. La galería y las fichas comparten `Player.astro`. Con el foco en el reproductor, K alterna reproducción y pausa, F cambia a pantalla completa y las flechas horizontales mueven el vídeo un segundo. Si la ficha tiene banda sonora, como Yomi, `hasAudio: true` habilita el botón de sonido y el atajo M. Los avances de las miniaturas siguen siendo mudos.

El avance de Vila Subias muestra los cuatro proyectos en movimiento y el mosaico. En la ficha, el vídeo completo incluye también el cambio al modo oscuro.

La ficha de Sunshine Kart reúne las dos versiones del juego. Los enlaces antiguos a Sunset Kart redirigen a la ficha en el mismo idioma, tanto en HTML como en Markdown.

Los textos de ejemplo de la etapa de Nuxt se conservan en `content/`, fuera de la web publicada.

## PostHog

Astro lee `PUBLIC_POSTHOG_PROJECT_TOKEN` y `PUBLIC_POSTHOG_HOST` durante la compilación. Las dos variables están en `.env.example`. Usa el token público de ingesta y el host de la región del proyecto en `.env.local` o en el entorno de compilación. Si falta alguno, la analítica queda desactivada. No uses claves personales.

El [proyecto fvila.dev de PostHog EU](https://eu.posthog.com/project/395906/web) recibe tráfico solo de `https://www.fvila.dev`. En sus ajustes de Web analytics deben estar activos Cookieless tracking y Web vitals autocapture.

`src/scripts/analytics.ts` respeta Do Not Track y Global Privacy Control y omite la prueba en workers.dev, los iframes, el servidor de desarrollo y la página de error. Configura el SDK sin cookies, perfiles ni grabación de sesiones. Cada evento lleva `site_id=fvila-dev`, `environment=production`, `locale` y, en las fichas, `project_slug`. Además de las visitas, se distinguen las aperturas del CV, los intentos de contacto, los enlaces externos y las aperturas voluntarias de vídeos. El autoplay no cuenta como una apertura voluntaria.

## Lectura por agentes

Astro genera `/robots.txt`, `/sitemap.xml`, `/llms.txt` y un `index.md` junto a cada portada y ficha. El Worker sirve Markdown si se pide con `Accept: text/markdown` y conserva la versión HTML para la navegación habitual. Las respuestas incluyen `Vary: Accept` y enlaces de descubrimiento. El buscador local acepta una palabra o frase de hasta 120 caracteres por GET en `/.well-known/search?q=Shopify&lang=es`, o por QUERY con texto plano o JSON con el campo `q`. La selección de idioma es opcional.

Los dos entornos admiten consultas de asistentes y piden excluir el contenido del entrenamiento. Solo producción permite la indexación. Los orígenes y las señales de contenido se definen en `src/data/publication.ts`. Astro genera las cabeceras en cada compilación.

## Publicación en Cloudflare

`bunx wrangler deploy --config wrangler.jsonc --dry-run` comprueba el paquete después de compilar. `bun run deploy:preview` compila y publica solo en el Worker independiente `francesc-vila-portfolio-preview`.

La prueba es pública. El HTML y las cabeceras solicitan que no se indexe. El Worker no tiene dominios ni rutas de producción.

`bun run build:production` activa `FVILA_LIVE=1` y genera `dist-production/` con el origen canónico `https://www.fvila.dev`. Para publicar esa versión usa `bun run deploy:production`. El Worker `fvila-portfolio` de `wrangler.production.jsonc` atiende únicamente `www.fvila.dev/*` y `fvila.dev/*`. El dominio raíz redirige con 308 a `www` y conserva la ruta y los parámetros.

El Worker sirve todo el sitio desde su propio código y sus archivos estáticos. Las dos rutas requieren el proxy de Cloudflare activo. Para [funcionar sin servidor de origen](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/#originless-setups), usa registros A de `@` y `www` con la dirección reservada `192.0.2.0` y el proxy activado. Mantén las rutas del Worker al restaurar versiones.

Para consultar versiones usa `bunx wrangler deployments list --config wrangler.production.jsonc`. La versión `f16bc41a-e6f5-4f66-a0b0-bd1b743dd6a9` contiene la copia de la web anterior a la migración. Mientras siga disponible se puede restaurar con `bunx wrangler rollback f16bc41a-e6f5-4f66-a0b0-bd1b743dd6a9 --config wrangler.production.jsonc`. El rollback cambia el código y los archivos servidos por el Worker y conserva las rutas DNS.

Las páginas e imágenes se sirven como archivos estáticos. Los vídeos en `public/clips/` pasan por `worker/index.ts` para servir los rangos de bytes que piden los reproductores. Para probar ese comportamiento usa `bunx wrangler dev` después de compilar.
