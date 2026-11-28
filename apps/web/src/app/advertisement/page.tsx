"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  filterVisibleAdvertisements,
  getAdvertisementsServerSnapshot,
  getAdvertisementsSnapshot,
  getAdsStatusSnapshot,
  getServerAdsStatusSnapshot,
  subscribeAdsStatus,
  subscribeAdvertisements,
} from "../../services/advertisements";

export default function AdvertisementPage() {
  const ads = useSyncExternalStore(
    subscribeAdvertisements,
    getAdvertisementsSnapshot,
    getAdvertisementsServerSnapshot,
  );
  const loading =
    useSyncExternalStore(
      subscribeAdsStatus,
      getAdsStatusSnapshot,
      getServerAdsStatusSnapshot,
    ) === "loading";
  const visible = filterVisibleAdvertisements(ads);

  return (
    <div className="sb-container w-full py-8 sm:py-12">
      <h1 className="text-2xl font-bold text-brand-navy sm:text-3xl">
        Advertisement
      </h1>
      <p className="mt-2 text-sm text-muted">
        Browse the advertisements currently running on Smart Barguna.
      </p>

      {loading ? (
        <div className="sb-card mt-6">
          <p className="text-sm text-muted">Loading advertisements...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="sb-card mt-6">
          <p className="text-sm text-muted">No advertisements at the moment.</p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((ad) => (
            <li key={ad.id}>
              <Link
                href={`/advertisement/${ad.id}`}
                className="sb-card block overflow-hidden transition-shadow hover:shadow-elevated"
                aria-label={`View details for ${ad.title}`}
              >
                <div className="relative overflow-hidden rounded-input bg-brand-navy">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="aspect-video w-full object-cover"
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="absolute left-3 top-3 rounded-input bg-brand-navy px-2 py-1 text-xs font-semibold text-white">
                    Sponsored
                  </span>
                </div>
                {ad.logoUrl ? (
                  <img
                    src={ad.logoUrl}
                    alt=""
                    className="mt-4 h-8 object-contain"
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
                {ad.promoText ? (
                  <p className="mt-2 text-xs font-semibold text-brand-green">
                    {ad.promoText}
                  </p>
                ) : null}
                <h2 className="mt-2 text-base font-bold text-brand-navy">
                  {ad.title}
                </h2>
                {ad.description ? (
                  <p className="mt-1 text-sm text-muted">{ad.description}</p>
                ) : null}
                <p className="mt-3 text-xs text-muted">
                  {ad.startDate} – {ad.expiryDate}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
