import {
  Column,
  Row,
  Flex,
  Grid,
  Card,
  Heading,
  Text,
  Button,
  Icon,
  Line,
  RevealFx,
  Tag,
} from "@/once-ui/components";
import { TrackClick } from "@/components";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { ogImageUrl } from "@/app/utils/url";
import { faqPage } from "@/app/utils/structuredData";
import { Faq } from "@/components/Faq";
import { JsonLd, Meta, Schema } from "@/once-ui/modules";
import { PageAlternates } from "@/i18n/client";
import { localizeHref, pageAlternates } from "@/i18n/content";
import { resolveLocale, type LocaleParams } from "@/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { servicios } = getResources(locale);
  const alternates = pageAlternates(servicios.path);
  return Meta.generate({
    title: servicios.title,
    description: servicios.description,
    baseURL: baseURL,
    image: ogImageUrl(servicios.title),
    path: alternates[locale],
    locale,
    languages: alternates,
  });
}

export default async function Servicios({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { person, sobremi, servicios, generalFaq, getServicePage, servicePath, formatPrice, minPrice, ui } =
    getResources(locale);
  const href = (path: string) => localizeHref(path, locale);
  const alternates = pageAlternates(servicios.path);
  const pageUrl = `${baseURL}${alternates[locale]}`;

  return (
    <Column fillWidth maxWidth="m" gap="xl" horizontal="center">
      <PageAlternates alternates={alternates} />
      <Schema
        as="webPage"
        locale={locale}
        baseURL={baseURL}
        path={alternates[locale]}
        title={servicios.title}
        description={servicios.description}
        image={ogImageUrl(servicios.title)}
        author={{
          name: person.name,
          url: `${baseURL}${href(sobremi.path)}`,
          image: `${baseURL}${person.avatar}`,
        }}
        breadcrumb={[
          { name: ui.nav.home, url: `${baseURL}${href("/")}` },
          { name: servicios.label, url: pageUrl },
        ]}
      />
      <JsonLd id="schema-faq-servicios" data={faqPage(generalFaq, pageUrl, locale)} />

      {/* ── HERO ── */}
      <Column fillWidth paddingY="40" gap="m" horizontal="center" align="center">
        <RevealFx translateY="4" fillWidth horizontal="center">
          <Heading wrap="balance" variant="display-strong-m" align="center">
            {servicios.hero.title}
          </Heading>
        </RevealFx>
        <RevealFx translateY="8" delay={0.2} fillWidth horizontal="center">
          <Text
            wrap="balance"
            align="center"
            onBackground="neutral-weak"
            variant="heading-default-xl"
            style={{ maxWidth: "40rem" }}
          >
            {servicios.hero.subline}
          </Text>
        </RevealFx>
        <RevealFx delay={0.3} horizontal="center">
          <Row gap="12" paddingTop="16" wrap horizontal="center">
            <TrackClick event="whatsapp_click" properties={{ source: "servicios_hero" }}>
              <Button
                href={servicios.cta.whatsappHref}
                variant="primary"
                size="m"
                prefixIcon="whatsapp"
              >
                {servicios.cta.whatsappLabel}
              </Button>
            </TrackClick>
            <TrackClick event="calendar_click" properties={{ source: "servicios_hero" }}>
              <Button
                href={sobremi.calendar.link}
                variant="secondary"
                size="m"
                prefixIcon="calendar"
              >
                {servicios.cta.calendarLabel}
              </Button>
            </TrackClick>
          </Row>
        </RevealFx>
      </Column>

      <Line />

      {/* ── OFERTA DE SERVICIOS ── */}
      <Column fillWidth gap="m">
        <Heading as="h2" variant="display-strong-xs" wrap="balance">
          {ui.services.whatICanDo}
        </Heading>
        <Grid fillWidth columns="2" mobileColumns="1" gap="16">
          {servicios.offerings.map((offering) => {
            const servicePage = getServicePage(offering.slug);
            return (
            <Card key={offering.slug} direction="column" padding="24" gap="12" radius="l">
              <Flex gap="12" vertical="center">
                <Flex
                  radius="full"
                  background="brand-alpha-weak"
                  padding="12"
                  horizontal="center"
                  vertical="center"
                >
                  <Icon name={offering.icon} onBackground="brand-weak" />
                </Flex>
                <Column gap="2">
                  <Text variant="heading-strong-l">{offering.title}</Text>
                  <Text variant="label-default-s" onBackground="neutral-weak">
                    {offering.tagline}
                  </Text>
                </Column>
              </Flex>

              <Text variant="body-default-m" onBackground="neutral-weak">
                {offering.description}
              </Text>

              <Column as="ul" gap="8" paddingTop="4">
                {offering.features.map((feature) => (
                  <Row as="li" key={feature} gap="8" vertical="center">
                    <Icon name="checkCircle" size="xs" onBackground="brand-weak" />
                    <Text variant="body-default-s">{feature}</Text>
                  </Row>
                ))}
              </Column>

              {servicePage && (
                <Text variant="label-default-m" onBackground="brand-weak">
                  {ui.common.fromUpper} {formatPrice(minPrice(servicePage.slug))}
                </Text>
              )}

              <Row paddingTop="8" gap="8" wrap>
                {servicePage && (
                  <Button href={href(servicePath(servicePage.slug))} variant="secondary" size="s" arrowIcon>
                    {ui.common.seeServiceAndPrices}
                  </Button>
                )}
                {offering.caseStudy && (
                  <Button
                    href={href(offering.caseStudy.href)}
                    variant="tertiary"
                    size="s"
                    arrowIcon
                  >
                    {offering.caseStudy.label}
                  </Button>
                )}
              </Row>
            </Card>
            );
          })}
        </Grid>
      </Column>

      <Line />

      {/* ── PROCESO ── */}
      <Column fillWidth gap="m">
        <Heading as="h2" variant="display-strong-xs" wrap="balance">
          {ui.services.howWeWork}
        </Heading>
        <Grid fillWidth columns="4" mobileColumns="1" tabletColumns="2" gap="16">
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

      <Line />

      <Faq id="preguntas-frecuentes" items={generalFaq} title={ui.faq.title} />

      <Line />

      {/* ── CTA FINAL ── */}
      <Column
        fillWidth
        paddingY="40"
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
        <Text
          align="center"
          onBackground="neutral-weak"
          variant="body-default-l"
          style={{ maxWidth: "32rem" }}
        >
          {servicios.cta.subline}
        </Text>
        <Row gap="12" paddingTop="16" wrap horizontal="center">
          <TrackClick event="whatsapp_click" properties={{ source: "servicios_cta_final" }}>
            <Button
              href={servicios.cta.whatsappHref}
              variant="primary"
              size="m"
              prefixIcon="whatsapp"
            >
              {servicios.cta.whatsappLabel}
            </Button>
          </TrackClick>
          <TrackClick event="calendar_click" properties={{ source: "servicios_cta_final" }}>
            <Button href={sobremi.calendar.link} variant="secondary" size="m" prefixIcon="calendar">
              {servicios.cta.calendarLabel}
            </Button>
          </TrackClick>
        </Row>
      </Column>
    </Column>
  );
}
