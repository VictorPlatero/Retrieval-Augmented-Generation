# Trailhead · Ayuda inteligente

Aplicación web de preguntas y respuestas (RAG) para consultar la guía de una tienda ficticia de equipo para actividades al aire libre. El buscador clasifica fragmentos con BM25 y un modelo Qwen cuantizado redacta respuestas en español desde un Web Worker. La aplicación muestra los fragmentos usados como fuentes y no llama al modelo cuando no encuentra coincidencias.

## Ejecutar localmente

Requiere Node.js 20 o superior. Desde la raíz del repositorio:

```sh
node --test
python -m http.server 8000 --directory site
```

Abre <http://localhost:8000>. La primera pregunta pertinente descarga el modelo y sus pesos públicos desde Hugging Face; pueden tardar en cargar y requieren conexión a Internet. La inferencia ocurre en el navegador, así que no se necesitan claves ni un servidor de API.

## Desplegar en Render

1. Sube este repositorio a GitHub y abre el [panel de Render](https://dashboard.render.com/).
2. Selecciona **New → Blueprint**, conecta el repositorio y elige la rama `main`.
3. Render detectará `render.yaml`, ejecutará las pruebas con `node --test` y publicará la carpeta `site` como sitio estático. Al crear el Blueprint, selecciona `main` como rama del repositorio.

También puedes crear un sitio estático manualmente con `site` como **Publish Directory** y `node --test` como **Build Command**. No hacen falta variables de entorno ni secretos. Al crear el servicio, Render asigna el dominio público `*.onrender.com`; los cambios en la rama configurada se publican automáticamente. Si el dominio devuelve `Not Found`, verifica en el panel que el servicio terminó el despliegue y que **Publish Directory** sea `site`.

## Estructura

- `site/index.html`, `site/style.css`: interfaz adaptable a móvil.
- `site/app.mjs`: interacción, recuperación y renderizado seguro de respuestas y fuentes.
- `site/rag.mjs`, `site/handbook.mjs`: búsqueda BM25 y contenido de ejemplo.
- `site/worker.mjs`: carga e inferencia local del modelo en el navegador.
- `render.yaml`: Blueprint para el despliegue estático en Render.

El ejemplo usa contenido ficticio en inglés en la guía y admite preguntas en español sobre ese contenido.
