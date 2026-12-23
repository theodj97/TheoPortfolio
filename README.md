# Theo Delvas, portfolio

Una sola página que cuenta una carrera siguiendo un mensaje: de un servidor Linux en 2021 a los agentes de hoy.
Inglés en `/`, español en `/es/`, francés en `/fr/`.

Astro, GSAP (ScrollTrigger), Lenis y Three.js. El resultado es HTML estático en `dist/`.

```bash
npm install
npm run dev          # http://localhost:4321
npm test             # recorrido y traducciones
npm run build        # comprueba tipos y genera dist/
npm run test:e2e     # sobre dist/; la primera vez: npx playwright install chromium
```

Para publicar, define la dirección final al construir, así salen las URL canónicas y de idioma:

```bash
SITE_URL=https://tu-dominio npm run build
```

## Dónde está cada cosa

| Quiero cambiar | Archivo |
|---|---|
| Textos | `src/i18n/{en,es,fr}.ts` (las pruebas avisan si falta una traducción) |
| Correo, LinkedIn, empleos, herramientas | `src/data/profile.ts` |
| Fragmentos de agentes, permisos y evals | `src/data/excerpts.ts` |
| Colores y tamaños | `src/styles/global.css` |
| Por dónde pasa el mensaje | los `<i class="stop" data-stop …>` de `src/components/scenes/` |
| Qué ocurre en cada escena al hacer scroll | `src/scripts/scenes.ts` |
| Forma y material del mensaje | `src/scripts/courier/forms.ts`, `body.ts` |

Una parada es una caja invisible: su posición y tamaño en CSS son la posición y el tamaño del mensaje.

Con movimiento reducido, sin JavaScript, sin WebGL o en pantallas muy bajas se muestra una versión fija con todo el
contenido. El diseño está en `docs/superpowers/specs/2026-12-23-portfolio-design.md`.
