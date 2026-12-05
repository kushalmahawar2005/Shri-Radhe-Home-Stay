import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The OTA comparison for a room, or null when there is none or ours isn't lower. */
export function otaDeal(slug: string, priceNight: string) {
  const ota = siteConfig.otaRates[slug];
  const ours = Number(priceNight.replace(/[^\d]/g, "")) || 0;
  if (!ota || !ours || ota.price <= ours) return null;
  return {
    ...ota,
    save: ota.price - ours,
    percent: Math.round(((ota.price - ours) / ota.price) * 100),
  };
}

/**
 * "₹5,400 on Booking.com · 17% less here": the room's listed price on another
 * site, struck through, with what booking direct saves. Renders nothing when
 * no comparison is set for the room.
 */
export function OtaCompare({
  slug,
  priceNight,
  className,
  compact = false,
}: {
  slug: string;
  priceNight: string;
  className?: string;
  compact?: boolean;
}) {
  const deal = otaDeal(slug, priceNight);
  if (!deal) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <span className="text-sm text-ui-muted">
        <s className="decoration-red-700/70 decoration-[1.5px]">{rupees(deal.price)}</s>{" "}
        <span className="text-xs">on {deal.site}</span>
      </span>
      <span className="inline-flex items-center rounded-full bg-emerald px-2 py-0.5 text-xs font-bold text-cream-light">
        {deal.percent}% less here
      </span>
      {compact ? null : (
        <span className="w-full text-xs font-semibold text-emerald">
          You save {rupees(deal.save)} a night by booking direct
          <span className="font-normal text-ui-muted"> · {deal.site} price checked {deal.checked}</span>
        </span>
      )}
    </div>
  );
}
