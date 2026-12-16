import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  Button,
  Card,
  Column,
  Grid,
  Heading,
  Icon,
  Line,
  Row,
  Tag,
  Text,
} from "@/once-ui/components";
import { TrackClick } from "@/components";
import { Faq } from "@/components/Faq";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { areaServed, faqPage, priceOffer, schemaIds } from "@/app/utils/structuredData";
import { absoluteUrl, ogImageUrl } from "@/app/utils/url";
import { JsonLd, Meta, Schema } from "@/once-ui/modules";
import { locales, type Locale } from "@/i18n/config";
import { internalServiceSlug, localizedServiceSlug } from "@/i18n/paths";
import { PageAlternates } from "@/i18n/client";
import { entryPath, getEntries, localizeHref, pageAlternates } from "@/i18n/content";

type Params = Promise<{ locale: string; slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getResources(locale).servicePages.map((page) => ({ locale, slug: localizedServiceSlug(page.slug, locale) })),
  );
}

async function resolvePage(params: Params) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const resources = getResources(locale);
  const page = resources?.getServicePage(internalServiceSlug(slug, locale) ?? "");
  if (!page) notFound();
  return { locale, page, resources };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, page, resources } = await resolvePage(params);
  const alternates = pageAlternates(resources.servicePath(page.slug));

  return Meta.generate({
    title: page.title,
    description: page.description,
    baseURL: baseURL,
    image: ogImageUrl(page.headline),
    path: alternates[locale],
    locale,
    languages: alternates,
  });
}

export default async function ServicioPage({ params }: { params: Params }) {
  const { locale, page, resources } = await resolvePage(params);
  const {
    person, sobremi, servicios, waLink, servicePages, servicePath,
    pricing, pricesForService, formatPrice, minPrice, pricesUpdatedText, ui,
  } = resources;
  const href = (path: string) => localizeHref(path, locale);
  const alternates = pageAlternates(servicePath(page.slug));

  const url = absoluteUrl(alternates[locale]);
  const prices = pricesForService(page.slug);
  const projects = getEntries("trabajos", locale);
  const cases = page.cases
    .map((caseSlug) => projects.find((project) => project.sourceSlug === caseSlug))
    .filter((project) => project !== undefined);
  const otherServices = servicePages.filter((other) => other.slug !== page.slug);
  const whatsappHref = waLink(page.whatsappMessage);

  return (
    <Column fillWidth maxWidth="m" gap="xl" horizontal="center">
      <PageAlternates alternates={alternates} />
      <Schema
        as="webPage"
        locale={locale}
        baseURL={baseURL}
        path={alternates[locale]}
        title={page.title}
        description={page.description}
        image={ogImageUrl(page.headline)}
        author={{
          name: person.name,
          url: `${baseURL}${href(sobremi.path)}`,
          image: `${baseURL}${person.avatar}`,
        }}
        breadcrumb={[
          { name: ui.nav.home, url: `${baseURL}${href("/")}` },
          { name: servicios.label, url: `${baseURL}${href(servicios.path)}` },
          { name: page.name, url },
        ]}
        extra={{ mainEntity: { "@id": `${url}#service` } }}
      />
      <JsonLd
        id={`schema-service-${page.slug}`}
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${url}#service`,
          name: page.headline,
          serviceType: page.serviceType,
          description: page.answer,
          url,
          provider: { "@id": schemaIds.business },
          areaServed,
          offers: prices.map((item) => priceOffer(item, url, locale)),
        }}
      />
      <JsonLd id={`schema-faq-${page.slug}`} data={faqPage(page.faq, url, locale)} />

      {/* ── HERO ── */}
      <Column fillWidth paddingY="32" gap="m">
        <Row>
          <Button
            data-border="rounded"
            href={href(servicios.path)}
            variant="tertiary"
            weight="default"
            size="s"
            prefixIcon="chevronLeft"
          >
            {servicios.label}
          </Button>
        </Row>
        <Heading wrap="balance" variant="display-strong-m">
          {page.headline}
        </Heading>
        <Text wrap="balance" onBackground="neutral-weak" variant="heading-default-l">
          {page.answer}
        </Text>
        <Row gap="12" paddingTop="8" wrap>
          <TrackClick event="whatsapp_click" properties={{ source: `servicio_${page.slug}_hero` }}>
            <Button href={whatsappHref} variant="primary" size="m" prefixIcon="whatsapp">
              {ui.common.requestQuote}
            </Button>
          </TrackClick>
          <TrackClick event="calendar_click" properties={{ source: `servicio_${page.slug}_hero` }}>
            <Button href={sobremi.calendar.link} variant="secondary" size="m" prefixIcon="calendar">
              {servicios.cta.calendarLabel}
            </Button>
          </TrackClick>
        </Row>
      </Column>

      {/* ── PRECIOS ── */}
      <Column fillWidth gap="m">
        <Heading as="h2" variant="display-strong-xs" wrap="balance">
          {ui.services.indicativePrices}
        </Heading>
        <Grid fillWidth columns={prices.length > 1 ? "2" : "1"} mobileColumns="1" gap="16">
          {prices.map((item) => (
            <Card key={item.id} direction="column" padding="24" gap="8" radius="l">
              <Text variant="heading-strong-m">{item.label}</Text>
              <Row gap="8" vertical="end">
                <Text variant="label-default-s" onBackground="neutral-weak">
                  {ui.common.fromLower}
                </Text>
                <Text variant="display-strong-xs">{formatPrice(item.from)}</Text>
                {/* Some languages already write the currency in the price ("ARS 150,000") */}
                {!formatPrice(item.from).includes(pricing.currency) && (
                  <Text variant="label-default-s" onBackground="neutral-weak">
                    {pricing.currency}
                  </Text>
                )}
              </Row>
            </Card>
          ))}
        </Grid>
        <Text variant="body-default-s" onBackground="neutral-weak">
          {pricesUpdatedText}. {ui.services.finalPriceNote}{" "}
          {pricing.foreignNote}
        </Text>
      </Column>

      <Line />

      {/* ── PARA QUIÉN / QUÉ INCLUYE ── */}
      <Grid fillWidth columns="2" mobileColumns="1" gap="40">
        <Column gap="m">
          <Heading as="h2" variant="display-strong-xs" wrap="balance">
            {ui.services.forWhom}
          </Heading>
          <Column as="ul" gap="12">
            {page.audience.map((item) => (
              <Row as="li" key={item} gap="8">
                <Icon name="person" size="xs" onBackground="brand-weak" />
                <Text variant="body-default-m">{item}</Text>
              </Row>
            ))}
          </Column>
        </Column>
        <Column gap="m">
          <Heading as="h2" variant="display-strong-xs" wrap="balance">
            {ui.services.includes}
          </Heading>
          <Column as="ul" gap="12">
            {page.includes.map((item) => (
              <Row as="li" key={item} gap="8">
                <Icon name="checkCircle" size="xs" onBackground="brand-weak" />
                <Text variant="body-default-m">{item}</Text>
              </Row>
            ))}
          </Column>
        </Column>
      </Grid>

      {page.sections?.map((section) => (
        <React.Fragment key={section.title}>
          <Line />
          <Column fillWidth gap="m">
            <Heading as="h2" variant="display-strong-xs" wrap="balance">
              {section.title}
            </Heading>
            {section.intro && (
              <Text variant="body-default-l" onBackground="neutral-weak">
                {section.intro}
              </Text>
            )}
            <Grid fillWidth columns="2" mobileColumns="1" gap="24" paddingTop="8">
              {section.items.map((item) => (
                <Column key={item.title} gap="8">
                  <Heading as="h3" variant="heading-strong-m">
                    {item.title}
                  </Heading>
                  <Text variant="body-default-m" onBackground="neutral-weak">
                    {item.text}
                  </Text>
                </Column>
              ))}
            </Grid>
          </Column>
        </React.Fragment>
      ))}

      <Line />

      {/* ── PROCESO Y PLAZOS ── */}
      <Column fillWidth gap="m">
        <Heading as="h2" variant="display-strong-xs" wrap="balance">
          {ui.services.processAndTimeline}
        </Heading>
        <Text variant="body-default-l" onBackground="neutral-weak">
          {page.timeline}
        </Text>
        <Grid fillWidth columns="4" mobileColumns="1" tabletColumns="2" gap="16" paddingTop="8">
          {servicios.process.map((step, index) => (
            <Column key={step.title} gap="8">
              <Tag size="l" variant="brand">
                {String(index + 1).padStart(2, "0")}
              </Tag>
              <Text variant="heading-strong-m">{step.title}</Text>
              <Text variant="body-default-s" onBackground="neutral-weak">
                {step.description}
              </Text>
            </Column>
          ))}
        </Grid>
      </Column>

      {/* ── CASOS ── */}
      {cases.length > 0 && (
        <>
          <Line />
          <Column fillWidth gap="m">
            <Heading as="h2" variant="display-strong-xs" wrap="balance">
              {ui.services.realCases}
            </Heading>
            <Grid fillWidth columns="2" mobileColumns="1" gap="16">
              {cases.map((project) => (
                <Card
                  key={project.slug}
                  href={entryPath("trabajos", project, locale)}
                  fillWidth
                  direction="column"
                  padding="20"
                  gap="8"
                  radius="l"
                >
                  <Text variant="heading-strong-m">{project.metadata.title}</Text>
                  <Text variant="body-default-s" onBackground="neutral-weak">
                    {project.metadata.summary}
                  </Text>
                  <Text variant="label-default-s" onBackground="brand-weak">
                    {ui.services.seeCase}
                  </Text>
                </Card>
              ))}
            </Grid>
          </Column>
        </>
      )}

      <Line />

      <Faq items={page.faq} title={ui.faq.title} />

      <Line />

      {/* ── OTROS SERVICIOS ── */}
      <Column fillWidth gap="m">
        <Heading as="h2" variant="display-strong-xs" wrap="balance">
          {ui.services.otherServices}
        </Heading>
        <Grid fillWidth columns="3" mobileColumns="1" gap="16">
          {otherServices.map((other) => (
            <Card
              key={other.slug}
              href={href(servicePath(other.slug))}
              fillWidth
              direction="column"
              padding="20"
              gap="8"
              radius="l"
            >
              <Icon name={other.icon} onBackground="brand-weak" />
              <Text variant="heading-strong-s">{other.name}</Text>
              <Text variant="label-default-s" onBackground="neutral-weak">
                {ui.common.fromLower} {formatPrice(minPrice(other.slug))}
              </Text>
            </Card>
          ))}
        </Grid>
      </Column>

      {/* ── CTA FINAL ── */}
      <Column
        fillWidth
        gap="m"
        horizontal="center"
        align="center"
        background="brand-alpha-weak"
        radius="xl"
        padding="40"
      >
        <Heading as="h2" variant="display-strong-s" align="center" wrap="balance">
          {servicios.cta.title}
        </Heading>
        <Text align="center" onBackground="neutral-weak" variant="body-default-l" style={{ maxWidth: "32rem" }}>
          {servicios.cta.subline}
        </Text>
        <Row gap="12" paddingTop="16" wrap horizontal="center">
          <TrackClick event="whatsapp_click" properties={{ source: `servicio_${page.slug}_cta_final` }}>
            <Button href={whatsappHref} variant="primary" size="m" prefixIcon="whatsapp">
              {servicios.cta.whatsappLabel}
            </Button>
          </TrackClick>
          <TrackClick event="calendar_click" properties={{ source: `servicio_${page.slug}_cta_final` }}>
            <Button href={sobremi.calendar.link} variant="secondary" size="m" prefixIcon="calendar">
              {servicios.cta.calendarLabel}
            </Button>
          </TrackClick>
        </Row>
      </Column>
    </Column>
  );
}
