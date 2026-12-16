import React from "react";

import {
  Heading,
  Flex,
  Text,
  Button,
  Avatar,
  RevealFx,
  Column,
  Badge,
  Row,
  IconButton,
  Line,
  SmartLink,
  Grid,
  Card,
  Icon,
} from "@/once-ui/components";
import { Projects } from "@/components/trabajos/Projects";

import { baseURL, routes } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { Mailchimp } from "@/components";
import { Posts } from "@/components/blog/Posts";
import { Meta, Schema } from "@/once-ui/modules";
import { ogImageUrl } from "@/app/utils/url";
import { Faq } from "@/components/Faq";
import { PageAlternates } from "@/i18n/client";
import { getEntries, localizeHref, pageAlternates } from "@/i18n/content";
import { resolveLocale, type LocaleParams } from "@/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { home } = getResources(locale);
  const alternates = pageAlternates("/");
  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: alternates[locale],
    locale,
    languages: alternates,
  });
}

export default async function Home({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const {
    home, sobremi, person, newsletter, social, trabajos, servicios,
    generalFaq, getServicePage, servicePath, formatPrice, minPrice, ui,
  } = getResources(locale);
  const href = (path: string) => localizeHref(path, locale);
  const alternates = pageAlternates("/");
  const allProjects = getEntries("trabajos", locale);

  return (
    <Column fillWidth maxWidth="m" gap="xl" horizontal="center">
      <PageAlternates alternates={alternates} />
      <Schema
        as="webPage"
        locale={locale}
        baseURL={baseURL}
        path={alternates[locale]}
        title={home.title}
        description={home.description}
        image={ogImageUrl(home.title)}
        author={{
          name: person.name,
          url: `${baseURL}${href(sobremi.path)}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />

      {/* ── HERO ── */}
      <Column fillWidth paddingY="40" gap="l">
        <Row fillWidth gap="xl" vertical="center" mobileDirection="column">
          {/* Left: text */}
          <Column flex={3} gap="m">
            {home.featured && (
              <RevealFx fillWidth horizontal="start" paddingBottom="8">
                <Badge
                  background="brand-alpha-weak"
                  paddingX="12"
                  paddingY="4"
                  onBackground="neutral-strong"
                  textVariant="label-default-s"
                  arrow={false}
                  href={href(home.featured.href)}
                >
                  <Row paddingY="2">{home.featured.title}</Row>
                </Badge>
              </RevealFx>
            )}

            {/* Headline and subline are LCP candidates: render visible from first paint */}
            <RevealFx revealedByDefault fillWidth horizontal="start">
              <Heading wrap="balance" variant="display-strong-m">
                {home.headline}
              </Heading>
            </RevealFx>

            <RevealFx revealedByDefault fillWidth horizontal="start">
              <Text wrap="balance" onBackground="neutral-weak" variant="heading-default-xl">
                {home.subline}
              </Text>
            </RevealFx>

            {/* Social links */}
            <RevealFx speed="fast" delay={0.1} horizontal="start">
              <Row gap="8" paddingTop="4">
                {social.map((item) => (
                  item.link && (
                    <IconButton
                      key={item.name}
                      href={item.link}
                      icon={item.icon}
                      variant="ghost"
                      size="m"
                      tooltip={item.name}
                    />
                  )
                ))}
              </Row>
            </RevealFx>

            <RevealFx speed="fast" delay={0.15} horizontal="start">
              <Row gap="12" paddingTop="8" wrap>
                <Button
                  href={servicios.cta.whatsappHref}
                  variant="primary"
                  size="m"
                  prefixIcon="whatsapp"
                >
                  {ui.common.requestQuote}
                </Button>
                <Button
                  href={href(servicios.path)}
                  variant="secondary"
                  size="m"
                  arrowIcon
                >
                  {ui.home.seeServices}
                </Button>
              </Row>
            </RevealFx>

            <RevealFx speed="fast" delay={0.2} horizontal="start">
              <Row gap="16" paddingTop="4" wrap>
                <SmartLink href={href(trabajos.path)}>
                  <Text variant="label-default-s" onBackground="neutral-weak">
                    {ui.home.seeCases}
                  </Text>
                </SmartLink>
                <SmartLink href={href(sobremi.path)}>
                  <Flex gap="8" vertical="center">
                    {sobremi.avatar.display && (
                      <Avatar
                        style={{ marginRight: "-0.25rem" }}
                        src={person.avatar}
                        size="xs"
                      />
                    )}
                    <Text variant="label-default-s" onBackground="neutral-weak">
                      {ui.home.aboutMe}
                    </Text>
                  </Flex>
                </SmartLink>
              </Row>
            </RevealFx>
          </Column>

          {/* Right: avatar */}
          <RevealFx flex={1} horizontal="center" speed="fast" delay={0.1}>
            <Avatar src={person.avatar} size="xl" />
          </RevealFx>
        </Row>
      </Column>

      <Line />

      {/* ── SERVICIOS ── */}
      <Column fillWidth gap="m">
        <RevealFx translateY="4" fillWidth horizontal="start">
          <Row fillWidth vertical="center" horizontal="space-between">
            <Heading as="h2" variant="display-strong-xs" wrap="balance">
              {ui.home.servicesHeading}
            </Heading>
            <SmartLink href={href(servicios.path)} aria-label={ui.home.seeAllServicesAria}>
              <Text variant="label-default-s" onBackground="neutral-weak">
                {ui.common.seeAll}
              </Text>
            </SmartLink>
          </Row>
        </RevealFx>
        <RevealFx translateY="16" delay={0.2} fillWidth>
          <Grid fillWidth columns="4" mobileColumns="1" tabletColumns="2" gap="16">
            {servicios.offerings.flatMap((offering) => {
              const servicePage = getServicePage(offering.slug);
              return servicePage ? [{ offering, servicePage }] : [];
            }).map(({ offering, servicePage }) => (
              <Card
                key={offering.slug}
                href={href(servicePath(servicePage.slug))}
                direction="column"
                padding="20"
                gap="8"
                radius="l"
              >
                <Icon name={offering.icon} onBackground="brand-weak" />
                <Text variant="heading-strong-s">{offering.title}</Text>
                <Text variant="body-default-s" onBackground="neutral-weak">
                  {offering.tagline}
                </Text>
                <Text variant="label-default-s" onBackground="brand-weak">
                  {ui.common.fromUpper} {formatPrice(minPrice(servicePage.slug))}
                </Text>
              </Card>
            ))}
          </Grid>
        </RevealFx>
      </Column>

      <Line />

      {/* ── PREGUNTAS FRECUENTES (resumen; el listado completo y su markup están en /servicios) ── */}
      <Column fillWidth gap="m">
        <Faq items={generalFaq.slice(0, 4)} title={ui.faq.title} />
        <SmartLink href={href(`${servicios.path}#preguntas-frecuentes`)}>
          <Text variant="label-default-s" onBackground="neutral-weak">
            {ui.home.seeAllQuestions}
          </Text>
        </SmartLink>
      </Column>

      <Line />

      {/* ── PROYECTO DESTACADO ── */}
      <Column fillWidth gap="m">
        <RevealFx translateY="4" fillWidth horizontal="start">
          <Heading as="h2" variant="display-strong-xs" wrap="balance">
            {ui.home.featuredProject}
          </Heading>
        </RevealFx>
        <RevealFx translateY="16" delay={0.2} fillWidth>
          <Projects range={[1, 1]} projects={allProjects} priority={false} locale={locale} />
        </RevealFx>
      </Column>

      {/* ── BLOG ── */}
      {routes["/blog"] && (
        <>
          <Line />
          <Column fillWidth gap="m">
            <RevealFx translateY="4" fillWidth horizontal="start">
              <Row fillWidth vertical="center" horizontal="space-between">
                <Heading as="h2" variant="display-strong-xs" wrap="balance">
                  {ui.home.latestPosts}
                </Heading>
                <SmartLink href={href("/blog")}>
                  <Text variant="label-default-s" onBackground="neutral-weak">
                    {ui.common.seeAllPosts}
                  </Text>
                </SmartLink>
              </Row>
            </RevealFx>
            <RevealFx translateY="8" delay={0.2} fillWidth>
              <Posts range={[1, 4]} columns="2" locale={locale} />
            </RevealFx>
          </Column>
        </>
      )}

      {/* ── MÁS PROYECTOS ── */}
      {allProjects.length > 1 && (
        <>
          <Line />
          <Column fillWidth gap="m">
            <RevealFx translateY="4" fillWidth horizontal="start">
              <Row fillWidth vertical="center" horizontal="space-between">
                <Heading as="h2" variant="display-strong-xs" wrap="balance">
                  {ui.home.moreProjects}
                </Heading>
                <SmartLink href={href(trabajos.path)} aria-label={ui.home.seeAllProjectsAria}>
                  <Text variant="label-default-s" onBackground="neutral-weak">
                    {ui.common.seeAll}
                  </Text>
                </SmartLink>
              </Row>
            </RevealFx>
            <RevealFx translateY="8" delay={0.2} fillWidth>
              <Projects range={[2, 2]} projects={allProjects} priority={false} locale={locale} />
            </RevealFx>
          </Column>
        </>
      )}

      {/* ── NEWSLETTER ── */}
      {newsletter.display && <Mailchimp newsletter={newsletter} />}
    </Column>
  );
}
