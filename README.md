# Sitio web de Creamos · creamoscolombia.org

Sitio estático en Jekyll 4.3, alojado en Firebase Hosting. Cada cambio en `main` lo publica Cloud Build (`cloudbuild.yaml`).

## Cómo se edita

Quien publica no toca código: entra al panel en [app.pagescms.org](https://app.pagescms.org), edita con formularios y guarda. Cada "Guardar" es un commit en `main` y el sitio se actualiza en unos minutos.

El panel se configura en `.pages.yml`:

| En el panel | En el repositorio |
|---|---|
| Análisis de coyuntura | `_posts/` |
| Notas, crónicas y opinión | `_notas/` |
| Cacareos | `_cacareos/` |
| Páginas (por bloques) | `_paginas/` |
| Sitio > Portada | `_data/inicio.yml` |
| Sitio > Menú | `_data/navegacion.yml` |
| Sitio > Lema y pie de página | `_data/sitio.yml` |

## Páginas por bloques

Las páginas de `_paginas/` se arman con una lista de `bloques` (texto, imagen, galería, cita, cifras, botón, video, documento PDF, separador, firma). Para crear un tipo de bloque nuevo hay que tocar tres sitios:

1. `_includes/bloque.html`: cómo se dibuja.
2. `assets/main.scss` (sección 17): su estilo.
3. `.pages.yml` (campo `bloques` de Páginas): sus campos en el panel.

## Imágenes

`_plugins/imagenes.rb` prepara las portadas durante el build: genera la versión de 1200x675 y menos de 250 KB que piden WhatsApp y las redes, y una versión ligera de las imágenes muy pesadas. Los archivos generados van a `assets/img/auto/` y no se guardan en git. Necesita ImageMagick.

## Build local

```
LANG=C.UTF-8 bundle exec jekyll build
```
