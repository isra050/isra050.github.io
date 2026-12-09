export type Locale='es'|'en';
type Localized=Record<Locale,string>;
export interface Project {slug:string;name:string;url:string|null;cover:string|null;featured:boolean;category:Localized;description:Localized;status:Localized}
// Covers must be genuine website screenshots, not conceptual graphics.
export const projects: Project[]=[
  {
    "slug": "soy-altar",
    "name": "Soy Altar",
    "url": "https://soyaltar.com",
    "cover": null,
    "featured": true,
    "category": {
      "es": "Sitio web · Música",
      "en": "Website · Music"
    },
    "description": {
      "es": "Una presencia digital para un ministerio musical, que reúne su música, contenido y plataformas en un mismo lugar.",
      "en": "A digital home for a music ministry, bringing music, content and platforms together."
    },
    "status": {
      "es": "Publicado",
      "en": "Live"
    }
  },
  {
    "slug": "edufinance",
    "name": "EduFinance",
    "url": "https://edufinance.online",
    "cover": null,
    "featured": true,
    "category": {
      "es": "SaaS · Educación",
      "en": "SaaS · Education"
    },
    "description": {
      "es": "Plataforma de gestión financiera y cobranza para instituciones educativas.",
      "en": "Financial management and school payment collection platform."
    },
    "status": {
      "es": "Producto propio",
      "en": "Independent product"
    }
  },
  {
    "slug": "ld-constructora",
    "name": "LD Constructora",
    "url": null,
    "cover": null,
    "featured": true,
    "category": {
      "es": "Software · Construcción",
      "en": "Software · Construction"
    },
    "description": {
      "es": "Soluciones digitales para el sector de la construcción.",
      "en": "Digital solutions for the construction industry."
    },
    "status": {
      "es": "En desarrollo",
      "en": "In development"
    }
  },
  {
    "slug": "rigeops",
    "name": "RigeOps",
    "url": null,
    "cover": null,
    "featured": false,
    "category": {
      "es": "ERP · Punto de venta",
      "en": "ERP · Point of sale"
    },
    "description": {
      "es": "ERP y punto de venta para operaciones en Venezuela.",
      "en": "ERP and point of sale for Venezuelan businesses."
    },
    "status": {
      "es": "Pendiente de web",
      "en": "Website pending"
    }
  },
  {
    "slug": "bot-ventas-whatsapp",
    "name": "Bot de ventas por WhatsApp",
    "url": null,
    "cover": null,
    "featured": false,
    "category": {
      "es": "Automatización · IA",
      "en": "Automation · AI"
    },
    "description": {
      "es": "Bot de ventas y atención sobre WhatsApp Cloud API.",
      "en": "Sales and support bot on WhatsApp Cloud API."
    },
    "status": {
      "es": "Pendiente de web",
      "en": "Website pending"
    }
  },
  {
    "slug": "desloque-party",
    "name": "Desloque Party",
    "url": null,
    "cover": null,
    "featured": false,
    "category": {
      "es": "PWA · Eventos",
      "en": "PWA · Events"
    },
    "description": {
      "es": "Espacios privados para eventos e invitaciones.",
      "en": "Private spaces for events and invitations."
    },
    "status": {
      "es": "Pendiente de web",
      "en": "Website pending"
    }
  },
  {
    "slug": "asistencia-facial",
    "name": "Control de asistencia facial",
    "url": null,
    "cover": null,
    "featured": false,
    "category": {
      "es": "Software de escritorio",
      "en": "Desktop software"
    },
    "description": {
      "es": "Proyecto universitario de control de asistencia con PIN y reconocimiento facial.",
      "en": "University attendance project with PIN and facial recognition."
    },
    "status": {
      "es": "Pendiente de web",
      "en": "Website pending"
    }
  }
];
export const featuredProjects=projects.filter(p=>p.featured);
