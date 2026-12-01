# salvacastro.com.ar — Portfolio, servicios y blog de Salvador Castro

🌐 **https://www.salvacastro.com.ar**

Sitio personal y comercial de **Salvador Castro** (desarrollador web freelance, Buenos Aires). Cumple tres funciones:

1. **Vidriera comercial**: vende desarrollo web para PyMEs, comercios y profesionales de Argentina y Uruguay — páginas web, tiendas online, sistemas de turnos y sistemas a medida — con precios publicados, una landing por servicio, FAQ y CTAs a WhatsApp y Cal.com.
2. **Portfolio**: casos de éxito en MDX con ficha técnica (cliente, rubro, ubicación, stack), galería de capturas y link al servicio relacionado.
3. **Blog "Noticias y Tendencias Tech"**: notas de divulgación tecnológica en español (ciberseguridad, IA, productividad, movilidad en CABA…), con filtros, paginación numerada, páginas por categoría, posts relacionados, RSS y `llms.txt`.

Construido sobre la plantilla **Magic Portfolio** de [Once UI](https://once-ui.com), fuertemente modificada, traducida al español y orientada a SEO local y a buscadores con IA.

---

## Índice

- [Stack](#stack)
- [Puesta en marcha](#puesta-en-marcha)
- [Variables de entorno](#variables-de-entorno)
- [Scripts](#scripts)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Rutas del sitio](#rutas-del-sitio)
- [Configuración central (`src/app/resources`)](#configuración-central-srcappresources)
- [Servicios y precios](#servicios-y-precios)
- [Contenido: blog y trabajos (MDX)](#contenido-blog-y-trabajos-mdx)
- [Blog: paginación, filtros, tags y relacionados](#blog-paginación-filtros-tags-y-relacionados)
- [SEO, datos estructurados y feeds](#seo-datos-estructurados-y-feeds)
- [Redirecciones y URLs legacy](#redirecciones-y-urls-legacy)
- [Analítica y tracking de conversiones](#analítica-y-tracking-de-conversiones)
- [Componentes propios](#componentes-propios)
- [Diseño y sistema de UI (Once UI)](#diseño-y-sistema-de-ui-once-ui)
- [Performance](#performance)
- [Seguridad](#seguridad)
- [Deploy](#deploy)
- [Convenciones](#convenciones)
- [Recetas rápidas](#recetas-rápidas)
- [Problemas conocidos / deuda técnica](#problemas-conocidos--deuda-técnica)
- [Licencia](#licencia)

---

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | **Next.js 15.5** (App Router, React Server Components, middleware) |
| UI | **React 19.2**, TypeScript 5.8 (`strict`, `allowJs`) |
| Sistema de diseño | **Once UI** (copiado en `src/once-ui`, no como dependencia) |
| Estilos | **SCSS Modules** (`sass`, compilador `modern`) + tokens Once UI; PostCSS (`postcss-preset-env` stage 3, `postcss-custom-media`, `postcss-flexbugs-fixes`, `@csstools/postcss-global-data`) |
| Contenido | **MDX** desde el filesystem (`next-mdx-remote/rsc` + `gray-matter` + `remark-gfm`) |
| Resaltado de código | `prismjs` (módulo `CodeBlock`) |
| Íconos | `react-icons`, `lucide-react` (registrados por nombre en `src/once-ui/icons.ts`) |
| Imágenes | `next/image` + `sharp`; OG dinámicas con `next/og` (Satori) |
| Tipografía | Geist / Geist Mono vía `next/font/google`; Inter local (`public/fonts/Inter.ttf`) para las imágenes OG |
| Analítica | Umami self-hosted + Google Analytics 4 (opcional) |
| Newsletter | Mailchimp (form embebido) |
| Hosting | VPS propio en DonWeb (Nginx + PM2), deploy con GitHub Actions por SSH |

No hay base de datos ni backend: todo el contenido sale de archivos `.mdx` y de los módulos de `src/app/resources`.

---

## Puesta en marcha

Requisitos: **Node.js 18.18+** (recomendado 20 LTS) y npm.

```bash
git clone git@github.com:salvador-castro/personalweb.git
cd personalweb
npm install
cp .env.example .env.local   # completar valores
npm run dev                  # http://localhost:3000
```

Para probar el build de producción localmente (sitemap, RSS, `llms.txt`, páginas estáticas):

```bash
npm run build && npm run start
```

> El build imprime `[posts] Missing image in …` por cada imagen referenciada en un MDX que no existe en `public/`. Es la forma rápida de detectar imágenes faltantes (ver [Imágenes faltantes](#imágenes-faltantes)).

---

## Variables de entorno

Todas son `NEXT_PUBLIC_*`, así que **se incrustan en el bundle al compilar**: si se agrega o cambia una, hay que volver a buildear.

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_URL` | Recomendada en producción | Dominio del sitio (`www.salvacastro.com.ar`). Se normaliza: se quita cualquier `http(s)://` y `/` final y se antepone `https://`. Se usa en metadatos, canonical, sitemap, RSS, OG, JSON-LD y `llms.txt`. Si falta, cae a `https://www.salvacastro.com.ar`. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | No | ID de GA4 (`G-XXXXXXXXXX`). Si no está, no se carga gtag y `gaEvent()` no hace nada. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | Código de verificación de Google Search Console (método meta tag). |

En el VPS viven en `~/apps/personalweb/shared/.env.production`. En local, en `.env.local`. Ambos están ignorados por git (`.env*`).

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (`next dev`) |
| `npm run build` | Build de producción (`next build`) |
| `npm run start` | Sirve el build (`next start`) — es lo que corre PM2 en el VPS |

No hay linter, formatter ni tests configurados (ver [deuda técnica](#problemas-conocidos--deuda-técnica)). El chequeo de tipos ocurre durante `next build`.

---

## Estructura del proyecto

```
personalweb/
├── .github/workflows/deploy.yml     # Deploy al VPS en cada push a main
├── public/
│   ├── fonts/Inter.ttf              # Fuente para /og
│   └── images/
│       ├── avatar.webp              # Avatar del sitio
│       ├── avatar-og.jpg            # Copia JPEG del avatar para /og y JSON-LD (Satori no lee WebP)
│       ├── blog/<slug>/…            # Imágenes de cada post (.webp)
│       └── projects/<proyecto>/…    # Capturas de cada caso de éxito (.webp)
├── src/
│   ├── middleware.ts                # 301 de URLs legacy (dominio duplicado, tags con tildes, tags fusionados)
│   ├── app/                         # App Router
│   │   ├── layout.tsx               # Layout raíz: tema, fondo, Header/Footer, JSON-LD global, GA, Umami, RouteGuard
│   │   ├── page.tsx                 # Home
│   │   ├── error.tsx / not-found.tsx
│   │   ├── globals.scss / layout.module.scss
│   │   ├── servicios/
│   │   │   ├── page.tsx             # Índice comercial: servicios, proceso, FAQ general, CTAs
│   │   │   └── [slug]/page.tsx      # Landing por servicio (precios, para quién, qué incluye, plazos, casos, FAQ)
│   │   ├── sobre-mi/page.tsx        # CV: intro, experiencia, estudios, tecnologías, índice lateral, agenda
│   │   ├── trabajos/
│   │   │   ├── page.tsx             # Listado de casos
│   │   │   ├── [slug]/page.tsx      # Detalle de caso + loading.tsx
│   │   │   └── projects/*.mdx       # ← contenido de los casos
│   │   ├── blog/
│   │   │   ├── page.tsx             # Página 1 + filtros + newsletter
│   │   │   ├── page/[page]/         # Páginas 2…N
│   │   │   ├── tag/[tag]/           # Listado por categoría
│   │   │   ├── [slug]/page.tsx      # Detalle de post + loading.tsx
│   │   │   └── posts/*.mdx          # ← contenido del blog
│   │   ├── og/route.tsx             # Generador de imágenes Open Graph (runtime Node)
│   │   ├── rss.xml/route.ts         # Feed RSS 2.0
│   │   ├── llms.txt/route.ts        # Resumen del sitio en Markdown para LLMs
│   │   ├── sitemap.ts / robots.ts
│   │   ├── resources/               # ← CONFIGURACIÓN, TEXTOS Y PRECIOS
│   │   │   ├── config.js            # baseURL, rutas, tema, efectos, fuentes, header, Mailchimp
│   │   │   ├── content.js           # persona, redes, home, sobre mí, blog, trabajos, servicios, newsletter
│   │   │   ├── pricing.ts           # ← ÚNICA fuente de precios
│   │   │   ├── services.ts          # Contenido de /servicios/[slug] + FAQ general
│   │   │   └── index.ts             # Re-exporta config + content
│   │   └── utils/
│   │       ├── utils.ts             # getPosts(), getBlogTags(), validación de imágenes, lastmod
│   │       ├── tags.ts              # tagSlug(), tagPath(), MIN_POSTS_TO_INDEX_TAG
│   │       ├── url.ts               # absoluteUrl(), joinUrl(), ogImagePath()/ogImageUrl()
│   │       ├── structuredData.ts    # Grafo JSON-LD global, Offer, FAQPage
│   │       ├── formatDate.ts        # Fechas en es-AR
│   │       └── gtag.ts              # GA_MEASUREMENT_ID + gaEvent()
│   ├── components/                  # Componentes propios del sitio (ver sección)
│   │   ├── blog/                    # Posts, Post, BlogFilters, BlogPagination, RelatedPosts
│   │   ├── trabajos/Projects.tsx
│   │   └── sobremi/TableOfContents.tsx
│   ├── once-ui/                     # Sistema de diseño (components, modules, styles, tokens, icons)
│   └── types/project.ts
├── next.config.mjs                  # Redirects, headers de seguridad, imágenes, inlineCss
├── postcss.config.js
├── tsconfig.json                    # Alias @/* → src/*
├── skills-lock.json                 # Skills de agentes IA instalados (Claude/Vercel/etc.)
├── .env.example
└── LICENSE
```

Carpetas locales **ignoradas por git**: `social-media/` (calendario de redes y prompts de imágenes), `.seo/` (exports CSV de Search Console), `docs/prompt-*.md`, `seo-context*.txt`, `.agents`.

Alias de import: `@/*` → `src/*`.

---

## Rutas del sitio

| Ruta | Contenido | Generación |
| --- | --- | --- |
| `/` | Hero comercial con badge de caso destacado, servicios, FAQ (4 preguntas), caso destacado, últimos 4 posts, newsletter | Estática |
| `/servicios` | Hero, 4 servicios con features y caso de estudio, proceso de trabajo, FAQ general completa, CTA WhatsApp + Cal.com | Estática |
| `/servicios/[slug]` | `paginas-web`, `tiendas-online`, `sistemas-de-turnos`, `sistemas-a-medida`: respuesta directa bajo el h1, precios, para quién es, qué incluye, plazos, casos relacionados, FAQ propia, CTAs | SSG, `dynamicParams = false` |
| `/sobre-mi` | Intro, experiencia laboral, formación, tecnologías, índice lateral, link a agenda | Estática |
| `/trabajos` | Listado de casos de éxito | Estática |
| `/trabajos/[slug]` | Detalle de caso (MDX) con ficha, galería y CTA al servicio | SSG, `dynamicParams = false` |
| `/blog` | Página 1 del blog + filtros + newsletter | Estática |
| `/blog/page/[n]` | Páginas 2…N (`/blog/page/1` → 301 a `/blog`) | SSG, `dynamicParams = false` |
| `/blog/tag/[tag]` | Posts de una categoría (slug sin tildes: `inteligencia-artificial`) | SSG, `dynamicParams = false` |
| `/blog/[slug]` | Detalle de post, compartir, relacionados y CTA a servicios | SSG, `dynamicParams = false` |
| `/og?title=…` | Imagen OG 1920×1080 dinámica | Runtime Node |
| `/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/llms.txt` | Feeds / SEO | `force-static` |

Como todas las rutas dinámicas usan `dynamicParams = false`, **cualquier slug inexistente devuelve un 404 real** (no un 200 con contenido vacío).

La visibilidad de las secciones se controla con `routes` en [config.js](src/app/resources/config.js). Si una ruta está en `false`, [RouteGuard](src/components/RouteGuard.tsx) renderiza el 404, el Header oculta el link y el sitemap/`llms.txt` la omiten. Las rutas hijas de `/blog`, `/trabajos` y `/servicios` heredan el flag de su ruta base.

---

## Configuración central (`src/app/resources`)

Casi todo lo editable sin tocar componentes vive acá.

### `config.js`

- **`baseURL`** — derivado y normalizado desde `NEXT_PUBLIC_BASE_URL`.
- **`routes`** — habilita/oculta secciones (`/`, `/servicios`, `/sobre-mi`, `/blog`, `/trabajos`).
- **`font`** — Geist como fuente principal (`display: 'optional'`, fuera del camino crítico del LCP) y Geist Mono para código (`swap`).
- **`style`** — tema Once UI: `neutral: gray`, `brand: cyan`, `accent: red`, `solid: contrast`, `solidStyle: flat`, `border: playful`, `surface: translucent`, `transition: all`, `scaling: 100`. Se aplican como atributos `data-*` en `<html>`.
- **`effects`** — fondo global: patrón de puntos activo (opacidad 40, color `brand-background-strong`); gradiente, grid, líneas y máscara de cursor desactivados.
- **`display`** — muestra ubicación, hora local y switch de tema en el header.
- **`mailchimp`** — URL `action` del formulario y efectos visuales propios del bloque de newsletter.

### `content.js`

- **`person`** — nombre, rol (`Desarrollador web freelance`), avatar, email, GitHub, LinkedIn, X, YouTube, número de WhatsApp (`whatsapp` sin `+`, `phone` formateado), zona horaria, ciudad, idiomas.
- **`social`** — íconos del footer/sobre mí.
- **`waLink(message)`** — helper que arma links `wa.me` con mensaje precargado.
- **`home`** — title/description SEO, headline, subline y `featured` (badge del caso destacado, hoy Clapton Barbershop).
- **`sobremi`** — `updatedAt` (lastmod del sitemap), índice lateral, avatar, `calendar.link` (Cal.com), intro, experiencias, estudios y tecnologías.
- **`blog`**, **`trabajos`** — títulos, meta titles y descripciones.
- **`servicios`** — hero, `offerings` (tarjetas de servicios con features y caso), `process` (pasos de trabajo, también usados en `llms.txt`) y `cta`.
- **`newsletter`** — textos del bloque Mailchimp y `display`.

Los textos son JSX, así que admiten `<strong>`, saltos, etc.

---

## Servicios y precios

### `pricing.ts` — única fuente de precios

Los precios **nunca** se escriben a mano en textos: se leen de acá y se propagan automáticamente a home, `/servicios`, `/servicios/[slug]`, FAQ, meta descriptions, JSON-LD (`Offer`, `priceRange`) y `llms.txt`.

| `id` | Servicio | Ítem | Desde (ARS) |
| --- | --- | --- | --- |
| `landing` | `paginas-web` | Landing page | 150.000 |
| `institucional` | `paginas-web` | Página institucional (hasta 5 secciones) | 375.000 |
| `tienda` | `tiendas-online` | Tienda online | 450.000 |
| `turnos` | `sistemas-de-turnos` | Sistema de turnos | 500.000 |
| `medida` | `sistemas-a-medida` | Sistema a medida | 500.000 |

Además: `updatedAt` (fecha ISO, usada como lastmod de `/servicios*` y como `validFrom` de las ofertas), `updatedLabel` ("octubre 2026"), moneda (`ARS`), moneda extranjera (`USD`) y la nota para clientes del exterior.

Helpers: `formatPrice()` → `$150.000`, `fromPrice()` → `desde $150.000`, `pricesForService()`, `minPrice(service?)`, `pricesUpdatedText`.

**Para actualizar precios**: cambiar los montos y actualizar `updatedAt` + `updatedLabel`. Nada más.

### `services.ts` — landings por servicio

Define `servicePages` (una entrada por `ServiceSlug`) con: `name`, `serviceType` (schema.org), `icon`, `title`/`description` SEO, `headline`, `answer` (respuesta directa "qué, para quién, cuánto" pensada para snippets y buscadores con IA), `audience`, `includes`, `timeline`, `cases` (slugs de `trabajos/projects` a mostrar), `faq` y `whatsappMessage`.

También exporta `generalFaq` (FAQ general de `/servicios`, resumida a 4 en el home e incluida en `llms.txt`), `invoiceNote`, `getServicePage()` y `servicePath()`.

Para agregar un servicio nuevo: sumar el slug al tipo `ServiceSlug` y sus ítems en `pricing.ts`, crear la entrada en `servicePages` y, si corresponde, la tarjeta en `servicios.offerings` de `content.js`. La página, el sitemap, el JSON-LD y `llms.txt` se generan solos.

---

## Contenido: blog y trabajos (MDX)

Ambos se leen del filesystem en build con `getPosts()` ([utils.ts](src/app/utils/utils.ts)). **El slug es el nombre del archivo** sin extensión.

### Nuevo post del blog

1. Crear `src/app/blog/posts/<slug>.mdx` (slug en kebab-case, en español, sin tildes).
2. Subir imágenes a `public/images/blog/<slug>/` en `.webp` (convención: `<slug>-1.webp`, `<slug>-2.webp`…).
3. Frontmatter:

```yaml
---
title: "Título del post"
publishedAt: "2026-10-01"          # YYYY-MM-DD; define orden, RSS y sitemap
updatedAt: "2026-10-26"            # opcional: solo si cambia el CONTENIDO (no por retoques de título/summary)
summary: "Resumen de 1–3 oraciones (se usa como meta description)."
image: "/images/blog/<slug>/<slug>-1.webp"   # portada / OG
tag: "Tecnología"                  # una sola categoría
---
```

Categorías en uso (y cantidad de posts al momento de escribir esto, 81 en total):

| Tag | Posts | Slug |
| --- | --- | --- |
| Ciberseguridad | 22 | `ciberseguridad` |
| Tecnología | 19 | `tecnologia` |
| Inteligencia Artificial | 15 | `inteligencia-artificial` |
| Productividad | 8 | `productividad` |
| Movilidad | 7 | `movilidad` |
| Sociedad | 7 | `sociedad` |
| Musica | 2 | `musica` |
| Semana Tech BA | 1 | `semana-tech-ba` |

Un tag nuevo genera automáticamente su página `/blog/tag/<slug>`. Hasta tener **3 posts** (`MIN_POSTS_TO_INDEX_TAG`) la página sale con `noindex, follow` y queda fuera del sitemap. `Seguridad` se fusionó en `Ciberseguridad` (con 301 en el middleware): no volver a usarlo.

Reglas editoriales: **no citar Wikipedia** como fuente; preferir fuentes primarias/oficiales.

Convención de commit: `Add post: <slug>`.

### Nuevo caso de éxito

1. Crear `src/app/trabajos/projects/<Slug>.mdx` (PascalCase o kebab-case; el nombre de archivo es la URL).
2. Capturas en `public/images/projects/<proyecto>/` (`.webp`).
3. Frontmatter:

```yaml
---
title: "Proyecto: descripción corta"
publishedAt: "2026-04-30"
summary: "Qué es y qué resuelve."
client: "Nombre del cliente"          # ficha (opcional)
industry: "Barbería"                  # ficha (opcional) → schema genre
location: "Villa María, Córdoba"      # ficha (opcional) → schema locationCreated
service: "paginas-web"                # ServiceSlug (opcional) → link y CTA al servicio
stack: ["React", "TypeScript", "Vite"] # opcional → chips + schema keywords
link: "https://sitio-del-proyecto.com" # opcional; si es de github.com se muestra como repositorio
images:
  - "/images/projects/<proyecto>/demo1.webp"
  - "/images/projects/<proyecto>/demo2.webp"
team:
  - name: "Salvador Castro"
    role: "Desarrollador Full Stack"
    avatar: "/images/avatar.webp"
    linkedIn: "https://www.linkedin.com/in/salvador-castro95"
---
```

Para que el caso aparezca en la landing de un servicio, agregar su slug a `cases` en `services.ts`.

Casos actuales: Arte Urbano, Be Orange, Bitcoin Week, Clapton Barbería, Turnos Clapton, Dario Blanco, La Vaca Roja, Sistema de Turnos SFI, CRUD Movies PHP, Plugin Agency y WhatsApp Group Bot.

### Componentes disponibles dentro del MDX

[mdx.tsx](src/components/mdx.tsx) mapea los elementos Markdown a componentes Once UI:

- **Encabezados** con ancla (`HeadingLink`). El título de la página es el único `h1`: un `#` dentro del MDX se renderiza como `h2`.
- **Imágenes** con `SmartImage` (16:9, ampliables). Si el archivo local no existe, la imagen **se omite** en vez de romperse.
- **Links**: internos con `SmartLink`, anclas `#` normales, externos con `target="_blank"` + `rel="noopener noreferrer"`. Un link a `/blog/<slug>` de un post que **todavía no existe** se renderiza como texto plano (y avisa en dev); se activa solo cuando el post se publica.
- **Código** inline y bloques con Prism (`CodeBlock`).
- **Tablas** GFM (`remark-gfm`).
- `<ShareIcons />` disponible como componente.

### Imágenes faltantes

`getPosts()` valida contra `public/` todas las imágenes del frontmatter y del cuerpo:

- **Portada (`image`) faltante** → se reemplaza por la imagen OG generada (`/og?title=…`).
- **Galería (`images`) faltante** → se quita del carrusel.
- **Imagen del cuerpo faltante** → no se renderiza.

En todos los casos se loguea una vez `[posts] Missing image in <archivo>: public/<ruta> (falling back)` durante el build.

---

## Blog: paginación, filtros, tags y relacionados

- **Paginación** ([BlogPagination.tsx](src/components/blog/BlogPagination.tsx)): `POSTS_PER_PAGE = 13`, con layout fijo por página: 1 post destacado + 2 con miniatura + 10 en grilla de 2 columnas. Navegación **numerada** con todas las páginas enlazadas desde todas (las más profundas quedan a un clic) más Anterior/Siguiente. `/blog/page/1` redirige 301 a `/blog`.
- **Filtros** ([BlogFilters.tsx](src/components/blog/BlogFilters.tsx)), panel colapsable con búsqueda por título (insensible a mayúsculas y tildes), categoría y mes/año. Se sincronizan con la URL (`?q=…&tag=…&fecha=YYYY-MM`) para compartir vistas filtradas; al llegar con parámetros, el panel se abre solo. Con un filtro activo se reemplaza la vista paginada por la lista filtrada. Al componente cliente solo le llegan `title`, `publishedAt`, `image` y `tag` (payload RSC chico).
- **Tags**: se renderizan como links rastreables a `/blog/tag/<slug>`; `tagSlug()` normaliza (sin tildes, minúsculas, guiones).
- **Relacionados** ([RelatedPosts.tsx](src/components/blog/RelatedPosts.tsx)): al pie de cada post, 4 artículos (primero los del mismo tag, completando con los más recientes) + tarjeta "¿Necesitás una web para tu negocio?" que lleva a `/servicios`.
- **Fechas**: `formatDate()` en `es-AR` ("1 de octubre de 2026"), con opción relativa ("hace 2 m").

---

## SEO, datos estructurados y feeds

### Metadatos

- `Meta.generate()` por página: title, description, canonical, Open Graph y Twitter. Las imágenes OG usan `/og?title=…` (vía `ogImageUrl()`).
- `metadataBase` = `baseURL`; feed RSS anunciado en `<head>` con `alternates.types`.
- `<html lang="es">`, JSON-LD con `inLanguage: "es-AR"`.
- Verificación de Search Console opcional por variable de entorno.
- Las URLs absolutas se arman siempre con `absoluteUrl()` / `joinUrl()` ([url.ts](src/app/utils/url.ts)), que nunca duplican protocolo ni host (hubo un bug histórico de URLs del tipo `/https:/www.salvacastro.com.ar/...`).

### JSON-LD

- **Global** (en el layout, [structuredData.ts](src/app/utils/structuredData.ts)): un `@graph` con `Person` (`/#person`), `ProfessionalService` (`/#business`, con `areaServed` CABA/AMBA/Argentina/Uruguay, `priceRange`, monedas y `OfferCatalog` armado desde `pricing.ts`) y `WebSite` (`/#website`). Las demás páginas referencian esos `@id`.
- **Por página** con `<Schema as="webPage" | "blog" | "blogPosting" | "profilePage" | …>` + breadcrumbs.
- **Servicios**: `Service` con `Offer` por ítem de precio + `FAQPage` en cada `/servicios/[slug]` y en `/servicios`.
- **Casos**: `keywords` (stack), `genre` (rubro), `locationCreated` y `sameAs` (link del proyecto si no es GitHub).

### Feeds y archivos para crawlers

- **`sitemap.xml`**: rutas activas, landings de servicios, posts, páginas de paginación, casos y tags con ≥ 3 posts. **Todos los `lastmod` salen de fechas de contenido** (`updatedAt`/`publishedAt` de posts, `pricing.updatedAt`, `sobremi.updatedAt`), nunca de la fecha de build. Cada página de paginación toma el post más nuevo que muestra.
- **`robots.txt`**: permite todo y permite explícitamente crawlers de IA (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended). Apunta al sitemap.
- **`rss.xml`**: RSS 2.0 del blog, ordenado por fecha, con categoría y autor.
- **`llms.txt`**: resumen en Markdown pensado para LLMs: quién es, servicios con precios y plazos, zona de trabajo, facturación, proceso, casos de éxito, FAQ general, contacto, páginas y listado completo de posts.

### Imagen OG (`/og`)

[og/route.tsx](src/app/og/route.tsx) genera un PNG 1920×1080 con título, avatar, nombre y rol. Sanea el título (caracteres de control, máx. 120 chars) y tiene tres niveles de fallback para que un crawler nunca reciba un 5xx: render normal (cache 1 año, `immutable`) → render sin emoji/scripts no latinos y sin avatar (cache 5 min) → fondo liso generado con `sharp`.

---

## Redirecciones y URLs legacy

Todas son **301** hacia `https://www.salvacastro.com.ar`.

**En [middleware.ts](src/middleware.ts)** (corre en todo excepto `_next/`, `images/`, `fonts/` y `favicon.ico`):

- URLs con dominio duplicado (`/https:/www.salvacastro.com.ar/…`) → su ruta real.
- Tags con el nombre crudo (`/blog/tag/Tecnolog%C3%ADa`, mayúsculas, espacios) → slug limpio (`/blog/tag/tecnologia`). Se hace acá porque los redirects de `next.config` no matchean bien rutas con tildes.
- Tags fusionados (`TAG_ALIASES`): `seguridad` → `ciberseguridad`.

**En [next.config.mjs](next.config.mjs)** (`redirects()`):

- `/blog/page/1` → `/blog`.
- Imágenes renombradas que Google todavía tenía indexadas (`gestorContraseniasGoogle` → `gestorContraseniaGoogle`, `avatar.jpeg` → `avatar.webp`, logo viejo de Clapton).

Al renombrar una imagen o un slug ya indexado, agregar el redirect correspondiente.

---

## Analítica y tracking de conversiones

- **Umami** self-hosted (`graph.salvacastro.com.ar`), cargado con `strategy="afterInteractive"`. El website ID está en el layout (no es secreto: queda visible en el HTML).
- **Google Analytics 4** (si existe `NEXT_PUBLIC_GA_MEASUREMENT_ID`): un stub inline encola eventos en `dataLayer` y `gtag.js` se carga con `strategy="lazyOnload"` para no competir con el render inicial.
- Vercel Analytics fue removido (el sitio ya no está en Vercel).
- **Eventos personalizados** con `gaEvent(name, params)`:

| Evento | `source` | Dónde |
| --- | --- | --- |
| `whatsapp_click` | `fab` | Botón flotante de WhatsApp |
| `whatsapp_click` / `calendar_click` | `servicios_hero`, `servicios_cta_final` | `/servicios` |
| `whatsapp_click` / `calendar_click` | `servicio_<slug>_hero`, `servicio_<slug>_cta_final` | `/servicios/[slug]` |
| `calendar_click` | `sobre-mi` | `/sobre-mi` |

`<TrackClick event properties>` envuelve cualquier elemento (incluso Server Components) con `display: contents` para registrar el click sin alterar el layout.

---

## Componentes propios

En `src/components/` (exportados desde `index.ts`):

| Componente | Qué hace |
| --- | --- |
| `Header` | Navegación sticky (respeta `routes`), ubicación, hora local y `ThemeToggle` |
| `Footer` | Redes (`social`) y créditos |
| `RouteGuard` | Renderiza el 404 si la ruta está deshabilitada; cálculo síncrono (SSR sin spinner) |
| `WhatsAppFAB` | Botón flotante de WhatsApp: aparece con scroll > 300 px, mensaje precargado; oculto en `/servicios*` (que ya tiene CTAs) |
| `TrackClick` | Wrapper para eventos de GA |
| `Faq` | Acordeón nativo `<details>/<summary>`: accesible por teclado y con las respuestas en el HTML del servidor (legibles para crawlers e IA) |
| `Mailchimp` | Bloque de newsletter |
| `ShareIcons` | Botones para compartir un post (Server Component) |
| `ProjectCard`, `trabajos/Projects` | Tarjetas y listado de casos con carrusel |
| `blog/Posts`, `blog/Post` | Listado y tarjeta de post |
| `blog/BlogFilters`, `blog/BlogPagination`, `blog/RelatedPosts` | Ver [Blog](#blog-paginación-filtros-tags-y-relacionados) |
| `sobremi/TableOfContents` | Índice lateral de `/sobre-mi` |
| `ScrollToHash`, `Portal`, `ThemeToggle` | Utilidades de UI |
| `mdx.tsx` | Mapeo de componentes para MDX |

---

## Diseño y sistema de UI (Once UI)

- `src/once-ui/` es una copia local del sistema de diseño (no un paquete npm), recortada a los componentes que se usan.
- Layout con primitivas `Flex`, `Column`, `Row`, `Grid`; tipografía con `Heading`/`Text` y variantes (`display-strong-m`, `body-default-l`…).
- Tokens SCSS en `src/once-ui/tokens/` y utilidades en `src/once-ui/styles/`.
- Íconos: se usan por nombre (`prefixIcon="chevronLeft"`); para agregar uno hay que registrarlo en `src/once-ui/icons.ts`.
- **Tema claro/oscuro/sistema**: un script inline en `<head>` lee `localStorage.theme` y setea `data-theme` antes del primer paint (sin flash). Toggle en el header.
- Breakpoints compartidos con PostCSS mediante `@csstools/postcss-global-data` + `postcss-custom-media` (`src/once-ui/styles/breakpoints.scss`).
- Animaciones de entrada con `RevealFx` (desactivadas en elementos candidatos a LCP).

---

## Performance

Optimizaciones aplicadas (ver commits `perf(...)`):

- `experimental.inlineCss: true` — CSS inline en el HTML para eliminar hojas de estilo que bloquean el render.
- Fuente principal con `display: 'optional'`.
- Headline del hero visible desde el primer paint (`revealedByDefault`).
- Imágenes debajo del pliegue con lazy-load y `sizes` ajustados.
- Payload RSC recortado: el listado del blog y los relacionados no reciben el cuerpo de los posts.
- `RouteGuard` síncrono → las páginas públicas se renderizan en el servidor sin spinner.
- GA cargado en idle; Umami `afterInteractive`.
- Todo el contenido es SSG; `getPublishedBlogSlugs()` se calcula una vez por proceso.
- Imágenes en `.webp` vía `next/image`. Patrones permitidos: locales `/images/**` y `/og`; remotos `cdn.simpleicons.org`, `raw.githubusercontent.com/devicons/devicon`, `cdn.jsdelivr.net`, `vite.dev`, `cdn.worldvectorlogo.com`, `img.icons8.com`, `user-images.githubusercontent.com`.

---

## Seguridad

Headers globales en [next.config.mjs](next.config.mjs):

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-DNS-Prefetch-Control: on
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- Links externos del MDX con `rel="noopener noreferrer"`.
- `/og` sanea el título recibido por query string.
- RSS con escape XML de todos los campos.
- `.env*` ignorado por git; los secretos del deploy viven en GitHub Secrets.

---

## Deploy

Hosting en **VPS propio (DonWeb)**: Nginx como reverse proxy + PM2 corriendo `next start`.

1. Cada push a `main` (o un disparo manual, `workflow_dispatch`) ejecuta [deploy.yml](.github/workflows/deploy.yml).
2. El workflow no buildea en GitHub: arma la clave SSH desde los secrets `VPS_SSH_KEY` y `VPS_KNOWN_HOSTS` y se conecta al VPS ejecutando el comando de deploy `personalweb`. El build y el reinicio de PM2 ocurren en el servidor.
3. `concurrency: deploy-vps` sin cancelación: los deploys se encolan, nunca se pisan. Timeout de 20 minutos.
4. Las variables de entorno viven en `~/apps/personalweb/shared/.env.production` del VPS (no en el repo). Como son `NEXT_PUBLIC_*`, cambiarlas requiere redeployar.
5. Umami corre en el mismo VPS, en `graph.salvacastro.com.ar`.

`output: 'export'` está comentado en `next.config.mjs`: el sitio **no** es export estático porque necesita runtime Node para `/og` y el middleware.

Ramas: solo se trabaja con `main` y `develop`.

---

## Convenciones

- **Commits**: Conventional Commits en inglés — `feat(blog): …`, `fix(seo): …`, `perf(home): …`, `content: …`, `content(seo): …`, `chore: …`; posts nuevos como `Add post: <slug>`.
- **Idioma**: UI y contenido en español rioplatense (voseo); código, comentarios y nombres en inglés.
- **Imágenes**: `.webp`, en carpetas por slug.
- **Textos del sitio**: en `content.js` / `services.ts`, no hardcodeados en componentes.
- **Precios**: solo en `pricing.ts`.
- **Fuentes del blog**: nada de Wikipedia.
- **`updatedAt`** en posts solo cuando cambia el contenido real (afecta el `lastmod` del sitemap).

---

## Recetas rápidas

| Quiero… | Dónde |
| --- | --- |
| Publicar un post | `src/app/blog/posts/<slug>.mdx` + `public/images/blog/<slug>/` → commit `Add post: <slug>` → push a `main` |
| Actualizar precios | Montos + `updatedAt` + `updatedLabel` en `src/app/resources/pricing.ts` |
| Cambiar WhatsApp / email / redes | `person` en `content.js` |
| Cambiar el link de agenda | `sobremi.calendar.link` en `content.js` |
| Cambiar el caso destacado del home | `home.featured` en `content.js` |
| Mostrar un caso en una landing de servicio | `cases` en `services.ts` |
| Ocultar una sección | `routes` en `config.js` |
| Cambiar colores / bordes / fondo | `style` y `effects` en `config.js` |
| Renombrar un tag | Cambiar el `tag` en los posts + agregar el slug viejo a `TAG_ALIASES` en `middleware.ts` |
| Renombrar una imagen ya indexada | Agregar el redirect en `next.config.mjs` |
| Verificar Search Console / GA | Variables de entorno + redeploy |

---

## Problemas conocidos / deuda técnica

| # | Problema | Detalle | Sugerencia |
| --- | --- | --- | --- |
| 1 | Sin linter ni tests | Se quitaron ESLint (config `.eslintrc` incompatible con `eslint-config-next` 16) y Biome. No hay tests. | Agregar ESLint con flat config (`eslint.config.mjs`) o Biome y un `tsc --noEmit`, y sumarlos a CI antes del deploy. |
| 2 | Tag `Musica` | Sin tilde y con solo 2 posts (`noindex`). `Semana Tech BA` tiene 1. | Renombrar a `Música` (el slug no cambia) o fusionar con otra categoría. |
| 3 | `formatDate` relativo | Compara año/mes/día por separado; p. ej. un post del 30/09 visto el 01/10 da "hace 1 m". | Calcular la diferencia en días con timestamps. |
| 4 | Posts programados | No hay filtro por `publishedAt`: un post con fecha futura se publica igual al hacer push. | Filtrar en `getPosts()` o no commitear hasta la fecha. |
| 5 | Tipos duplicados | `src/types/project.ts` define un `ProjectMetadata` reducido que no incluye los campos nuevos (`client`, `stack`, `service`…) que sí tiene `Metadata` en `utils.ts`. | Exportar un único tipo desde `utils.ts`. |
| 6 | Tipado de `tag` | En `readMDXFile`, `tag` cae a `[]` si falta, aunque el tipo es `string`. | Usar `undefined` como default. |
| 7 | Deploy sin build en CI | Si el build falla en el VPS, se detecta recién ahí. | Correr `npm ci && npm run build` en el workflow antes del SSH. |

---

## Licencia

**CC BY-NC 4.0** — se puede compartir y adaptar con atribución y **sin fines comerciales**. Ver [LICENSE](LICENSE).

Basado en [Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) de Once UI.

---

**Contacto:** [salva@salvacastro.com.ar](mailto:salva@salvacastro.com.ar) · [WhatsApp](https://wa.me/5491135655755) · [LinkedIn](https://www.linkedin.com/in/salvador-castro95) · [GitHub](https://github.com/salvador-castro) · [YouTube](https://youtube.com/@salva.castro)
