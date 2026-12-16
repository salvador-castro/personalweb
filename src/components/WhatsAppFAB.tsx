"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { gaEvent } from "@/app/utils/gtag";
import { IconButton } from "@/once-ui/components";
import { person, waLink } from "@/app/resources/content";
import { useI18n } from "@/i18n/client";

// Pages with their own WhatsApp buttons (internal paths)
const HIDDEN_ON = ["/servicios"];

export const WhatsAppFAB = () => {
  const pathname = usePathname() ?? "";
  const { ui, localize } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (HIDDEN_ON.some((route) => pathname.startsWith(localize(route)))) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 10,
        opacity: visible ? 1 : 0,
        transform: visible ? "scale(1)" : "scale(0.8)",
        transition: "opacity 0.2s ease, transform 0.2s ease",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <IconButton
        href={waLink(ui.whatsapp.message(person.firstName))}
        icon="whatsapp"
        size="l"
        variant="primary"
        tooltip={ui.whatsapp.tooltip}
        tooltipPosition="left"
        onClick={() => gaEvent("whatsapp_click", { source: "fab" })}
      />
    </div>
  );
};
