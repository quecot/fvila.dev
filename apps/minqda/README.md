# Minqda

[Minqda](https://minqda.fvila.dev/) permite marcar y comparar fragmentos de entrevistas sin crear una cuenta. La primera visita abre *Cycling in the city*, con tres entrevistas ficticias, cinco códigos y doce fragmentos marcados. En visitas posteriores se recupera el último proyecto abierto. Para volver a probar el ejemplo, abre **Manage projects** y añade una copia.

## Datos y copias de seguridad

El navegador guarda los proyectos en IndexedDB (`minqda-local-v1`) y el tema en localStorage. Los documentos se procesan en el dispositivo. Cada navegador, perfil y origen mantiene sus propios datos. La aplicación funciona sin Supabase y no recupera proyectos de la versión anterior.

Antes de cambiar de equipo o borrar los datos del sitio, usa **Export → Project backup (.json)** en cada proyecto. El archivo contiene los textos completos. Para abrirlo como proyecto independiente, usa **Manage projects → Import project backup**. La exportación a Excel sirve para analizar resultados.

## Desarrollo y despliegue

Desde la raíz del repositorio, instala primero Astro y Wrangler y después las dependencias de la aplicación.

```sh
bun install --frozen-lockfile
cd apps/minqda
bun install --frozen-lockfile
bun run check
bun run dev
```

Desde `apps/minqda`, `bun run deploy` compila la aplicación y publica los archivos estáticos en el Worker independiente `minqda-local`. La ruta `minqda.fvila.dev/*` requiere el proxy de Cloudflare activo. El despliegue del portfolio se gestiona por separado.
