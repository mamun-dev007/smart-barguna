import type { Advertisement, AdvertisementInput } from "@smart-barguna/shared";

export type { Advertisement, AdvertisementInput } from "@smart-barguna/shared";

export const AUTO_PLAY_INTERVAL_MS = 5000;
export const MAX_IMAGE_BYTES = 1_500_000;

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const ADMIN_TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN ?? "";
const EMPTY: Advertisement[] = [];

let items: Advertisement[] = EMPTY;
let adminItems: Advertisement[] = EMPTY;
let status: "loading" | "ready" | "error" = "loading";
const listeners = new Set<() => void>();
const adminListeners = new Set<() => void>();
const statusListeners = new Set<() => void>();

function emit(listenersSet: Set<() => void>) {
  for (const listener of listenersSet) listener();
}

function errorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const error = (payload as { error?: { message?: string } }).error;
    if (error?.message) return error.message;
  }
  return fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init);
  const payload = (await response.json().catch(() => null)) as
    | { data?: T; error?: { message?: string } }
    | null;
  if (!response.ok || !payload) {
    throw new Error(errorMessage(payload, `Request failed (${response.status})`));
  }
  return payload.data as T;
}

function setStatus(next: "loading" | "ready" | "error"): void {
  status = next;
  emit(statusListeners);
}

async function refreshAdvertisements(): Promise<void> {
  try {
    items = await request<Advertisement[]>("/api/advertisements/active");
    setStatus("ready");
  } catch {
    items = EMPTY;
    setStatus("error");
  }
  emit(listeners);
}

async function refreshAdminAdvertisements(): Promise<void> {
  try {
    adminItems = await request<Advertisement[]>("/api/advertisements/admin", {
      headers: { "x-admin-token": ADMIN_TOKEN },
      cache: "no-store",
    });
  } catch {
    adminItems = EMPTY;
  }
  emit(adminListeners);
}

export function subscribeAdvertisements(onChange: () => void): () => void {
  listeners.add(onChange);
  if (listeners.size === 1) void refreshAdvertisements();
  return () => {
    listeners.delete(onChange);
  };
}

export function subscribeAdminAdvertisements(onChange: () => void): () => void {
  adminListeners.add(onChange);
  if (adminListeners.size === 1) void refreshAdminAdvertisements();
  return () => {
    adminListeners.delete(onChange);
  };
}

export function getAdvertisementsSnapshot(): Advertisement[] {
  return items;
}

export function getAdminAdvertisementsSnapshot(): Advertisement[] {
  return adminItems;
}

export function getAdvertisementsServerSnapshot(): Advertisement[] {
  return EMPTY;
}

export function subscribeAdsStatus(onChange: () => void): () => void {
  statusListeners.add(onChange);
  return () => {
    statusListeners.delete(onChange);
  };
}

export function getAdsStatusSnapshot(): "loading" | "ready" | "error" {
  return status;
}

export function getServerAdsStatusSnapshot(): "loading" | "ready" | "error" {
  return "loading";
}

export function localToday(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isVisible(ad: Advertisement, now = new Date()): boolean {
  const today = localToday(now);
  return (
    ad.active &&
    ad.startDate <= today &&
    ad.expiryDate >= today &&
    Boolean(ad.imageUrl)
  );
}

export function filterVisibleAdvertisements(
  itemsToFilter: Advertisement[],
  now = new Date(),
): Advertisement[] {
  return itemsToFilter
    .filter((ad) => isVisible(ad, now))
    .sort(
      (left, right) =>
        left.displayOrder - right.displayOrder ||
        left.startDate.localeCompare(right.startDate) ||
        left.createdAt.localeCompare(right.createdAt),
    );
}

export function getVisibleAdvertisements(now = new Date()): Advertisement[] {
  return filterVisibleAdvertisements(items, now);
}

export function getAdvertisementById(id: string): Advertisement | null {
  return items.find((ad) => ad.id === id) ?? null;
}

export async function saveAdvertisement(
  input: AdvertisementInput,
  id?: string,
): Promise<Advertisement> {
  const created = await request<Advertisement>(
    id
      ? `/api/advertisements/admin/${encodeURIComponent(id)}`
      : "/api/advertisements/admin",
    {
      method: id ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-token": ADMIN_TOKEN,
      },
      body: JSON.stringify(input),
    },
  );
  await Promise.all([refreshAdvertisements(), refreshAdminAdvertisements()]);
  return created;
}

export async function deleteAdvertisement(id: string): Promise<void> {
  await request(`/api/advertisements/admin/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { "x-admin-token": ADMIN_TOKEN },
  });
  await Promise.all([refreshAdvertisements(), refreshAdminAdvertisements()]);
}

export function isValidDestination(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isExternalDestination(value: string): boolean {
  return !value.startsWith("/");
}

export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error("Image must be smaller than 1.5 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image file."));
    reader.readAsDataURL(file);
  });
}
