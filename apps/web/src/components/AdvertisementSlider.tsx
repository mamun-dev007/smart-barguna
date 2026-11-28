"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  AUTO_PLAY_INTERVAL_MS,
  filterVisibleAdvertisements,
  getAdvertisementsServerSnapshot,
  getAdvertisementsSnapshot,
  isExternalDestination,
  subscribeAdvertisements,
  type Advertisement,
} from "../services/advertisements";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const SWIPE_THRESHOLD_PX = 50;
const SWIPE_CLICK_WINDOW_MS = 400;

function isRecentSwipe(timestamp: number): boolean {
  return Date.now() - timestamp <= SWIPE_CLICK_WINDOW_MS;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia(REDUCED_QUERY).matches
  );
}

function getServerReducedMotion(): boolean {
  return false;
}

export default function AdvertisementSlider() {
  const ads = useSyncExternalStore(
    subscribeAdvertisements,
    getAdvertisementsSnapshot,
    getAdvertisementsServerSnapshot,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const visible = filterVisibleAdvertisements(ads);
  const count = visible.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const pointerStart = useRef<number | null>(null);
  const [swipedAt, setSwipedAt] = useState(0);
  const current = count === 0 ? 0 : index % count;

  useEffect(() => {
    if (count <= 1 || reducedMotion || hovered || focusWithin) return;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % count);
    }, AUTO_PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, reducedMotion, hovered, focusWithin]);

  const goTo = useCallback(
    (target: number) => {
      if (count === 0) return;
      setIndex(((target % count) + count) % count);
    },
    [count],
  );

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    pointerStart.current = event.clientX;
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (start === null) return;
    const delta = event.clientX - start;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    setSwipedAt(Date.now());
    goTo(current + (delta < 0 ? 1 : -1));
  }

  function onLinkClick(event: MouseEvent) {
    if (!isRecentSwipe(swipedAt)) return;
    event.preventDefault();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(current - 1);
    }
  }

  if (count === 0) return null;

  return (
    <section className="sb-ad-section" aria-label="Advertisements">
      <div
        className="sb-ad-slider"
        role="group"
        aria-roledescription="carousel"
        aria-label="Advertisement banner slider"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setFocusWithin(false);
          }
        }}
        onKeyDown={onKeyDown}
      >
        <div
          className="sb-ad-viewport"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
        >
          <div
            className="sb-ad-track"
            style={{ transform: `translateX(-${current * 100}%)` }}
          >
            {visible.map((ad, position) => (
              <div
                key={ad.id}
                className="sb-ad-slide"
                aria-hidden={position !== current}
              >
                {renderAd(ad, position === current, onLinkClick)}
              </div>
            ))}
          </div>

          {count > 1 ? (
            <>
              <button
                type="button"
                className="sb-ad-arrow sb-ad-arrow-prev"
                aria-label="Previous advertisement"
                onClick={() => goTo(current - 1)}
              >
                <ChevronLeft className="sb-nav-icon" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sb-ad-arrow sb-ad-arrow-next"
                aria-label="Next advertisement"
                onClick={() => goTo(current + 1)}
              >
                <ChevronRight className="sb-nav-icon" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        {count > 1 ? (
          <div className="sb-ad-dots" role="group" aria-label="Advertisement slides">
            {visible.map((ad, position) => (
              <button
                key={ad.id}
                type="button"
                className="sb-ad-dot"
                data-active={position === current ? "true" : undefined}
                aria-label={`Go to advertisement ${position + 1} of ${count}`}
                aria-current={position === current ? "true" : undefined}
                onClick={() => goTo(position)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function renderAd(
  ad: Advertisement,
  active: boolean,
  onClick: (event: MouseEvent) => void,
) {
  const content = (
    <>
      <img
        className="sb-ad-image"
        src={ad.imageUrl}
        alt={ad.title || "Advertisement"}
        width={1600}
        height={900}
        loading={active ? "eager" : "lazy"}
        decoding="async"
      />
      <span className="sb-ad-sponsored">Sponsored</span>
      {ad.title || ad.description || ad.promoText || ad.logoUrl ? (
        <span className="sb-ad-overlay">
          {ad.logoUrl ? (
            <img
              className="sb-ad-logo"
              src={ad.logoUrl}
              alt=""
              width={160}
              height={48}
              loading="lazy"
              decoding="async"
              aria-hidden="true"
            />
          ) : null}
          {ad.promoText ? <span className="sb-ad-promo">{ad.promoText}</span> : null}
          {ad.title ? <span className="sb-ad-title">{ad.title}</span> : null}
          {ad.description ? (
            <span className="sb-ad-description">{ad.description}</span>
          ) : null}
        </span>
      ) : null}
    </>
  );

  if (isExternalDestination(ad.destinationUrl)) {
    return (
      <a
        className="sb-ad-link"
        href={ad.destinationUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <Link className="sb-ad-link" href={ad.destinationUrl} onClick={onClick}>
      {content}
    </Link>
  );
}
