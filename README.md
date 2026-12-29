# salvacastro.com.ar — Portfolio, servicios y blog de Salvador Castro

🌐 **https://www.salvacastro.com.ar**

Sitio personal y comercial de **Salvador Castro** (desarrollador web freelance, Buenos Aires). Cumple tres funciones:

1. **Vidriera comercial**: vende desarrollo web para PyMEs, comercios y profesionales de Argentina y Uruguay — páginas web, tiendas online, sistemas de turnos y sistemas a medida — con precios publicados, una landing por servicio, FAQ y CTAs a WhatsApp y Cal.com.
2. **Portfolio**: casos de éxito en MDX con ficha técnica (cliente, rubro, ubicación, stack), galería de capturas y link al servicio relacionado.
3. **Blog "Noticias y Tendencias Tech"**: notas de divulgación tecnológica en español (ciberseguridad, IA, productividad, movilidad en CABA…), con filtros, paginación numerada, páginas por categoría, posts relacionados, RSS y `llms.txt`.

El sitio está en **tres idiomas**: español (idioma fuente, en la raíz), inglés (`/en`) y portugués (`/pt`). Solo se escribe en español; las traducciones las genera un script con Claude (ver [Idiomas y traducciones](#idiomas-y-traducciones)).

Construido sobre la plantilla **Magic Portfolio** de [Once UI](https://once-ui.com), fuertemente modificada, traducida al español y orientada a SEO local y a buscadores con IA.

---

## Índice

- [Stack](#stack)
- [Puesta en marcha](#puesta-en-marcha)
- [Variables de entorno](#variables-de-entorno)
- [Scripts](#scripts)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Rutas del sitio](#rutas-del-sitio)
- [Idiomas y traducciones](#idiomas-y-traducciones)
- [Configuración central (`src/app/resources`)](#configuración-central-srcappresources)
- [Servicios y precios](#servicios-y-precios)
- [Contenido: blog y trabajos (MDX)](#contenido-blog-y-trabajos-mdx)
- [Blog: paginación, filtros, tags y relacionados](#blog-paginación-filtros-tags-y-relacionados)
- [SEO, datos estructurados y feeds](#seo-datos-estructurados-y-feeds)
- [Auditoría SEO](#auditoría-seo)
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
| UI | **React 19.3**, TypeScript 5.9 (`strict`, `allowJs`) |
| Sistema de diseño | **Once UI** (copiado en `src/once-ui`, no como dependencia) |
| Estilos | **SCSS Modules** (`sass`, compilador `modern`) + tokens Once UI; PostCSS (`postcss-preset-env` stage 3, `postcss-custom-media`, `postcss-flexbugs-fixes`, `@csstools/postcss-global-data`) |
| Contenido | **MDX** desde el filesystem (`next-mdx-remote/rsc` + `gray-matter` + `remark-gfm`) |
| Traducciones | `scripts/translate.mjs`: API de Claude (`@anthropic-ai/sdk`, dependencia de desarrollo) o Claude Code CLI; validación con `typescript` y `@mdx-js/mdx` |
| Resaltado de código | `prismjs` (módulo `CodeBlock`) |
| Íconos | `react-icons` (registrados por nombre en `src/once-ui/icons.ts`); `lucide-react` solo en `ShareIcons` |
| Imágenes | `next/image` + `sharp`; OG dinámicas con `next/og` (Satori) |
| Tipografía | Geist / Geist Mono vía `next/font/google`; Inter local (`public/fonts/Inter.ttf`) para las imágenes OG |
| Analítica | Umami self-hosted + Google Analytics 4 (opcional) |
| Newsletter | Mailchimp (form embebido) |
| Hosting | VPS propio en DonWeb (Nginx + PM2), deploy con GitHub Actions por SSH |

No hay base de datos ni backend: todo el contenido sale de archivos `.mdx` y de los módulos de `src/app/resources`.

---

## Puesta en marcha

Requisitos: **Node.js 20.9+** (lo exige `sharp`; el CI usa Node 22) y npm.

```bash
git clone git@github.com:salvador-castro/personalweb.git
cd personalweb
npm install
cp .env.example .env.local   # completar valores
npm run dev                  # http://localhost:3000
```

Para probar el build de producción localmente (sitemap, RSS, `llms.txt`, unas 490 páginas estáticas):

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

En el VPS viven en `~/apps/personalweb/shared/.env.production`. En local, en `.env.local`. Ambos están ignorados por git (`.env*`); la única excepción versionada es `.env.example`.

Credenciales que **no** usa el sitio, solo el script de traducción:

| Variable | Dónde | Uso |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Terminal local o secret de GitHub | Traducir con la API de Claude (consume crédito). En local también sirve `ant auth login`. |
| `CLAUDE_CODE_OAUTH_TOKEN` | Secret de GitHub | Traducir en CI con el plan Claude Pro/Max. Se obtiene con `claude setup-token`. Si están las dos, tiene prioridad esta. |

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (`next dev`) |
| `npm run build` | Build de producción (`next build`) |
| `npm run start` | Sirve el build (`next start`) — es lo que corre PM2 en el VPS |
| `npm run translate` | Traduce a inglés y portugués lo que cambió en español, con la API de Claude |
| `npm run translate:cli` | Lo mismo, pero con Claude Code (`claude -p`), a cuenta del plan Pro/Max |
| `npm run seo:audit` | Auditoría SEO de una instancia **en ejecución** (por defecto `http://localhost:3000`; otra URL: `npm run seo:audit -- <url>`) |

No hay linter, formatter ni tests configurados (ver [deuda técnica](#problemas-conocidos--deuda-técnica)). El chequeo de tipos ocurre durante `next build`; para correrlo solo: `npx tsc --noEmit`.

---

## Estructura del proyecto

```
personalweb/
├── .github/workflows/deploy.yml     # Traduce y despliega en cada push a main
├── public/
│   ├── fonts/Inter.ttf              # Fuente para /og
│   └── images/
│       ├── avatar.webp              # Avatar del sitio
│       ├── avatar-og.jpg            # Copia JPEG del avatar para /og y JSON-LD (Satori no lee WebP)
│       ├── blog/<slug>/…            # Imágenes de cada post (.webp)
│       └── projects/<proyecto>/…    # Capturas de cada caso de éxito (.webp)
├── scripts/
│   ├── translate.mjs                # Traducción automática es → en / pt
│   └── seo-audit.mjs                # Auditoría SEO contra un servidor en ejecución
├── src/
│   ├── middleware.ts                # Reescritura de URLs por idioma, 301 y 410 de URLs legacy
│   ├── app/                         # App Router
│   │   ├── [locale]/                # ← TODAS las páginas (es, en, pt)
│   │   │   ├── layout.tsx           # Layout raíz: <html lang>, tema, fondo, Header/Footer, JSON-LD global, GA, Umami
│   │   │   ├── page.tsx             # Home
│   │   │   ├── error.tsx / not-found.tsx
│   │   │   ├── [...rest]/page.tsx   # Cualquier otra URL → 404 en el idioma que corresponde
│   │   │   ├── servicios/           # Índice comercial + [slug]/ (landing por servicio)
│   │   │   ├── sobre-mi/page.tsx    # CV: intro, experiencia, estudios, tecnologías, índice lateral, agenda
│   │   │   ├── trabajos/            # Listado + [slug]/ (detalle)
│   │   │   ├── blog/                # Página 1, page/[page]/, tag/[tag]/ y [slug]/ (detalle)
│   │   │   └── rss.xml/route.ts     # Feed RSS 2.0 por idioma
│   │   ├── blog/posts/*.mdx         # ← CONTENIDO del blog (español)
│   │   ├── trabajos/
│   │   │   ├── projects/*.mdx       # ← CONTENIDO de los casos (español)
│   │   │   └── legacySlugs.ts       # Slugs viejos en PascalCase → kebab-case (para el middleware)
│   │   ├── og/route.tsx             # Generador de imágenes Open Graph (runtime Node)
│   │   ├── llms.txt/route.ts        # Resumen del sitio en Markdown para LLMs
│   │   ├── sitemap.ts / robots.ts
│   │   ├── globals.scss
│   │   ├── resources/               # ← CONFIGURACIÓN, TEXTOS Y PRECIOS
│   │   │   ├── config.js            # baseURL, rutas, tema, efectos, fuentes, header, Mailchimp
│   │   │   ├── content.js           # persona, redes, home, sobre mí, blog, trabajos, servicios, newsletter
│   │   │   ├── pricing.ts           # ← ÚNICA fuente de precios
│   │   │   ├── services.ts          # Contenido de /servicios/[slug] + FAQ general
│   │   │   ├── tags.ts              # Título, descripción e intro de cada página de categoría
│   │   │   ├── ui.ts                # Textos de interfaz (botones, etiquetas, avisos)
│   │   │   ├── locales/{en,pt}/     # Traducciones GENERADAS de los 5 módulos anteriores (sin config.js)
│   │   │   ├── i18n.ts              # getResources(locale): todos los textos de un idioma
│   │   │   └── index.ts             # Re-exporta config + content
│   │   └── utils/
│   │       ├── utils.ts             # getPosts(), validación de imágenes, títulos SEO, lastmod
│   │       ├── tags.ts              # tagSlug(), MIN_POSTS_TO_INDEX_TAG
│   │       ├── url.ts               # absoluteUrl(), joinUrl(), ogImagePath()/ogImageUrl()
│   │       ├── structuredData.ts    # Grafo JSON-LD global, Offer, FAQPage
│   │       ├── formatDate.ts        # Fechas según el idioma
│   │       └── gtag.ts              # GA_MEASUREMENT_ID + gaEvent()
│   ├── i18n/                        # Idiomas (ver "Idiomas y traducciones")
│   │   ├── config.ts                # Idiomas, segmentos de URL, slugs de servicios y nombres de tags
│   │   ├── paths.ts                 # URL interna (español) ↔ URL pública de cada idioma
│   │   ├── content.ts               # Posts y casos por idioma, tags, hreflang (solo servidor)
│   │   ├── server.ts / client.tsx   # Helpers de página / contexto para componentes cliente
│   │   ├── LocalLink.tsx            # Link interno que apunta al idioma actual
│   │   ├── content/{en,pt}/{blog,trabajos}/*.mdx   # Traducciones GENERADAS
│   │   └── manifest.json            # Hash del original en español de cada traducción
│   ├── components/                  # Componentes propios del sitio (ver sección)
│   │   ├── blog/                    # Posts, Post, BlogFilters, BlogPagination, RelatedPosts
│   │   ├── trabajos/Projects.tsx
│   │   └── sobremi/TableOfContents.tsx
│   ├── once-ui/                     # Sistema de diseño (components, modules, styles, tokens, icons)
│   └── types/project.ts             # Sin uso (ver deuda técnica)
├── next.config.mjs                  # Redirects, headers de seguridad y de cache, imágenes, inlineCss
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

| Español | Inglés | Portugués | Contenido |
| --- | --- | --- | --- |
| `/` | `/en` | `/pt` | Hero comercial con badge de caso destacado, servicios con precio, FAQ (4 preguntas), último proyecto, últimos 4 posts, otro proyecto, newsletter |
| `/servicios` | `/en/services` | `/pt/servicos` | 5 tarjetas de servicios (4 con landing propia + mantenimiento), proceso de trabajo, FAQ general completa, CTA WhatsApp + Cal.com |
| `/servicios/paginas-web` | `/en/services/websites` | `/pt/servicos/sites` | Landing por servicio: respuesta directa bajo el h1, precios, para quién es, qué incluye, plazos, casos relacionados, FAQ propia, CTAs |
| `/servicios/tiendas-online` | `/en/services/online-stores` | `/pt/servicos/lojas-virtuais` | Ídem |
| `/servicios/sistemas-de-turnos` | `/en/services/booking-systems` | `/pt/servicos/sistemas-de-agendamento` | Ídem |
| `/servicios/sistemas-a-medida` | `/en/services/custom-software` | `/pt/servicos/sistemas-sob-medida` | Ídem |
| `/sobre-mi` | `/en/about` | `/pt/sobre-mim` | Intro, experiencia laboral, formación, tecnologías, índice lateral, link a agenda |
| `/trabajos`, `/trabajos/[slug]` | `/en/work/…` | `/pt/trabalhos/…` | Listado de casos; detalle con ficha, galería y CTA al servicio |
| `/blog`, `/blog/[slug]` | `/en/blog/…` | `/pt/blog/…` | Página 1 + filtros + newsletter; detalle con índice, FAQ (si tiene), relacionados y CTA a servicios |
| `/blog/page/[n]` | `/en/blog/page/[n]` | `/pt/blog/page/[n]` | Páginas 2…N |
| `/blog/tag/[tag]` | `/en/blog/tag/[tag]` | `/pt/blog/tag/[tag]` | Posts de una categoría, con el slug traducido (`ciberseguridad` / `cybersecurity` / `ciberseguranca`) |
| `/rss.xml` | `/en/rss.xml` | `/pt/rss.xml` | RSS del blog |

Sin versión por idioma: `/sitemap.xml` (incluye los tres), `/robots.txt`, `/llms.txt` (en español) y `/og?title=…` (imagen OG 1920×1080, runtime Node).

Todo es estático (SSG) salvo `/og` y las URLs que no existen. Las rutas dinámicas usan `dynamicParams = false`, así que un slug inexistente muestra la página de 404 y responde con estado 404. No agregar `loading.tsx` a las rutas con `[slug]`: Next empieza a responder antes de saber si el slug existe y el 404 sale con estado 200.

La visibilidad de las secciones se controla con `routes` en [config.js](src/app/resources/config.js), con las rutas en español. Si una está en `false`, [RouteGuard](src/components/RouteGuard.tsx) renderiza el 404 en los tres idiomas, el Header oculta el link y el sitemap y `llms.txt` omiten la página de la sección. Las rutas hijas de `/blog`, `/trabajos` y `/servicios` también quedan ocultas, pero los posts y casos siguen listados en el sitemap.

---

## Idiomas y traducciones

El español es la única fuente de verdad. **No editar a mano los archivos generados** (`src/app/resources/locales/`, `src/i18n/content/`): se cambia el original y se vuelve a traducir.

### Cómo funcionan las URLs

1. Internamente todas las páginas viven en `app/[locale]/` con los nombres de sección en español.
2. El [middleware](src/middleware.ts) reescribe la URL pública a la interna: `/en/services/websites` → `/en/servicios/websites`; `/blog` → `/es/blog`.
3. `/es/…` redirige (301) a la versión sin prefijo, y una sección en el idioma equivocado va a la correcta (`/en/servicios` → `/en/services`, `/services` → `/servicios`).
4. En el código y en el contenido los links internos se escriben **siempre con la ruta en español** (`/blog/mi-post`, `/servicios/paginas-web`). Se convierten con `localizeHref()` en el servidor, `localize()` de `useI18n()` en el cliente o `<LocalLink>`. Si un post o caso no tiene traducción, el link va al original en español.

No hay detección automática de idioma: se cambia con el selector del header ([LanguageSwitcher](src/components/LanguageSwitcher.tsx)), que lleva a la misma página en el otro idioma o a su home si no existe.

### Qué se traduce

| Origen (español) | Destino |
| --- | --- |
| `src/app/blog/posts/*.mdx`, `src/app/trabajos/projects/*.mdx` | `src/i18n/content/<idioma>/<blog\|trabajos>/<slug-en-español>.mdx` |
| `content.js`, `services.ts`, `pricing.ts`, `tags.ts`, `ui.ts` | `src/app/resources/locales/<idioma>/` |

Una traducción MDX solo guarda su `slug`, el texto (`title`, `seoTitle`, `summary`, `faq`, `industry`, `location`) y el cuerpo. Fechas, imágenes, tag, stack y links salen siempre del archivo en español. El nombre del archivo es el slug en español; el `slug` del frontmatter es la URL pública y **no cambia** al volver a traducir.

Un post sin traducir simplemente no aparece en ese idioma. Los posts y casos traducidos llevan al pie un aviso con link al original.

### Uso del script

```bash
npm run translate -- --dry-run          # qué falta traducir y costo estimado, sin llamar a la API
npm run translate:cli                   # traduce lo pendiente con tu plan de Claude
npm run translate -- --only <texto>     # solo archivos cuya ruta contiene <texto>
npm run translate -- --check            # valida las traducciones existentes, sin llamar a la API
```

| Opción | Efecto |
| --- | --- |
| `--locale en\|pt` | Un solo idioma |
| `--limit <n>` | Como máximo `n` archivos |
| `--force` | Traduce aunque el original no haya cambiado |
| `--accept` | Marca las traducciones actuales como al día (tras un retoque manual o un cambio que no afecta al texto) |
| `--concurrency <n>` | Pedidos en paralelo (4 por defecto) |
| `--soft` | Nunca falla: solo avisa (lo usa el CI) |
| `--model <nombre>` | Otro modelo (por defecto `claude-opus-5-5` con API, `sonnet` con CLI) |

- **Qué está pendiente**: compara el hash del original con [manifest.json](src/i18n/manifest.json). Cualquier cambio en el archivo en español, incluso una fecha, lo marca como pendiente.
- **Validación**: rechaza una traducción si cambian links, imágenes, componentes o bloques de código, si falta un campo, si el MDX no compila o si en un módulo se altera algo que no sea texto visible. Reintenta una vez con los errores como guía.
- **Limpieza**: sin `--only`, borra las traducciones cuyo original ya no existe.
- **Progreso**: guarda archivo por archivo; si se corta, la próxima corrida sigue desde ahí.

En cada push a `main` el CI traduce lo pendiente antes de desplegar (ver [Deploy](#deploy)).

### Agregar un idioma

Sumar el código en `locales` y completar los mapas de [config.ts](src/i18n/config.ts), agregarlo a `LANGUAGES` en `translate.mjs`, correr la traducción y registrar los módulos generados en `resources/i18n.ts` y `src/i18n/client.tsx`. También hay textos por idioma en `structuredData.ts` y `rss.xml/route.ts`.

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

### Leer los textos desde el código

Las páginas usan `getResources(locale)` ([i18n.ts](src/app/resources/i18n.ts)), que junta `content`, `services`, `pricing`, `tags` y `ui` del idioma. Los componentes cliente usan `useI18n()`. Importar directamente de `content.js` devuelve siempre el español: solo sirve para datos que no se traducen (teléfono, redes, avatar).

### `content.js`

- **`person`** — nombre, rol (`Desarrollador web freelance`), avatar, email, GitHub, LinkedIn, X, YouTube, número de WhatsApp (`whatsapp` sin `+`, `phone` formateado), zona horaria, ciudad, idiomas.
- **`social`** — íconos del footer/sobre mí.
- **`waLink(message)`** — helper que arma links `wa.me` con mensaje precargado.
- **`home`** — title/description SEO, headline, subline `featured` (badge del hero, hoy Clapton Barbershop) y `updatedAt` (lastmod del sitemap). El "Proyecto destacado" de más abajo no sale de acá: es siempre el caso con `publishedAt` más reciente.
- **`sobremi`** — `updatedAt` (lastmod del sitemap), índice lateral, avatar, `calendar.link` (Cal.com), intro, experiencias, estudios y tecnologías.
- **`blog`**, **`trabajos`** — títulos, meta titles y descripciones.
- **`servicios`** — hero, `offerings` (5 tarjetas de servicios con features y caso; mantenimiento no tiene landing ni precio), `process` (pasos de trabajo, también usados en `llms.txt`) y `cta`.
- **`newsletter`** — textos del bloque Mailchimp y `display`.

Varios textos son JSX, así que admiten `<strong>`, saltos, etc. Para links internos dentro de ellos, usar `<LocalLink>`.

### `ui.ts` y `tags.ts`

- **`ui.ts`** — textos de interfaz: menú, botones, filtros, paginación, compartir, newsletter, 404 y error.
- **`tags.ts`** — `tagContent`: `<title>`, meta description e introducción de cada página de categoría, por slug en español.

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

Además: `updatedAt` (fecha ISO, usada para el lastmod de `/servicios*` y como `validFrom` de las ofertas), `updatedLabel` ("octubre 2026"), moneda (`ARS`), moneda extranjera (`USD`) y la nota para clientes del exterior.

En inglés y portugués los precios se muestran como `ARS 150,000` / `ARS 150.000`, para que no se confundan con dólares.

Helpers: `formatPrice()` → `$150.000`, `fromPrice()` → `desde $150.000`, `pricesForService()`, `minPrice(service?)`, `pricesUpdatedText`.

**Para actualizar precios**: cambiar los montos y actualizar `updatedAt` + `updatedLabel` en el archivo en español, y correr la traducción (o dejar que lo haga el CI). Si la traducción falla, `/en` y `/pt` siguen mostrando los montos viejos.

### `services.ts` — landings por servicio

Define `servicePages` (una entrada por `ServiceSlug`) con: `name`, `serviceType` (schema.org), `icon`, `title`/`description` SEO, `headline`, `answer` (respuesta directa "qué, para quién, cuánto" pensada para snippets y buscadores con IA), `audience`, `includes`, `timeline`, `cases` (slugs de `trabajos/projects` a mostrar), `faq`, `whatsappMessage` y `sections` (bloques extra opcionales).

También exporta `generalFaq` (FAQ general de `/servicios`, resumida a 4 en el home e incluida en `llms.txt`), `invoiceNote`, `getServicePage()`, `servicePath()` y `servicePagesUpdatedAt` (actualizarla al cambiar los textos: define el lastmod de `/servicios*` junto con `pricing.updatedAt`).

Para agregar un servicio nuevo: sumar el slug al tipo `ServiceSlug` y sus ítems en `pricing.ts`, crear la entrada en `servicePages`, definir sus slugs por idioma en `serviceSlugs` ([src/i18n/config.ts](src/i18n/config.ts)) y, si corresponde, la tarjeta en `servicios.offerings` de `content.js`. La página, el sitemap, el JSON-LD y `llms.txt` se generan solos.

---

## Contenido: blog y trabajos (MDX)

Los originales en español se leen del filesystem en build con `getPosts()` ([utils.ts](src/app/utils/utils.ts)); `getEntries()` ([content.ts](src/i18n/content.ts)) les suma las traducciones. **En español, el slug es el nombre del archivo** sin extensión. Hay 122 posts y 12 casos, todos en los tres idiomas (29/12/2026).

### Nuevo post del blog

1. Crear `src/app/blog/posts/<slug>.mdx` (slug en kebab-case, en español, sin tildes).
2. Subir imágenes a `public/images/blog/<slug>/` en `.webp` (convención: `<slug>-1.webp`, `<slug>-2.webp`…).
3. Frontmatter:

```yaml
---
title: "Título del post"            # h1 de la página
seoTitle: "Título corto"            # opcional: <title> y og:title si el título supera los 60 caracteres
publishedAt: "2026-10-01"          # YYYY-MM-DD; define orden, RSS y sitemap
updatedAt: "2026-10-26"            # opcional: solo si cambia el CONTENIDO (no por retoques de título/summary)
summary: "Resumen para la meta description, de 120 a 160 caracteres."
image: "/images/blog/<slug>/<slug>-1.webp"   # portada / OG
tag: "Tecnología"                  # una sola categoría, siempre en español
faq:                               # opcional: sección de preguntas visible + FAQPage en JSON-LD
  - question: "¿Pregunta?"
    answer: "Respuesta en texto plano."
---
```

4. Traducir con `npm run translate:cli` y commitear las traducciones junto con el post, o dejar que las genere el CI.

Categorías en uso (122 posts al 29/12/2026):

| Tag | Posts | Español | Inglés | Portugués |
| --- | --- | --- | --- | --- |
| Ciberseguridad | 33 | `ciberseguridad` | `cybersecurity` | `ciberseguranca` |
| Tecnología | 32 | `tecnologia` | `technology` | `tecnologia` |
| Inteligencia Artificial | 23 | `inteligencia-artificial` | `artificial-intelligence` | `inteligencia-artificial` |
| Sociedad | 13 | `sociedad` | `society` | `sociedade` |
| Productividad | 11 | `productividad` | `productivity` | `produtividade` |
| Movilidad | 7 | `movilidad` | `mobility` | `mobilidade` |
| Música | 2 | `musica` | `music` | `musica` |
| Semana Tech BA | 1 | `semana-tech-ba` | `buenos-aires-tech-week` | `semana-tech-ba` |

Un tag nuevo genera automáticamente su página, pero conviene agregar su nombre por idioma en `tagNames` ([src/i18n/config.ts](src/i18n/config.ts)); si no, se muestra en español en todos. También su título, descripción e intro en `tagContent` ([tags.ts](src/app/resources/tags.ts)). Hasta tener **3 posts** (`MIN_POSTS_TO_INDEX_TAG`) la página sale con `noindex, follow` y queda fuera del sitemap. `Seguridad` se fusionó en `Ciberseguridad` (con 301 en el middleware): no volver a usarlo.

Reglas editoriales: **no citar Wikipedia** como fuente; preferir fuentes primarias/oficiales.

Convención de commit: `Add post: <slug>`.

### Nuevo caso de éxito

1. Crear `src/app/trabajos/projects/<slug>.mdx` en **kebab-case y minúsculas** (el nombre de archivo es la URL; el middleware redirige cualquier mayúscula a minúscula).
2. Capturas en `public/images/projects/<proyecto>/` (`.webp`).
3. Frontmatter:

```yaml
---
title: "Proyecto: descripción corta"
seoTitle: "Título corto"               # opcional, igual que en el blog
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

Para que el caso aparezca en la landing de un servicio, agregar su slug a `cases` en `services.ts`; la ficha del caso también enlaza a esos servicios. Después, traducir igual que un post.

Casos actuales (12): `arte-urbano`, `be-orange`, `bitcoin-week`, `clapton-barberia`, `crud-movies-php`, `dario-blanco`, `la-vaca-roja`, `mora-machado`, `plugin-agency`, `sistema-turnos-sfi`, `turnos-clapton` y `whatsapp-group`.

### Componentes disponibles dentro del MDX

[mdx.tsx](src/components/mdx.tsx) mapea los elementos Markdown a componentes Once UI:

- **Encabezados** con ancla (`HeadingLink`). El título de la página es el único `h1`: un `#` dentro del MDX se renderiza como `h2`.
- **Imágenes** con `SmartImage` (16:9, ampliables). Si el archivo local no existe, la imagen **se omite** en vez de romperse. Si el `alt` está vacío o es genérico ("imagen", "foto 2"), se usa el título de la página. En los posts, la primera imagen carga con prioridad.
- **Links**: internos con `SmartLink` (escritos con la ruta en español; se adaptan al idioma), anclas `#` normales, externos con `target="_blank"` + `rel="noopener noreferrer"`. Un link a `/blog/<slug>` de un post que **todavía no existe** se renderiza como texto plano (y avisa en dev); se activa solo cuando el post se publica.
- **Código** inline y bloques con Prism (`CodeBlock`).
- **Tablas** GFM (`remark-gfm`).
- `<Callout title="…">`: caja destacada para la respuesta rápida (precios, fechas).
- `<ShareIcons />`: botones para compartir; se agrega a mano al final de cada post.
- También: `Heading`, `Text`, `CodeBlock`, `InlineCode`, `Card`, `Grid`, `Row`, `Column`, `Icon`, `SmartImage` y `SmartLink`.

### Imágenes faltantes

`getPosts()` valida contra `public/` todas las imágenes del frontmatter y del cuerpo:

- **Portada (`image`) faltante** → se reemplaza por la imagen OG generada (`/og?title=…`).
- **Galería (`images`) faltante** → se quita del carrusel.
- **Imagen del cuerpo faltante** → no se renderiza.

En todos los casos se loguea una vez `[posts] Missing image in <archivo>: public/<ruta> (falling back)` durante el build.

---

## Blog: paginación, filtros, tags y relacionados

- **Paginación** ([BlogPagination.tsx](src/components/blog/BlogPagination.tsx)): `POSTS_PER_PAGE = 13`, con layout fijo por página: 1 post destacado + 2 con miniatura + 10 en grilla de 2 columnas. Navegación **numerada** con todas las páginas enlazadas desde todas (las más profundas quedan a un clic) más Anterior/Siguiente. `/blog/page/1` redirige a `/blog` (301 en español, 307 en `/en` y `/pt`).
- **Filtros** ([BlogFilters.tsx](src/components/blog/BlogFilters.tsx)), panel colapsable con búsqueda por título (insensible a mayúsculas y tildes), categoría y mes/año. Se sincronizan con la URL (`?q=…&tag=…&fecha=YYYY-MM`) para compartir vistas filtradas; al llegar con parámetros, el panel se abre solo. Con un filtro activo se reemplaza la vista paginada por la lista filtrada. El parámetro `tag` lleva el nombre en español en los tres idiomas. Al componente cliente solo le llega lo que muestra la tarjeta (`PostCard`), sin el cuerpo del post.
- **Tags**: se renderizan como links rastreables a la página de la categoría en el idioma actual; `tagSlug()` normaliza (sin tildes, minúsculas, guiones).
- **Relacionados** ([RelatedPosts.tsx](src/components/blog/RelatedPosts.tsx)): al pie de cada post, 4 artículos (primero los del mismo tag, completando con los más recientes) + tarjeta "¿Necesitás una web para tu negocio?" que lleva a `/servicios`.
- **Fechas**: `formatDate()` según el idioma ("1 de octubre de 2026" / "October 1, 2026").

---

## SEO, datos estructurados y feeds

### Metadatos

- `Meta.generate()` por página: title, description, canonical, hreflang, Open Graph y Twitter. Los posts y casos usan su portada como imagen OG; el resto, `/og?title=…` (vía `ogImageUrl()`).
- **hreflang**: `es-AR`, `en`, `pt-BR` y `x-default` (español), en el `<head>` y en el sitemap, solo entre versiones que existen. Cada idioma tiene su propio canonical.
- `metadataBase` = `baseURL`.
- `<html lang>` e `inLanguage` del JSON-LD según el idioma (`es-AR`, `en`, `pt-BR`).
- Verificación de Search Console opcional por variable de entorno.
- Las URLs absolutas se arman siempre con `absoluteUrl()` / `joinUrl()` ([url.ts](src/app/utils/url.ts)), que nunca duplican protocolo ni host (hubo un bug histórico de URLs del tipo `/https:/www.salvacastro.com.ar/...`).

### JSON-LD

- **Global** (en el layout, [structuredData.ts](src/app/utils/structuredData.ts)): un `@graph` con `Person` (`/#person`), `ProfessionalService` (`/#business`, con `areaServed` CABA/AMBA/Argentina/Uruguay, `priceRange`, monedas y `OfferCatalog` armado desde `pricing.ts`) y `WebSite` (`/#website`). Las demás páginas referencian esos `@id`.
- **Por página** con `<Schema as="webPage" | "blog" | "blogPosting" | "profilePage" | …>` + breadcrumbs.
- **Servicios**: `Service` con `Offer` por ítem de precio + `FAQPage` en cada `/servicios/[slug]` y en `/servicios`.
- **Posts**: `BlogPosting`, más `FAQPage` en el mismo `@graph` si el frontmatter tiene `faq`.
- **Casos**: `CreativeWork` con `keywords` (stack), `genre` (rubro), `locationCreated` y `sameAs` (link del proyecto si no es GitHub).

### Feeds y archivos para crawlers

- **`sitemap.xml`**: 447 URLs, 149 por idioma: rutas activas, landings de servicios, posts, casos y tags con ≥ 3 posts, cada una con sus alternativas hreflang. Las páginas `/blog/page/N` son indexables pero quedan afuera. **Todos los `lastmod` salen de fechas de contenido** (`updatedAt`/`publishedAt` de posts y casos, `pricing.updatedAt`, `servicePagesUpdatedAt`, `home.updatedAt`, `sobremi.updatedAt`), nunca de la fecha de build. Las traducciones comparten la fecha del original.
- **`robots.txt`**: permite todo y permite explícitamente crawlers de IA (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended). Apunta al sitemap.
- **`rss.xml`**: RSS 2.0 del blog, uno por idioma, ordenado por fecha, con categoría y autor.
- **`llms.txt`**: resumen en Markdown pensado para LLMs: quién es, servicios con precios y plazos, zona de trabajo, facturación, proceso, casos de éxito, FAQ general, contacto, páginas y listado completo de posts. Está en español y enlaza a las versiones en inglés y portugués.

### Imagen OG (`/og`)

[og/route.tsx](src/app/og/route.tsx) genera un PNG 1920×1080 con título, avatar, nombre y rol. Sanea el título (emojis, caracteres de control, máx. 120 chars), corta el render a los 8 segundos y tiene tres niveles de fallback para que un crawler nunca reciba un 5xx: render normal (cache 1 año, `immutable`) → render sin emoji/scripts no latinos y sin avatar (cache 5 min) → fondo liso generado con `sharp`.

---

## Auditoría SEO

[seo-audit.mjs](scripts/seo-audit.mjs) recorre el sitemap más los tags y páginas del blog en español, y revisa en cada URL: respuesta 200, un solo `<h1>`, title ≤ 60 caracteres, description de 120 a 160, canonical absoluto con `www`, `og:image` que responde y breadcrumbs. Termina con código 1 si alguna falla.

```bash
npm run build && npm run start
npm run seo:audit          # en otra terminal
```

Estado al 29/12/2026: pasan **las 456** páginas. `translate.mjs` ya pide estos largos al traducir, pero no los valida: conviene correr la auditoría después de agregar posts.

---

## Redirecciones y URLs legacy

Además de la [reescritura por idioma](#cómo-funcionan-las-urls):

**En [middleware.ts](src/middleware.ts)** (corre en todo excepto `_next/`, `images/`, `fonts/` y `favicon.ico`):

- URLs con dominio duplicado (`/https:/www.salvacastro.com.ar/…`) → 301 a su ruta real. Si el dominio pegado es otro → **410**.
- URLs basura que empiezan con `&` → **410**, para que salgan del índice más rápido que con un 404.
- Casos con el slug viejo en PascalCase (`/trabajos/ClaptonBarberia`) → 301 al kebab-case ([legacySlugs.ts](src/app/trabajos/legacySlugs.ts)).
- Tags con el nombre crudo (`/blog/tag/Tecnolog%C3%ADa`, mayúsculas, espacios) → slug limpio (`/blog/tag/tecnologia`). Se hace acá porque los redirects de `next.config` no matchean bien rutas con tildes.
- Tags fusionados (`TAG_ALIASES`): `seguridad` → `ciberseguridad`.

Las reglas de tags y casos solo se aplican a las URLs en español: las de `/en` y `/pt` nunca tuvieron versión vieja.

**En [next.config.mjs](next.config.mjs)** (`redirects()`, todas 301):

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
| `social_click` | — (envía `network`) | Redes del footer |

Los `source` son iguales en los tres idiomas. **No** registran evento los botones de WhatsApp del hero del home ni los del CTA de cada caso.

`<TrackClick event properties>` envuelve cualquier elemento (incluso Server Components) con `display: contents` para registrar el click sin alterar el layout.

---

## Componentes propios

En `src/components/` (los más usados se exportan desde `index.ts`):

| Componente | Qué hace |
| --- | --- |
| `Header` | Navegación sticky (respeta `routes`), ubicación, hora local, `ThemeToggle` y `LanguageSwitcher` |
| `LanguageSwitcher` | Links a la página actual en los otros idiomas. Cada página publica sus URLs con `<PageAlternates>` |
| `TranslatedNotice` | Aviso al pie de posts y casos traducidos, con link al original |
| `Footer` | Redes (`social`) y créditos |
| `RouteGuard` | Renderiza el 404 si la ruta está deshabilitada; cálculo síncrono (SSR sin spinner) |
| `WhatsAppFAB` | Botón flotante de WhatsApp: aparece con scroll > 300 px, mensaje precargado; oculto en `/servicios*` y sus versiones en otros idiomas (ya tienen CTAs) |
| `TrackClick` | Wrapper para eventos de GA |
| `Faq` | Acordeón nativo `<details>/<summary>`: accesible por teclado y con las respuestas en el HTML del servidor (legibles para crawlers e IA) |
| `Mailchimp` | Bloque de newsletter |
| `ShareIcons` | Botones para compartir un post (componente cliente) |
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
- Todo el contenido es SSG; `getEntries()` y `getPublishedBlogSlugs()` se calculan una vez por proceso en producción.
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

El HTML se sirve además con `Cache-Control: public, max-age=0, s-maxage=0, must-revalidate`, para que ningún proxy guarde páginas que apunten a archivos de un deploy anterior. Los assets de `/_next/static` conservan su cache de un año.

- Links externos del MDX con `rel="noopener noreferrer"`.
- `/og` sanea el título recibido por query string.
- RSS con escape XML de todos los campos y anunciado en el `<head>` de cada página, en su idioma (`Meta.generate()`).
- `.env*` ignorado por git; los secretos del deploy viven en GitHub Secrets.

---

## Deploy

Hosting en **VPS propio (DonWeb)**: Nginx como reverse proxy + PM2 corriendo `next start`.

1. Cada push a `main` (o un disparo manual, `workflow_dispatch`) ejecuta [deploy.yml](.github/workflows/deploy.yml), con dos jobs:
   - **`translate`**: corre `npm run translate -- --soft` (con `--cli` si existe `CLAUDE_CODE_OAUTH_TOKEN`) y commitea el resultado a `main` como `Update translations [skip ci]`. Sin credenciales solo avisa.
   - **`deploy`**: corre después, **aunque la traducción haya fallado**.
2. El job de deploy no buildea en GitHub: arma la clave SSH desde los secrets `VPS_SSH_KEY` y `VPS_KNOWN_HOSTS` y se conecta al VPS ejecutando el comando de deploy `personalweb`. El build y el reinicio de PM2 ocurren en el servidor.
3. `concurrency: deploy-vps` sin cancelación: los deploys se encolan, nunca se pisan. Timeouts: 180 minutos para traducir y 20 para desplegar.
4. Las variables de entorno viven en `~/apps/personalweb/shared/.env.production` del VPS (no en el repo). Como son `NEXT_PUBLIC_*`, cambiarlas requiere redeployar.
5. Umami corre en el mismo VPS, en `graph.salvacastro.com.ar`.

Como el CI puede commitear traducciones, conviene hacer `git pull` antes de seguir trabajando. Para que no haga falta, traducir en local antes del push.

Secrets de GitHub: `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS` y, opcionales, `CLAUDE_CODE_OAUTH_TOKEN` o `ANTHROPIC_API_KEY`.

`output: 'export'` está comentado en `next.config.mjs`: el sitio **no** es export estático porque necesita runtime Node para `/og` y el middleware.

Ramas: solo se trabaja con `main` y `develop`.

---

## Convenciones

- **Commits**: Conventional Commits en inglés — `feat(blog): …`, `fix(seo): …`, `perf(home): …`, `content: …`, `content(seo): …`, `chore: …`; posts nuevos como `Add post: <slug>`.
- **Idioma**: UI y contenido se escriben en español rioplatense (voseo) y se traducen con el script; código, comentarios y nombres en inglés.
- **Imágenes**: `.webp`, en carpetas por slug.
- **Textos del sitio**: en `content.js`, `services.ts`, `tags.ts` o `ui.ts`, no hardcodeados en componentes (si no, no se traducen).
- **Links internos**: siempre con la ruta en español, pasados por `localizeHref()`, `localize()` o `<LocalLink>`.
- **Archivos generados**: `resources/locales/`, `i18n/content/` y `manifest.json` no se editan a mano.
- **Precios**: solo en `pricing.ts`.
- **Fuentes del blog**: nada de Wikipedia.
- **`updatedAt`** en posts solo cuando cambia el contenido real (afecta el `lastmod` del sitemap).

---

## Recetas rápidas

| Quiero… | Dónde |
| --- | --- |
| Publicar un post | `src/app/blog/posts/<slug>.mdx` + `public/images/blog/<slug>/` → `npm run translate:cli` → commit `Add post: <slug>` → push a `main` |
| Corregir una traducción | Editar el `.mdx` o módulo generado, `npm run translate -- --check` y commitear. Se conserva mientras no cambie el original; si cambia, el script parte de esa versión |
| Cambiar un botón o etiqueta | `src/app/resources/ui.ts` + traducir |
| Cambiar el nombre de una sección en la URL | `sectionSegments` en `src/i18n/config.ts` (agregar los redirects de las URLs viejas) |
| Actualizar precios | Montos + `updatedAt` + `updatedLabel` en `src/app/resources/pricing.ts` |
| Cambiar WhatsApp / email / redes | `person` en `content.js` |
| Cambiar el link de agenda | `sobremi.calendar.link` en `content.js` |
| Cambiar el badge del hero | `home.featured` en `content.js` |
| Cambiar el proyecto destacado del home | Es el caso con `publishedAt` más reciente |
| Mostrar un caso en una landing de servicio | `cases` en `services.ts` |
| Ocultar una sección | `routes` en `config.js` |
| Cambiar colores / bordes / fondo | `style` y `effects` en `config.js` |
| Renombrar un tag | Cambiar el `tag` en los posts + `tagNames` en `src/i18n/config.ts` + `tagContent` en `tags.ts` + agregar el slug viejo a `TAG_ALIASES` en `middleware.ts` |
| Renombrar una imagen ya indexada | Agregar el redirect en `next.config.mjs` |
| Verificar Search Console / GA | Variables de entorno + redeploy |

---

## Problemas conocidos / deuda técnica

Revisado el 29/12/2026 con un build de producción, `tsc`, la validación de traducciones (`--check`) y la auditoría SEO.

| # | Problema | Detalle | Sugerencia |
| --- | --- | --- | --- |
| 1 | Posts programados | No hay filtro por `publishedAt`: un post con fecha futura se publica igual al hacer push. | Filtrar en `getPosts()` o no commitear hasta la fecha. |
| 2 | Imágenes pendientes | Falta la imagen de `checklist-digital-2027`, `code-review-como-pedir-y-dar`, `ia-2026-balance-trabajo`, `ingles-para-devs` y `primer-ano-como-junior`. Se usa la OG generada. | Subirlas antes de publicar. |
| 3 | Sin linter ni tests | Se quitaron ESLint y Biome. No hay tests. | Agregar ESLint con flat config o Biome, y sumarlo a CI junto con `tsc --noEmit` y `translate -- --check`. |
| 4 | Deploy sin build en CI | Si el build falla en el VPS, se detecta recién ahí. | Correr `npm run build` en el workflow antes del SSH. |
| 5 | Auditoría centrada en español | `seo-audit.mjs` no revisa los breadcrumbs de `/en` y `/pt`, ni sus páginas de paginación o tags con pocos posts. | Contemplar los prefijos y segmentos de cada idioma. |
| 6 | Restos sin traducir | El `aria-label` de `ThemeToggle` está fijo en español. La opción relativa de `formatDate` también (y calcula mal cerca de un cambio de mes), aunque hoy no se usa. | Pasar el primero a `ui.ts`; borrar la opción relativa. |
| 7 | Clicks de WhatsApp sin medir | Los botones del hero del home y del CTA de los casos no envían evento. | Envolverlos con `TrackClick`. |
| 8 | Código y datos sin uso | `src/types/project.ts` no se importa. `home.featured.display` no se lee. El `linkedIn` de `team` no se muestra, y en los casos no coincide con el de `content.js` (`salvador-castro` / `salvador-castro95`). | Borrar o unificar. |
| 9 | Tipado de `tag` | En `readMDXFile`, `tag` cae a `[]` si falta, aunque el tipo es `string`. | Usar `undefined` como default. |

---

## Licencia

**CC BY-NC 4.0** — se puede compartir y adaptar con atribución y **sin fines comerciales**. Ver [LICENSE](LICENSE).

Basado en [Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) de Once UI.

---

**Contacto:** [salva@salvacastro.com.ar](mailto:salva@salvacastro.com.ar) · [WhatsApp](https://wa.me/5491135655755) · [LinkedIn](https://www.linkedin.com/in/salvador-castro95) · [GitHub](https://github.com/salvador-castro) · [YouTube](https://youtube.com/@salva.castro)
