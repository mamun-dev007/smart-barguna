export const AUTO_PLAY_INTERVAL_MS = 5000;
export const MAX_IMAGE_BYTES = 1_500_000;

const STORAGE_KEY = "smart-barguna:advertisements:v1";
const CHANGE_EVENT = "smart-barguna:advertisements:change";
const EMPTY: Advertisement[] = [];

export type Advertisement = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
  active: boolean;
  startDate: string;
  expiryDate: string;
  displayOrder: number;
  logoUrl: string;
  promoText: string;
  createdAt: string;
  updatedAt: string;
};

export type AdvertisementInput = Omit<
  Advertisement,
  "id" | "createdAt" | "updatedAt"
>;

let cache: Advertisement[] | null = null;

function read(): Advertisement[] {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? (JSON.parse(raw) as Advertisement[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function commit(items: Advertisement[]) {
  cache = items;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

export function subscribeAdvertisements(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onLocalChange = () => {
    cache = null;
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onLocalChange();
  };
  window.addEventListener(CHANGE_EVENT, onLocalChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onLocalChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getAdvertisementsSnapshot(): Advertisement[] {
  return read();
}

export function getAdvertisementsServerSnapshot(): Advertisement[] {
  return EMPTY;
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
  items: Advertisement[],
  now = new Date(),
): Advertisement[] {
  return items
    .filter((ad) => isVisible(ad, now))
    .sort(
      (left, right) =>
        left.displayOrder - right.displayOrder ||
        left.startDate.localeCompare(right.startDate) ||
        left.createdAt.localeCompare(right.createdAt),
    );
}

export function getVisibleAdvertisements(now = new Date()): Advertisement[] {
  return filterVisibleAdvertisements(read(), now);
}

export function getAdvertisementById(id: string): Advertisement | null {
  return read().find((ad) => ad.id === id) ?? null;
}

export function saveAdvertisement(
  input: AdvertisementInput,
  id?: string,
): Advertisement {
  const now = new Date().toISOString();
  const items = read();
  if (id) {
    const next = items.map((ad) =>
      ad.id === id ? { ...ad, ...input, id, updatedAt: now } : ad,
    );
    commit(next);
    return next.find((ad) => ad.id === id) as Advertisement;
  }
  const created: Advertisement = {
    ...input,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `ad-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: now,
    updatedAt: now,
  };
  commit([...items, created]);
  return created;
}

export function deleteAdvertisement(id: string): void {
  commit(read().filter((ad) => ad.id !== id));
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
