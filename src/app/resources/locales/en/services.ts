// Generated from ../../services.ts by `npm run translate` (English). Edit the Spanish file instead.
// Content of the service landing pages (/servicios/[slug]).
// Prices are never written here: they come from ./pricing so they are updated in one place.
import {
  pricing,
  pricesForService,
  fromPrice,
  minPrice,
  pricesUpdatedText,
  type ServiceSlug,
} from "./pricing";
import { person, sobremi } from "./content";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServicePage {
  slug: ServiceSlug;
  /** Short name for cards, nav and breadcrumbs */
  name: string;
  /** schema.org serviceType */
  serviceType: string;
  icon: string;
  title: string;
  description: string;
  headline: string;
  /** Direct answer shown right below the h1: what, for whom, how much */
  answer: string;
  audience: string[];
  includes: string[];
  timeline: string;
  /** Case study slugs from src/app/trabajos/projects */
  cases: string[];
  faq: FaqItem[];
  whatsappMessage: string;
  /** Optional extra content blocks rendered after "Qué incluye" */
  sections?: ServiceSection[];
}

export interface ServiceSection {
  title: string;
  intro?: string;
  items: { title: string; text: string }[];
}

const lowerFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);
const upperFirst = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** "landing page desde $150.000 y página institucional (3 a 5 secciones) desde $375.000" */
function priceSentence(service: ServiceSlug): string {
  const parts = pricesForService(service).map(
    (item) => `${lowerFirst(item.label)} ${fromPrice(item.from)}`,
  );
  return parts.length > 1
    ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`
    : parts[0];
}

function priceFaq(
  question: string,
  service: ServiceSlug,
  detail: string,
): FaqItem {
  return {
    question,
    answer: `${upperFirst(priceSentence(service))} (${pricesUpdatedText.toLowerCase()}). ${detail} ${pricing.foreignNote}`,
  };
}

export const servicePages: ServicePage[] = [
  {
    slug: "paginas-web",
    name: "Websites",
    serviceType: "Website design and development",
    icon: "globe",
    title: `Websites for small businesses ${fromPrice(minPrice("paginas-web"))}`,
    description: `Landing pages ${fromPrice(minPrice("paginas-web"))} and custom business websites: fast, mobile-friendly and ready for Google. Built from Buenos Aires for small businesses anywhere.`,
    headline: "Website design for small businesses and professionals",
    answer: `I design and build custom websites for small businesses, shops and professionals in Argentina, Uruguay and other countries: ${priceSentence("paginas-web")}. Every site works on mobile, loads fast, ships with basic SEO to show up on Google and has direct contact over WhatsApp.`,
    audience: [
      "Shops and stores that need to show up on Google and on the map",
      "Professionals: clinics, firms, salons and barbershops",
      "Ventures launching a product, service or event",
      "Small businesses with no website, or an old one that brings in no inquiries",
    ],
    includes: [
      "Custom design with your brand identity",
      "Works on phones, tablets and computers",
      "Basic technical SEO: titles, descriptions, sitemap and structured data",
      "WhatsApp button, contact form and links to your social media",
      "Google Maps, reviews and visitor analytics",
      "Publishing on your domain and training to use it",
    ],
    timeline:
      "A landing page is usually ready in 1 to 2 weeks and a business website in 2 to 4 weeks, depending on how much content (copy, photos) needs to be prepared.",
    cases: ["mora-machado", "clapton-barberia", "dario-blanco", "arte-urbano", "be-orange"],
    faq: [
      priceFaq(
        "How much does a website for a small business cost?",
        "paginas-web",
        "The final price depends on the number of sections, the content and the integrations you need.",
      ),
      {
        question:
          "What is the difference between a landing page and a business website?",
        answer:
          "A landing page is a single page focused on one specific goal, such as getting people to message you on WhatsApp or sign up for an event. A business website has several sections (home, services, about, contact) to present the whole business.",
      },
      {
        question: "Will my site show up on Google?",
        answer:
          "Yes. Every site ships with basic technical SEO (titles, descriptions, sitemap and structured data) and I help you register it in Google Search Console. Reaching the top results also depends on your content and on the competition in your industry.",
      },
    ],
    whatsappMessage:
      "Hi Salvador! I'd like to ask about a website for my business.",
  },
  {
    slug: "tiendas-online",
    name: "Online stores",
    serviceType: "Online store (e-commerce) development",
    icon: "grid",
    title: `Online stores for small businesses ${fromPrice(minPrice("tiendas-online"))}`,
    description: `Custom online stores ${fromPrice(minPrice("tiendas-online"))}: catalog, cart, Mercado Pago payments and a panel to manage products and orders. For small businesses.`,
    headline: "Online stores for businesses that want to sell every day",
    answer: `I build custom online stores ${fromPrice(minPrice("tiendas-online"))} for businesses in Argentina, Uruguay and other countries: product catalog, cart, Mercado Pago payments and an admin panel to add products, track orders and manage customers without depending on anyone.`,
    audience: [
      "Shops that sell over WhatsApp or Instagram today and want to organize their orders",
      "Brick-and-mortar businesses that want to add online sales",
      "Brands that prefer their own store instead of a platform with a monthly fee",
      "Small businesses with large catalogs, bundles and promotions",
    ],
    includes: [
      "Catalog with categories, search and filters",
      "Cart and checkout with Mercado Pago",
      "Panel to manage products, prices, stock and orders",
      "Featured promotions, bundles and discounts",
      "Customer accounts with purchase history",
      "Reports exportable to Excel or PDF",
    ],
    timeline:
      "An online store usually takes 4 to 6 weeks, depending on the number of products, the payment methods and the integrations you need.",
    cases: ["la-vaca-roja"],
    faq: [
      priceFaq(
        "How much does an online store cost?",
        "tiendas-online",
        "The final price depends on the number of products, the payment methods and the panel features.",
      ),
      {
        question: "Which payment methods can the store accept?",
        answer:
          "The store integrates with Mercado Pago, which accepts credit and debit cards, account balance and other methods. Bank transfers or in-store payment can also be offered.",
      },
      {
        question: "Can I add and edit products myself?",
        answer:
          "Yes. The store includes an admin panel to add products, change prices and stock, set up promotions and follow the status of every order, with no technical knowledge required.",
      },
    ],
    whatsappMessage:
      "Hi Salvador! I'd like to ask about an online store for my business.",
  },
  {
    slug: "sistemas-de-turnos",
    name: "Booking systems",
    serviceType: "Online booking and appointment system development",
    icon: "calendar",
    title: `Custom online booking system ${fromPrice(minPrice("sistemas-de-turnos"))}`,
    description: `Online booking systems ${fromPrice(minPrice("sistemas-de-turnos"))} for clinics, barbershops and professionals: 24/7 bookings, WhatsApp reminders and a management panel.`,
    headline:
      "Online booking system for clinics, salons and professionals",
    answer: `I build custom online booking systems ${fromPrice(minPrice("sistemas-de-turnos"))} for clinics, medical centers, barbershops, salons and professionals: your clients book on their own 24 hours a day, get automatic reminders over WhatsApp or email, and you manage your calendar, staff and services from a single panel.`,
    audience: [
      "Clinics and medical centers with several professionals or locations",
      "Barbershops, hair salons and beauty centers",
      "Professionals who schedule appointments by hand over WhatsApp today",
      "Businesses that need commissions, statistics or loyalty programs",
    ],
    includes: [
      "24/7 online booking from any phone",
      "Automatic confirmations and reminders over WhatsApp and email",
      "Calendar by professional, location and service",
      "Roles and permissions: admin, front desk and professionals",
      "Statistics, commissions and client history",
      "Integration with your website",
    ],
    timeline:
      "A booking system usually takes 4 to 8 weeks, depending on the number of locations, professionals and automations.",
    cases: ["sistema-turnos-sfi", "turnos-clapton"],
    faq: [
      priceFaq(
        "How much does an online booking system cost?",
        "sistemas-de-turnos",
        "The final price depends on the number of locations, professionals, notifications and reports.",
      ),
      {
        question: "Can reminders be sent over WhatsApp?",
        answer:
          "Yes. The system sends automatic confirmations and reminders over WhatsApp, using the official WhatsApp Business API, and by email.",
      },
      {
        question: "Does it work for several professionals or locations?",
        answer:
          "Yes. You can manage several professionals, locations and services, each with its own calendar, and give every user permissions based on their role.",
      },
    ],
    whatsappMessage:
      "Hi Salvador! I'd like to ask about an online booking system.",
  },
  {
    slug: "sistemas-a-medida",
    name: "Custom software",
    serviceType: "Custom software and web system development",
    icon: "document",
    title: "Custom management software for small businesses",
    description: `Custom management software ${fromPrice(minPrice("sistemas-a-medida"))}: internal management, admin panels, SaaS and automations for small businesses in Argentina, Uruguay and beyond.`,
    headline: "Custom and management software for small businesses",
    answer: `I build custom web systems ${fromPrice(minPrice("sistemas-a-medida"))} for small businesses in Argentina, Uruguay and other countries that need to organize how they operate: internal management systems, admin panels, SaaS products and automations that replace spreadsheets and manual tasks.`,
    audience: [
      "Small businesses that run their operations on Excel spreadsheets",
      "Businesses that need a panel for orders, stock, clients or commissions",
      "Founders who want to launch a SaaS product",
      "Companies that want to automate repetitive tasks and connect their tools",
    ],
    includes: [
      "Process review and a phased scope proposal",
      "Web panel with users, roles and permissions",
      "Dashboards with metrics and exportable reports",
      "Integrations with Mercado Pago, WhatsApp and email, plus Argentine electronic invoicing through ARCA if your system needs it",
      "Automations and scheduled tasks",
      "Deployment and follow-up support",
    ],
    timeline:
      "It depends on the scope. Work is done in phases: a first usable version is usually ready in 4 to 8 weeks, and improvements are added afterwards.",
    cases: ["turnos-clapton", "sistema-turnos-sfi", "la-vaca-roja", "mora-machado", "whatsapp-group"],
    sections: [
      {
        title: "What kind of systems I build",
        intro:
          "Every system is designed around how the business really works. These are the most common ones, all with cases in production:",
        items: [
          {
            title: "Internal management and commissions",
            text: "Turnos Clapton: a panel with roles for admin, front desk and barbers, automatically calculated commissions, statistics and client history.",
          },
          {
            title: "Scheduling and automatic notifications",
            text: "Salud Femenina Integral: bookings, role-based access control and automatic WhatsApp and email reminders driven by scheduled tasks.",
          },
          {
            title: "Orders, stock and customers",
            text: "La Vaca Roja: an admin panel for products, prices, orders and users, connected to the online store and Mercado Pago.",
          },
          {
            title: "Self-managed content",
            text: "Mora Machado Construcciones: its own panel to upload projects, photos and videos without touching code, with a dedicated server and daily backups.",
          },
          {
            title: "Automations",
            text: "Bots and scheduled tasks that replace repetitive manual work, such as creating WhatsApp groups in bulk from a spreadsheet.",
          },
        ],
      },
      {
        title: "How custom software is quoted",
        intro: `To keep the price predictable, the project is split into short phases. The first phase, ${fromPrice(minPrice("sistemas-a-medida"))}, already delivers a usable version.`,
        items: [
          {
            title: "1. Free assessment",
            text: "A conversation to understand how you work today: which spreadsheets you use, who does each task and where time is lost.",
          },
          {
            title: "2. Written proposal",
            text: "Fixed scope, timeline and price for the first phase, with possible later improvements already identified.",
          },
          {
            title: "3. First version in 4 to 8 weeks",
            text: "With the essentials working and progress you can try every week. Your real data is loaded and your team is trained.",
          },
          {
            title: "4. Improvements in phases",
            text: "Once it is in use, integrations, reports or automations are added based on what the business really needs.",
          },
        ],
      },
    ],
    faq: [
      priceFaq(
        "How much does custom software cost?",
        "sistemas-a-medida",
        "The final price depends on the scope; large projects are quoted in phases.",
      ),
      {
        question: "What is custom software and when does it make sense?",
        answer:
          "It is web software built around your business processes, instead of adapting your business to a generic tool. It makes sense when spreadsheets or off-the-shelf systems are no longer enough, or when you pay for several tools that don't talk to each other.",
      },
      {
        question: "Custom or off-the-shelf software?",
        answer:
          "Off-the-shelf software makes sense if your process is standard and the tool covers it fully. Custom software makes sense when you end up adapting the business to the tool, pay for several subscriptions that don't talk to each other, or keep solving everything in Excel outside the system.",
      },
      {
        question: "How long does a management system take to build?",
        answer:
          "A first usable version is usually ready in 4 to 8 weeks. Improvements are then added in phases, so you start using it quickly and don't pay for features you don't yet know you'll need.",
      },
      {
        question: "Do you work with businesses outside Buenos Aires?",
        answer:
          "Yes. I'm based in the City of Buenos Aires, but I work remotely with businesses across Argentina, Uruguay and other countries: for example, Turnos Clapton is for a barbershop in Villa María, Córdoba.",
      },
      {
        question: "Can electronic invoicing be built into the system?",
        answer:
          "Yes, as an optional feature: if your system needs it, it can issue Argentine electronic invoices through the web services of ARCA (formerly AFIP). It is not included in every system; it is defined in the proposal. This is separate from the invoice for my own work, which is always a \"Factura C\".",
      },
    ],
    whatsappMessage:
      "Hi Salvador! I'd like to ask about custom software for my business.",
  },
];

/** Last change to the copy of the service pages (prices have their own date in ./pricing) */
export const servicePagesUpdatedAt = "2026-11-18";

export function getServicePage(slug: string): ServicePage | undefined {
  return servicePages.find((page) => page.slug === slug);
}

export const servicePath = (slug: ServiceSlug) => `/servicios/${slug}`;

export const invoiceNote: string =
  "Yes. I always issue an invoice (Argentine \"Factura C\") for every job.";

const allPricesSentence = pricing.items
  .map((item) => `${lowerFirst(item.label)} ${fromPrice(item.from)}`)
  .join(", ");

/** General questions, shown on /servicios (with FAQPage markup) and summarized on the home page */
export const generalFaq: FaqItem[] = [
  {
    question: "How much does a website, an online store or a system cost?",
    answer: `${upperFirst(allPricesSentence)} (${pricesUpdatedText.toLowerCase()}, in Argentine pesos). The final price depends on the scope, and I send it to you in writing before we start. ${pricing.foreignNote}`,
  },
  {
    question: "Do you work with clients in other countries?",
    answer: `Yes. I work with small businesses in Argentina and Uruguay and with clients in other countries, remotely: meetings over video call and follow-up on WhatsApp. ${pricing.foreignNote}`,
  },
  {
    question: "Where are you based and how do you work?",
    answer:
      "I'm based in the City of Buenos Aires, Argentina. Meetings are preferably online, over video call, so I work the same way with clients across the country and abroad. If you are in Buenos Aires, we can also meet in person.",
  },
  {
    question: "Do you issue invoices?",
    answer: invoiceNote,
  },
  {
    question: "How long does it take?",
    answer:
      "A landing page is usually ready in 1 to 2 weeks, a business website in 2 to 4, an online store in 4 to 6 and a booking system or custom software in 4 to 8 weeks. The exact timeline is set in the proposal.",
  },
  {
    question: "What does the process look like?",
    answer:
      "First we have a free call to understand your business. Then I send you a written proposal with scope, timeline and price. During development you see real progress and, at the end, I train you to use your site or system.",
  },
  {
    question: "Do you offer maintenance after delivery?",
    answer:
      "Yes. After delivery I remain available for support, updates and new features. Monthly maintenance is quoted based on what each project needs.",
  },
  {
    question: "How can I contact you?",
    answer: `On WhatsApp at ${person.phone}, by email at ${person.email} or by booking a 30-minute call at ${sobremi.calendar.link}.`,
  },
];
