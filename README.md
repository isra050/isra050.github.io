# Galicia Studio — Astro

Migración inicial de V.07, en rama de trabajo. No desplegada.

Node 24 recomendado. Ejecutar npm install, npm run dev, npm run build y npm run preview.

- src/data/projects.ts: catálogo tipado; featured controla las hojas; url apunta al sitio real; cover apunta a una captura real. Las capturas aún pendientes se muestran explícitamente como pendientes. Colocarlas en public/projects/<slug>.webp y actualizar cover.
- src/components y src/layouts: componentes Astro, idiomas mediante / y /en/.
- src/scripts/press.js: animación original V.07, mantenida con JS nativo en esta primera migración para evitar alterar la interacción aprobada. GSAP pendiente de evaluación tras comprobar paridad.
- public/img y public/proyectos conservan recursos y casos existentes para no romper enlaces indexados. El antiguo index de currículum se retira de la rama.
- public/defensa.html y archivo de Google conservados. Dominio temporal: isra050.github.io. Email previo; agenda, WhatsApp y envío del formulario pendientes. El formulario solo prepara/copia el mensaje.

Antes de publicar: verificar compilación, generar package-lock.json, comprobar animación en móviles reales, incorporar capturas auténticas, acordar redirecciones y dominio, actualizar SEO y configurar el despliegue Astro. No cambiar main hasta validar.

## Curaduría y animación
Destacados: Soy Altar, EduFinance (en pausa) y Desloque Party. LD Constructora queda en reserva. Se retiraron RigeOps, bot de WhatsApp y asistencia facial del catálogo público. Las dos antiguas rutas de casos retirados redirigen al inicio para evitar enlaces rotos. La captura auténtica de Soy Altar se obtiene con `npm run capture:soy-altar` tras `npx playwright install chromium`; el build usa la captura solo si existe. El campo instagramPost acepta el enlace exacto del post/reel público; no se renderiza el embed si falta. La animación conserva V.07, mide geometría al cambiar el viewport y aplica interpolación corta con requestAnimationFrame sin secuestrar el scroll. `npm run test:interaction` verifica el build en Chromium.

Soy Altar: capture script produces a real desktop and mobile screenshot plus a seven-second silent MP4 scroll recording of each, using Chromium and FFmpeg. Videos load only on hover or explicit play. The original Instagram Reel is embedded on demand via Instagram's official script; the direct permalink remains available if the embed is blocked. Build and interaction tests require genuine preview files; no fake media is generated. Run the capture command with FFmpeg installed before building locally.

## Internal project pages
Home cards link to localized internal case pages in the same tab. Soy Altar's cover is the official Open Graph image downloaded from its own published website, with a source URL fallback for local development. Actual screenshots, device-selectable walkthrough and Instagram embed belong to its case page, not the home. Other selected projects have truthful in-progress case pages. Existing Spanish case paths are replaced by Astro routes. No external visit is triggered by a home card.

### Current Soy Altar presentation
The case study keeps authentic desktop/mobile screenshots and the official share photo. The generated walkthrough videos and Instagram embed have been removed; a single promotional-video link opens the original Reel in a new tab. The capture workflow no longer requires FFmpeg.

## Constructora LD and contact
Constructora LD is now the second featured website, after Soy Altar. The case uses the same internal case structure and localized routes; it is the corporate website, not the separate ERP. The existing capture command also captures the published Constructora LD site and builds responsive covers from its official OG photograph without cropping. Both website cases include their exact public Reel URL. To display the original static cover, add public/projects/soy-altar-reel.webp and public/projects/constructora-ld-reel.webp. The cover remains uncropped and clickable, opening Instagram directly; when a cover asset is absent, only the direct Reel link is shown. No Instagram scripts load. Contact prepares an email draft for the existing direct email address; the visitor must send it in their own email app. No backend submission is claimed.
