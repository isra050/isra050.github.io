# Galicia Studio — Astro

Migración inicial de V.07, en rama de trabajo. No desplegada.

Node 24 recomendado. Ejecutar npm install, npm run dev, npm run build y npm run preview.

- src/data/projects.ts: catálogo tipado; featured controla las hojas; url apunta al sitio real; cover apunta a una captura real. Las capturas aún pendientes se muestran explícitamente como pendientes. Colocarlas en public/projects/<slug>.webp y actualizar cover.
- src/components y src/layouts: componentes Astro, idiomas mediante / y /en/.
- src/scripts/press.js: animación original V.07, mantenida con JS nativo en esta primera migración para evitar alterar la interacción aprobada. GSAP pendiente de evaluación tras comprobar paridad.
- public/img y public/proyectos conservan recursos y casos existentes para no romper enlaces indexados. El antiguo index de currículum se retira de la rama.
- public/defensa.html y archivo de Google conservados. Dominio temporal: isra050.github.io. Email previo; agenda, WhatsApp y envío del formulario pendientes. El formulario solo prepara/copia el mensaje.

Antes de publicar: verificar compilación, generar package-lock.json, comprobar animación en móviles reales, incorporar capturas auténticas, acordar redirecciones y dominio, actualizar SEO y configurar el despliegue Astro. No cambiar main hasta validar.
