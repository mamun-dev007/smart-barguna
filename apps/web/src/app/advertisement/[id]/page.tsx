"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  getAdvertisementsServerSnapshot,
  getAdvertisementsSnapshot,
  getAdvertisementById,
  getAdsStatusSnapshot,
  getServerAdsStatusSnapshot,
  isExternalDestination,
  isVisible,
  subscribeAdsStatus,
  subscribeAdvertisements,
} from "../../../services/advertisements";

export default function AdvertisementDetailPage() {
  const params = useParams<{ id: string }>();
  useSyncExternalStore(
    subscribeAdvertisements,
    getAdvertisementsSnapshot,
    getAdvertisementsServerSnapshot,
  );
  const ad = getAdvertisementById(params.id);
  const loading =
    useSyncExternalStore(
      subscribeAdsStatus,
      getAdsStatusSnapshot,
      getServerAdsStatusSnapshot,
    ) === "loading";

  if (loading) {
    return (
      <div className="sb-container w-full py-8 sm:py-12">
        <section className="sb-card w-full max-w-3xl">
          <h1 className="text-2xl font-bold text-brand-navy">Advertisement</h1>
          <p className="mt-4 text-sm text-muted">Loading advertisement...</p>
        </section>
      </div>
    );
  }

  if (!ad || !isVisible(ad)) {
    return (
      <div className="sb-container w-full py-8 sm:py-12">
        <section className="sb-card w-full max-w-3xl">
          <h1 className="text-2xl font-bold text-brand-navy">Advertisement</h1>
          <p className="mt-4 text-sm text-muted">
            This advertisement is not currently available.
          </p>
          <Link href="/" className="sb-button sb-button-primary mt-6">
            Back to home
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="sb-container w-full py-8 sm:py-12">
      <article className="sb-card w-full max-w-3xl">
        <div className="overflow-hidden rounded-card bg-brand-navy">
          <img
            src={ad.imageUrl}
            alt={ad.title}
            className="aspect-video w-full object-cover"
            width={1600}
            height={900}
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="rounded-input bg-brand-navy px-3 py-1 text-xs font-semibold text-white">
            Sponsored
          </span>
          {ad.logoUrl ? (
            <img src={ad.logoUrl} alt="" className="h-10 object-contain" aria-hidden="true" />
          ) : null}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-brand-navy">{ad.title}</h1>
        {ad.promoText ? (
          <p className="mt-2 text-sm font-semibold text-brand-green">{ad.promoText}</p>
        ) : null}
        {ad.description ? (
          <p className="mt-4 text-sm leading-relaxed text-muted">{ad.description}</p>
        ) : null}
        <p className="mt-6 text-xs text-muted">
          {ad.startDate} – {ad.expiryDate}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {isExternalDestination(ad.destinationUrl) ? (
            <a
              className="sb-button sb-button-primary"
              href={ad.destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit sponsor
            </a>
          ) : (
            <Link className="sb-button sb-button-primary" href={ad.destinationUrl}>
              Visit sponsor
            </Link>
          )}
          <Link href="/" className="sb-button">
            Back to home
          </Link>
        </div>
      </article>
    </div>
  );
}
