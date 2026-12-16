// Generated from ../../pricing.ts by `npm run translate` (English). Edit the Spanish file instead.
// Single source of truth for prices. Used by the service pages, FAQ, JSON-LD and /llms.txt.
// To update prices: change the amounts below and bump `updatedAt` / `updatedLabel`.

export type ServiceSlug =
  | "paginas-web"
  | "tiendas-online"
  | "sistemas-de-turnos"
  | "sistemas-a-medida";

export interface PriceItem {
  id: string;
  service: ServiceSlug;
  label: string;
  from: number;
}

export const pricing = {
  updatedAt: "2026-10-01",
  updatedLabel: "October 2026",
  currency: "ARS",
  foreignCurrency: "USD",
  foreignNote:
    "For clients outside Argentina (Uruguay or other countries), quotes are in US dollars (USD).",
  items: [
    {
      id: "landing",
      service: "paginas-web",
      label: "Landing page",
      from: 150000,
    },
    {
      id: "institucional",
      service: "paginas-web",
      label: "Business website (up to 5 sections)",
      from: 375000,
    },
    {
      id: "tienda",
      service: "tiendas-online",
      label: "Online store",
      from: 450000,
    },
    {
      id: "turnos",
      service: "sistemas-de-turnos",
      label: "Booking system",
      from: 500000,
    },
    {
      id: "medida",
      service: "sistemas-a-medida",
      label: "Custom software",
      from: 500000,
    },
  ] satisfies PriceItem[],
};

/** "ARS 150,000" */
export function formatPrice(amount: number): string {
  return `ARS ${amount.toLocaleString("en-US")}`;
}

/** "from ARS 150,000" */
export function fromPrice(amount: number): string {
  return `from ${formatPrice(amount)}`;
}

export function pricesForService(service: ServiceSlug): PriceItem[] {
  return pricing.items.filter((item) => item.service === service);
}

/** Lowest price of a service (or of the whole catalog when no service is given). */
export function minPrice(service?: ServiceSlug): number {
  const items = service ? pricesForService(service) : pricing.items;
  return Math.min(...items.map((item) => item.from));
}

/** "Prices updated as of October 2026" */
export const pricesUpdatedText = `Prices updated as of ${pricing.updatedLabel}`;
