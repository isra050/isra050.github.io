export type Locale = 'es' | 'en';
type Localized = Record<Locale, string>;
export interface Project { slug: string; name: string; url: string | null; cover: string | null; mobileCover?: string | null; shareCover?: string; shareCoverSource?: string; editorialDesktop?: string; editorialMobile?: string; instagramPost?: string | null; reelCover?: string; featured: boolean; poster?: string; category: Localized; description: Localized; status: Localized }
// Use only authentic screenshots. Set instagramPost to the exact public post/reel permalink.
export const projects: Project[] = [
  {
    "slug": "soy-altar",
    "poster": "/media/soy-altar-reel.webp",
    "name": "Soy Altar",
    "url": "https://soyaltar.com",
    "cover": "/projects/soy-altar-desktop.png",
    "featured": true,
    "category": {
      "es": "Sitio web · Música",
      "en": "Website · Music"
    },
    "description": {
      "es": "Sitio oficial de Soy Altar con panel editorial, páginas para cada canción, enlaces de escucha y actualización automática de vistas de YouTube.",
      "en": "A digital home for a music ministry, bringing music, content and platforms together."
    },
    "status": {
      "es": "Publicado",
      "en": "Live"
    },
    "mobileCover": "/projects/soy-altar-mobile.png",
    "shareCover": "/projects/soy-altar-share.jpg",
    "editorialDesktop": "/covers/soy-altar-cover-desktop.webp",
    "editorialMobile": "/covers/soy-altar-cover-mobile.webp",
    "shareCoverSource": "https://soyaltar.com/fotos/soy-altar-compartir.jpg",
    "instagramPost": "https://www.instagram.com/reel/Dgp64BkPayx/",
    "reelCover": "/projects/soy-altar-reel.webp"
  },
  {
    "slug": "constructora-ld",
    "poster": "/media/constructora-ld-reel.webp",
    "instagramPost": "https://www.instagram.com/reel/Dgy0_5ZARJY/",
    "reelCover": "/projects/constructora-ld-reel.webp",
    "name": "Constructora LD",
    "url": "https://constructorald.com",
    "cover": "/projects/constructora-ld-desktop.png",
    "mobileCover": "/projects/constructora-ld-mobile.png",
    "shareCover": "/projects/constructora-ld-share.jpg",
    "shareCoverSource": "https://constructorald.com/social/constructora-ld-v1.jpg",
    "editorialDesktop": "/covers/constructora-ld-cover-desktop.webp",
    "editorialMobile": "/covers/constructora-ld-cover-mobile.webp",
    "featured": true,
    "category": {"es":"Sitio web · Construcción","en":"Website · Construction"},
    "description": {"es":"Sitio web de Constructora LD en Maracaibo con servicios de construcción y revestimientos, obras comerciales y solicitudes de presupuesto.","en":"A corporate website bringing Constructora LD’s services, company profile and projects together under its own domain."},
    "status": {"es":"Publicado","en":"Live"}
  },
  {
    "slug": "lifes-gym",
    "name": "Life’s Gym",
    "url": "https://lifesgym.fit",
    "cover": "/cases/sala.webp",
    "poster": "/media/lifes-gym-reel.webp",
    "shareCover": "/cases/sala.webp",
    "featured": true,
    "category": {"es":"Sitio web · Gimnasio","en":"Website · Fitness"},
    "description": {
      "es":"Diseño y desarrollo de la web de Life’s Gym para comparar planes de entrenamiento, consultar horarios y solicitar la inscripción por WhatsApp.",
      "en":"A mobile-friendly website for Life’s Gym where visitors compare memberships, check opening hours and ask about joining via WhatsApp."
    },
    "status": {"es":"Publicado","en":"Live"}
  },
  {
    "slug": "edufinance",
    "name": "EduFinance",
    "url": "https://edufinance.online",
    "cover": null,
    "featured": false,
    "category": {
      "es": "SaaS · Educación",
      "en": "SaaS · Education"
    },
    "description": {
      "es": "Plataforma de gestión financiera y cobranza para instituciones educativas.",
      "en": "Financial management and school payment collection platform."
    },
    "status": {
      "es": "En pausa · web en renovación",
      "en": "Paused · website refresh"
    }
  },
  {
    "slug": "desloque-party",
    "poster": "/media/desloque-party.svg",
    "shareCover": "/cases/desloque-web.jpg",
    "name": "Desloque",
    "url": "https://desloque-web.vercel.app/",
    "cover": "/cases/desloque-web.jpg",
    "mobileCover": "/cases/desloque-movil.jpg",
    "featured": true,
    "category": { "es": "Web y app privada · Eventos", "en": "Website and private app · Events" },
    "description": {
      "es": "Una web y una aplicación instalable para reunir fotos, videos y conversaciones de cada evento en un álbum por invitación.",
      "en": "A website and an installable app that bring event photos, videos and conversations together in an invitation-only album."
    },
    "status": { "es": "En línea", "en": "Live" }
  }

];
export const featuredProjects = projects.filter(p => p.featured);

export const projectPath=(slug:string,lang:Locale)=>lang==='en'?'/en/projects/'+slug+'/':'/proyectos/'+slug+'/';
