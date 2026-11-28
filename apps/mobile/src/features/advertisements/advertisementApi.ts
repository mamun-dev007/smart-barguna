import type { Advertisement } from "@smart-barguna/shared";
import type { AdvertisementItem } from "../../data/home";

const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? "").replace(/\/$/, "");

type ActiveAdsResponse = Advertisement[] | { data: Advertisement[] };

export async function fetchActiveAdvertisements(
  signal?: AbortSignal,
): Promise<AdvertisementItem[]> {
  const response = await fetch(`${BASE}/api/advertisements/active`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load advertisements (${response.status})`);
  }

  const payload = (await response.json()) as ActiveAdsResponse;
  const ads = Array.isArray(payload) ? payload : payload.data ?? [];

  return ads.map((ad) => ({
    id: ad.id,
    imageUrl: ad.imageUrl,
    imageAlt: ad.title,
    destinationUrl: ad.destinationUrl,
  }));
}
