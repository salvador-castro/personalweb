"use client";

import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";

import { Fade, Flex, Line, ToggleButton } from "@/once-ui/components";
import styles from "@/components/Header.module.scss";

import { routes, display } from "@/app/resources";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useI18n } from "@/i18n/client";
import { localePrefix } from "@/i18n/config";
import { sectionSegments } from "@/i18n/config";
import { person } from "@/app/resources/content";

type TimeDisplayProps = {
  timeZone: string;
  locale?: string;
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = "en-GB" }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      const timeString = new Intl.DateTimeFormat(locale, options).format(now);
      setCurrentTime(timeString);
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);

    return () => clearInterval(intervalId);
  }, [timeZone, locale]);

  // Reserve the width up front so the nav doesn't shift when the time appears (CLS)
  return (
    <span
      style={{
        display: "inline-block",
        minWidth: "8ch",
        textAlign: "right",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {currentTime}
    </span>
  );
};

export default TimeDisplay;

export const Header = () => {
  const pathname = usePathname() ?? "";
  const { locale, ui, navLabels } = useI18n();
  const home = localePrefix(locale) || "/";

  // Labels come from the content of each language; paths are the public ones of this locale
  const sections = [
    { key: "/servicios", segment: "servicios", icon: "clipboard", label: navLabels.servicios },
    { key: "/sobre-mi", segment: "sobre-mi", icon: "person", label: navLabels["sobre-mi"] },
    { key: "/trabajos", segment: "trabajos", icon: "grid", label: navLabels.trabajos },
    { key: "/blog", segment: "blog", icon: "book", label: navLabels.blog },
  ] as const;

  return (
    <>
      {/* Blurred gradient behind the header so content scrolling underneath stays readable */}
      <Fade fillWidth position="fixed" height="80" zIndex={9} />

      <Flex
        fitHeight
        position="unset"
        className={styles.position}
        as="header"
        zIndex={9}
        fillWidth
        padding="8"
        horizontal="center"
        data-border="rounded"
      >
        {/* Columna izquierda: ubicación */}
        <Flex
          paddingLeft="12"
          vertical="center"
          textVariant="body-default-s"
          style={{ minWidth: 0 }}
        >
          {display.location && <Flex hide="s">{person.city}</Flex>}
        </Flex>

        {/* Columna central: navegación */}
        <Flex fillWidth horizontal="center" style={{ pointerEvents: "auto" }}>
          <Flex
            background="surface"
            border="neutral-alpha-medium"
            radius="m-4"
            shadow="l"
            padding="4"
            horizontal="center"
          >
            <Flex gap="4" vertical="center" textVariant="body-default-s">
              {routes["/"] && (
                <ToggleButton prefixIcon="home" href={home} aria-label={ui.nav.home} selected={pathname === home} />
              )}

              <Line background="neutral-alpha-medium" vert maxHeight="24" />

              {sections.map((section) => {
                if (!routes[section.key]) return null;
                const href = `${localePrefix(locale)}/${sectionSegments[section.segment][locale]}`;
                const selected = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Fragment key={section.key}>
                    <ToggleButton
                      className="s-flex-hide"
                      prefixIcon={section.icon}
                      href={href}
                      label={section.label}
                      selected={selected}
                    />
                    <ToggleButton
                      className="s-flex-show"
                      prefixIcon={section.icon}
                      href={href}
                      aria-label={section.label}
                      selected={selected}
                    />
                  </Fragment>
                );
              })}

              {display.themeSwitcher && (
                <>
                  <Line background="neutral-alpha-medium" vert maxHeight="24" />
                  <ThemeToggle />
                </>
              )}

              <Line background="neutral-alpha-medium" vert maxHeight="24" />
              <LanguageSwitcher />
            </Flex>
          </Flex>
        </Flex>

        {/* Columna derecha: hora (sin fillWidth para no tapar el centro) */}
        <Flex
          horizontal="end"
          vertical="center"
          style={{ minWidth: "auto", pointerEvents: "auto" }}
        >
          <Flex
            paddingRight="12"
            horizontal="end"
            vertical="center"
            textVariant="body-default-s"
            gap="20"
          >
            <Flex hide="s">
              {display.time && <TimeDisplay timeZone={person.location} />}
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </>
  );
};
