# Portfolio de Theo Delvas: diseño y plan

Aprobado el 2026-12-23.

## Intención

Que una empresa que busca un perfil sénior de backend o arquitectura entienda, en un solo scroll, que Theo
aplica a los agentes de IA la misma disciplina que a los sistemas distribuidos.

- **Objetivos:** una sola página, storytelling con scroll, animación cuidada, inglés por defecto, español y francés.
- **No objetivos:** blog, CMS, formulario de contacto, analítica.
- **Sería un fracaso si:** cuenta algo que no es cierto, no se puede leer sin animación, o parece una plantilla.

## Hechos y privacidad

- La experiencia sale del CV. La parte de agentes sale de `CleanWebApiTemplate`, `CleanWebApiSkill` y la
  configuración global de opencode. Los fragmentos son literales y se quedan en inglés.
- No se publica: teléfono, productos propios sin lanzar, repos de empresa. «Desde 2021» en vez de «6+ años».
- Las cifras (324 tests, 98,1 % de líneas, 0 avisos) son las del registro de verificación del 2026-11-03.

## Enfoques considerados

1. **Astro + GSAP + Lenis + Three.js (elegido).** HTML estático por idioma, poco JS, navegación de cliente.
2. Vue/React SPA: igual de capaz, pero tres idiomas peor servidos a buscadores.
3. Solo CSS scroll-driven: ligero, pero no permite un protagonista 3D que cambie de forma.

## Dirección visual

- **Protagonista:** un mensaje 3D de juguete, dibujado sobre la página. Sobre, contenedor, tres particiones,
  cursor, bocadillo. Aparta las letras de los titulares al pasar.
- **Color:** papel `#FFFFFF`, bruma `#EEF1F7`, azul postal `#0C1D5B`, amarillo postal `#FFC700` (solo el mensaje),
  rojo correo aéreo `#E23A24` (solo lo denegado y el agente revisor).
- **Tipografía:** Gabarito 800 en titulares gigantes en mayúsculas; Hanken Grotesk para leer; mono solo para código.
- **Escenas:** apertura, servidores, carriles, prompt, seis hojas apiladas (reglas, skills, límites, revisión,
  controles, evals), correspondencias servicio/agente, experiencia, contacto.

## Decisiones técnicas

- Las escenas fijas usan `position: sticky` dentro de contenedores altos: la altura la decide el CSS y no hay saltos.
- El recorrido se declara en el HTML con paradas (`data-stop`): caja CSS = posición y tamaño del mensaje.
- Modo estático (`html:not(.motion)`): sin JS, con movimiento reducido, sin WebGL o en pantallas muy bajas. Todo se lee.
- El cambio de idioma navega sin recargar y conserva la escena.

## Plan

1. i18n tipado con pruebas de paridad. 2. Matemática del recorrido con pruebas unitarias. 3. Cuerpo 3D y escenario.
4. Escenas y líneas de tiempo. 5. E2E: sin errores de consola, sin desbordes, idiomas, movimiento reducido, axe.
