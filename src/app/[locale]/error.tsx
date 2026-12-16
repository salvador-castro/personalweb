"use client";

import { useEffect } from "react";
import { Button, Column, Heading, Text } from "@/once-ui/components";
import { useI18n } from "@/i18n/client";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  const { ui } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Column as="section" fill center paddingBottom="160" gap="l">
      <Text marginBottom="s" variant="display-strong-xl">
        500
      </Text>
      <Heading marginBottom="l" variant="display-default-xs">
        {ui.error.title}
      </Heading>
      <Text onBackground="neutral-weak">
        {ui.error.text}
      </Text>
      <Button onClick={reset} variant="primary" size="m" prefixIcon="refresh">
        {ui.error.retry}
      </Button>
    </Column>
  );
}
