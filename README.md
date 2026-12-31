# IzanTriguerosWeb

Portafolio de Izan Trigueros Sanfélix. Web estática sin paso de compilación: HTML, CSS, módulos JavaScript y Three.js incluido en `vendor/`. No carga nada de servidores externos.

## Verla en local

Desde esta carpeta:

```
python3 -m http.server 8000
```

y abre `http://localhost:8000`. (Abrir `index.html` con doble clic no funciona: los navegadores bloquean los módulos en `file://`.)

Añade `?2d` a la dirección para ver la versión sin WebGL, o `?3d` para forzar la escena 3D en equipos modestos.

## Archivos multimedia

GitHub no admite archivos de más de 100 MB: comprime los vídeos (MP4, H.264). Cada vídeo de `assets/videos/` tiene su portada en un `.jpg` con el mismo nombre.

## Dónde cambiar cada cosa

- `src/data/assets.js`: rutas multimedia y enlaces.
- `src/data/i18n.js`: textos en inglés, valenciano y castellano.
- `src/view.js`: estructura de las secciones.
- `src/scene.js`: escena 3D. `src/hatch.js`: animación de la escotilla.
- `src/cursor.js`: cursor de estrella (solo ordenador).
- `src/sound.js`: sonido de la escotilla. Para usar un MP3 propio, cópialo en `assets/audio/escotilla.mp3` y cambia `escotilla: null` por esa ruta en `src/data/assets.js`.

## SEO

Los metadatos, Open Graph y los datos estructurados están en `index.html`. La dirección pública prevista es `https://izanmedia01-byte.github.io/IzanTriguerosWeb/`: si cambia, actualízala en `index.html`, `robots.txt` y `sitemap.xml`. `assets/compartir.jpg` es la imagen que sale al compartir el enlace.

## Publicar

Se publica con GitHub Pages desde la raíz de la rama `main` (sin Actions).

Los logotipos pertenecen a sus titulares. Las fotos de las noticias proceden de El Periódico Mediterráneo y Castellón al Día (El Mundo).
