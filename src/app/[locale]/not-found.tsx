"use client";

import { Button, Column, Heading, Text } from "@/once-ui/components";
import { PageAlternates, useI18n } from "@/i18n/client";

export default function NotFound() {
  const { ui, localize } = useI18n();
  return (
    <Column as="section" fill center paddingBottom="160" gap="l">
      <PageAlternates alternates={{}} />
      <Text marginBottom="s" variant="display-strong-xl">
        404
      </Text>
      <Heading marginBottom="l" variant="display-default-xs">
        {ui.notFound.title}
      </Heading>
      <Text onBackground="neutral-weak">{ui.notFound.text}</Text>
      <Button href={localize("/")} variant="primary" size="m" prefixIcon="home">
        {ui.notFound.back}
      </Button>
    </Column>
  );
}
