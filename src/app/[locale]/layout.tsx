import "@/once-ui/styles/index.scss";
import "@/once-ui/tokens/index.scss";
import "../globals.scss";

import classNames from "classnames";

import { Footer, Header, RouteGuard, WhatsAppFAB } from "@/components";
import { baseURL, effects, style, font } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { htmlLang, type Locale } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { projectSlugMap, pageAlternates } from "@/i18n/content";
import { localeStaticParams, resolveLocale } from "@/i18n/server";
import styles from "./layout.module.scss";

import { Background, Column, Flex, ThemeProvider, ToastProvider } from "@/once-ui/components";
import { opacity, SpacingToken } from "@/once-ui/types";
import { Meta, JsonLd } from "@/once-ui/modules";
import { siteGraph } from "@/app/utils/structuredData";
import { GA_MEASUREMENT_ID } from "@/app/utils/gtag";
import Script from "next/script";
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Only es, en and pt: anything else is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return localeStaticParams();
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const { home } = getResources(locale);
  const alternates = pageAlternates("/");
  const meta = Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: alternates[locale],
    locale,
  });

  return {
    ...meta,
    metadataBase: new URL(baseURL),
    alternates: {
      ...meta.alternates,
      types: {
        "application/rss+xml": `${baseURL}${locale === "es" ? "" : `/${locale}`}/rss.xml`,
      },
    },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

function navLabels(locale: Locale) {
  const { servicios, sobremi, trabajos, blog } = getResources(locale);
  return { servicios: servicios.label, "sobre-mi": sobremi.label, trabajos: trabajos.label, blog: blog.label };
}

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function RootLayout({ children, params }: RootLayoutProps) {
  const locale: Locale = await resolveLocale(params);
  return (
    <Flex
      suppressHydrationWarning
      as="html"
      lang={htmlLang[locale]}
      background="page"
      data-neutral={style.neutral}
      data-brand={style.brand}
      data-accent={style.accent}
      data-solid={style.solid}
      data-solid-style={style.solidStyle}
      data-border={style.border}
      data-surface={style.surface}
      data-transition={style.transition}
      className={classNames(
        font.primary.variable,
        font.secondary,
        font.tertiary,
        font.code.variable,
      )}
    >
      <head>
        {GA_MEASUREMENT_ID && (
          <>
            {/* Inline stub queues events in dataLayer until gtag.js loads (deferred to idle) */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  window.gtag = gtag;
                  gtag('js', new Date());
                  gtag('config', '${GA_MEASUREMENT_ID}');
                `,
              }}
            />
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="lazyOnload"
            />
          </>
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme') || 'system';
                  const root = document.documentElement;
                  if (theme === 'system') {
                    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
                  } else {
                    root.setAttribute('data-theme', theme);
                  }
                } catch (e) {
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              })();
            `,
          }}
        />
      </head>
      <ThemeProvider>
        <ToastProvider>
          <Column style={{ minHeight: "100vh" }} as="body" fillWidth margin="0" padding="0">
            <JsonLd id="schema-site" data={siteGraph(locale)} />
            <Background
              position="fixed"
              mask={{
                x: effects.mask.x,
                y: effects.mask.y,
                radius: effects.mask.radius,
                cursor: effects.mask.cursor
              }}
              gradient={{
                display: effects.gradient.display,
                opacity: effects.gradient.opacity as opacity,
                x: effects.gradient.x,
                y: effects.gradient.y,
                width: effects.gradient.width,
                height: effects.gradient.height,
                tilt: effects.gradient.tilt,
                colorStart: effects.gradient.colorStart,
                colorEnd: effects.gradient.colorEnd,
              }}
              dots={{
                display: effects.dots.display,
                opacity: effects.dots.opacity as opacity,
                size: effects.dots.size as SpacingToken,
                color: effects.dots.color,
              }}
              grid={{
                display: effects.grid.display,
                opacity: effects.grid.opacity as opacity,
                color: effects.grid.color,
                width: effects.grid.width,
                height: effects.grid.height,
              }}
              lines={{
                display: effects.lines.display,
                opacity: effects.lines.opacity as opacity,
                size: effects.lines.size as SpacingToken,
                thickness: effects.lines.thickness,
                angle: effects.lines.angle,
                color: effects.lines.color,
              }}
            />
            <Flex fillWidth minHeight="16" hide="s"></Flex>
            <I18nProvider value={{ locale, projectSlugs: projectSlugMap(locale), navLabels: navLabels(locale) }}>
            <Header />
            <Flex
              className={styles.main}
              zIndex={0}
              fillWidth
              paddingY="l"
              horizontal="center"
              flex={1}
            >
              <Flex horizontal="center" fillWidth minHeight="0">
                <RouteGuard>{children}</RouteGuard>
              </Flex>
            </Flex>
            <Footer />
            <WhatsAppFAB />
            </I18nProvider>
            <Script
              src="https://graph.salvacastro.com.ar/script.js"
              data-website-id="efadadc1-9339-4d94-adf9-8196a5a5a8c3"
              strategy="afterInteractive"
            />
          </Column>
        </ToastProvider>
      </ThemeProvider>
    </Flex>
  );
}
