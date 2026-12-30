import {
  Avatar,
  Button,
  Column,
  Flex,
  Heading,
  Icon,
  IconButton,
  Tag,
  Text,
} from "@/once-ui/components";
import { TrackClick } from "@/components";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { ogImageUrl } from "@/app/utils/url";
import TableOfContents from "@/components/sobremi/TableOfContents";
import styles from "@/components/sobremi/sobremi.module.scss";
import React from "react";
import { Meta, Schema } from "@/once-ui/modules";
import Image from "next/image";
import { PageAlternates } from "@/i18n/client";
import { localizeHref, pageAlternates } from "@/i18n/content";
import { resolveLocale, type LocaleParams } from "@/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { sobremi } = getResources(locale);
  const alternates = pageAlternates(sobremi.path);
  return Meta.generate({
    title: sobremi.title,
    description: sobremi.description,
    baseURL: baseURL,
    image: ogImageUrl(sobremi.title),
    path: alternates[locale],
    locale,
    languages: alternates,
  });
}

export default async function SobreMi({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { person, sobremi, social, ui } = getResources(locale);
  const alternates = pageAlternates(sobremi.path);
  const pageUrl = `${baseURL}${alternates[locale]}`;
  const structure = [
    {
      title: sobremi.intro.title,
      display: sobremi.intro.display,
      items: [],
    },
    {
      title: sobremi.trabajos.title,
      display: sobremi.trabajos.display,
      items: sobremi.trabajos.experiences.map((experience) => experience.company),
    },
    {
      title: sobremi.studies.title,
      display: sobremi.studies.display,
      items: sobremi.studies.institutions.map((institution) => institution.name),
    },
    {
      title: sobremi.technical.title,
      display: sobremi.technical.display,
      items: sobremi.technical.skills.map((skill) => skill.title),
    },
  ];

  return (
    <Column maxWidth="m">
      <PageAlternates alternates={alternates} />
      <Schema
        as="profilePage"
        locale={locale}
        baseURL={baseURL}
        title={sobremi.title}
        description={sobremi.description}
        path={alternates[locale]}
        image={ogImageUrl(sobremi.title)}
        author={{
          name: person.name,
          url: pageUrl,
          image: `${baseURL}${person.avatar}`,
        }}
        breadcrumb={[
          { name: ui.nav.home, url: `${baseURL}${localizeHref("/", locale)}` },
          { name: sobremi.label, url: pageUrl },
        ]}
      />
      {sobremi.tableOfContent.display && (
        <Column
          left="0"
          style={{ top: "50%", transform: "translateY(-50%)" }}
          position="fixed"
          paddingLeft="24"
          gap="32"
          hide="s"
        >
          <TableOfContents
            structure={structure}
            display={sobremi.tableOfContent.display}
            subItems={sobremi.tableOfContent.subItems}
          />
        </Column>
      )}
      <Flex fillWidth mobileDirection="column" horizontal="center">
        {sobremi.avatar.display && (
          <Column
            className={styles.avatar}
            position="sticky"
            minWidth="160"
            paddingX="l"
            paddingBottom="xl"
            gap="m"
            flex={3}
            horizontal="center"
          >
            <Avatar src={person.avatar} size="xl" />
            <Flex gap="8" vertical="center">
              <Icon onBackground="accent-weak" name="globe" />
              {person.city}
            </Flex>
            {person.languages.length > 0 && (
              <Flex wrap gap="8">
                {person.languages.map((language) => (
                  <Tag key={language} size="l">
                    {language}
                  </Tag>
                ))}
              </Flex>
            )}
          </Column>
        )}
        <Column className={styles.blockAlign} flex={9} maxWidth={40}>
          <Column
            id={sobremi.intro.title}
            fillWidth
            minHeight="160"
            vertical="center"
            marginBottom="32"
          >
            {sobremi.calendar.display && (
              <Flex
                fitWidth
                border="brand-alpha-medium"
                className={styles.blockAlign}
                style={{
                  backdropFilter: "blur(var(--static-space-1))",
                }}
                background="brand-alpha-weak"
                radius="full"
                padding="4"
                gap="8"
                marginBottom="m"
                vertical="center"
              >
                <Icon paddingLeft="12" name="calendar" onBackground="brand-weak" />
                <Flex paddingX="8">
                  <Text>{ui.about.scheduleCall}</Text>
                </Flex>
                <TrackClick event="calendar_click" properties={{ source: "sobre-mi" }}>
                  <IconButton
                    href={sobremi.calendar.link}
                    data-border="rounded"
                    variant="secondary"
                    icon="chevronRight"
                  />
                </TrackClick>
              </Flex>
            )}
            <Heading className={styles.textAlign} variant="display-strong-xl">
              {person.name}
            </Heading>
            <Text
              className={styles.textAlign}
              variant="display-default-xs"
              onBackground="neutral-weak"
            >
              {person.role}
            </Text>
            {social.length > 0 && (
              <Flex
                className={styles.blockAlign}
                paddingTop="20"
                paddingBottom="8"
                gap="8"
                wrap
                horizontal="center"
                fitWidth
                data-border="rounded"
              >
                {social.map(
                  (item) =>
                    item.link && (
                      <React.Fragment key={item.name}>
                        <Button
                          className="s-flex-hide"
                          href={item.link}
                          prefixIcon={item.icon}
                          label={item.name}
                          size="s"
                          variant="secondary"
                        />
                        <IconButton
                          className="s-flex-show"
                          size="l"
                          href={item.link}
                          icon={item.icon}
                          variant="secondary"
                        />
                      </React.Fragment>
                    ),
                )}
              </Flex>
            )}
          </Column>

          {sobremi.intro.display && (
            <Column textVariant="body-default-l" fillWidth gap="m" marginBottom="xl">
              {sobremi.intro.description}
            </Column>
          )}

          {sobremi.trabajos.display && (
            <>
              <Heading as="h2" id={sobremi.trabajos.title} variant="display-strong-s" marginBottom="m">
                {sobremi.trabajos.title}
              </Heading>
              <Column fillWidth gap="l" marginBottom="40">
                {sobremi.trabajos.experiences.map((experience: any, index: number) => (
                  <Column key={`${experience.company}-${index}`} fillWidth>
                    <Flex fillWidth horizontal="space-between" vertical="end" marginBottom="4">
                      <Text id={experience.company} variant="heading-strong-l">
                        {experience.company}
                      </Text>
                      <Text variant="heading-default-xs" onBackground="neutral-weak">
                        {experience.timeframe}
                      </Text>
                    </Flex>

                    {/* Caso 1: múltiples roles (Legislatura) */}
                    {Array.isArray(experience.roles) && (
                      <Column gap="12" marginBottom="m">
                        {experience.roles.map(
                          (
                            roleItem: {
                              role: string;
                              achievements: React.ReactNode[];
                            },
                            rIndex: number,
                          ) => (
                            <Column key={`${experience.company}-role-${rIndex}`} gap="4">
                              <Text
                                variant="body-default-s"
                                onBackground="brand-weak"
                                marginBottom="4"
                              >
                                {roleItem.role}
                              </Text>
                              <Column as="ul" gap="16">
                                {roleItem.achievements.map((achievement, aIndex) => (
                                  <Text
                                    as="li"
                                    variant="body-default-m"
                                    key={`${experience.company}-role-${rIndex}-ach-${aIndex}`}
                                  >
                                    {achievement}
                                  </Text>
                                ))}
                              </Column>
                            </Column>
                          ),
                        )}
                      </Column>
                    )}

                    {/* Caso 2: un solo role (Netuy) */}
                    {!Array.isArray(experience.roles) && experience.role && (
                      <>
                        <Text
                          variant="body-default-s"
                          onBackground="brand-weak"
                          marginBottom="m"
                        >
                          {experience.role}
                        </Text>
                        <Column as="ul" gap="16">
                          {experience.achievements?.map(
                            (achievement: React.JSX.Element, achIndex: number) => (
                              <Text
                                as="li"
                                variant="body-default-m"
                                key={`${experience.company}-ach-${achIndex}`}
                              >
                                {achievement}
                              </Text>
                            ),
                          )}
                        </Column>
                      </>
                    )}

                    {experience.images?.map(
                      (image: { src: string; alt?: string }, imgIndex: number) => (
                        <Flex
                          key={imgIndex}
                          horizontal="center"
                          align="center"
                          padding="4"
                          style={{
                            width: "48px",
                            height: "48px",
                            transition: "transform 0.2s ease-in-out",
                          }}
                          className="hover:scale-110"
                        >
                          <Image
                            src={image.src}
                            alt={image.alt || ui.about.experienceImageAlt}
                            width={32}
                            height={32}
                            style={{
                              objectFit: "contain",
                              borderRadius: "999px",
                            }}
                          />
                        </Flex>
                      ),
                    )}
                  </Column>
                ))}
              </Column>
            </>
          )}

          {sobremi.studies.display && (
            <>
              <Heading as="h2" id={sobremi.studies.title} variant="display-strong-s" marginBottom="m">
                {sobremi.studies.title}
              </Heading>
              <Column fillWidth gap="l" marginBottom="40">
                {sobremi.studies.institutions.map((institution, index) => (
                  <Column key={`${institution.name}-${index}`} fillWidth gap="4">
                    <Text id={institution.name} variant="heading-strong-l">
                      {institution.name}
                    </Text>
                    <Text variant="heading-default-xs" onBackground="neutral-weak">
                      {institution.description}
                    </Text>
                  </Column>
                ))}
              </Column>
            </>
          )}

          {sobremi.technical.display && (
            <>
              <Heading
                as="h2"
                id={sobremi.technical.title}
                variant="display-strong-s"
                marginBottom="40"
              >
                {sobremi.technical.title}
              </Heading>
              <Column fillWidth gap="l">
                {sobremi.technical.skills.map((skill, index) => (
                  <Column key={`${skill.title}-${index}`} fillWidth gap="4">
                    <Text variant="heading-strong-l">{skill.title}</Text>
                    <Text variant="body-default-m" onBackground="neutral-weak">
                      {skill.description}
                    </Text>
                    {skill.images && skill.images.length > 0 && (
                      <Flex fillWidth paddingTop="m" gap="12" wrap>
                        {skill.images.map((image, imgIndex) => (
                          <Flex
                            key={imgIndex}
                            horizontal="center"
                            align="center"
                            padding="4"
                            style={{
                              width: "48px",
                              height: "48px",
                              transition: "transform 0.2s ease-in-out",
                            }}
                            className="hover:scale-110"
                          >
                            <Image
                              src={image?.src}
                              alt={image?.alt || ui.about.technologyAlt}
                              width={32}
                              height={32}
                              style={{
                                objectFit: "contain",
                                borderRadius: "999px",
                              }}
                            />
                          </Flex>
                        ))}
                      </Flex>
                    )}
                  </Column>
                ))}
              </Column>
            </>
          )}
        </Column>
      </Flex>
    </Column>
  );
}
