import { diwaliOffers } from "@/lib/config/offers";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function campaignPeriodLabel() {
  const start = new Date(`${diwaliOffers.startsAt}T00:00:00.000Z`);
  const end = new Date(`${diwaliOffers.endsAt}T00:00:00.000Z`);
  return `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`;
}
