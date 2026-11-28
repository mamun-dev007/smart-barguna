import { promises as fs } from "node:fs";
import path from "node:path";
import type { Advertisement, AdvertisementInput } from "@smart-barguna/shared";

const FILE = path.join(process.cwd(), "data", "advertisements.json");

function localToday(now: Date): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isVisible(ad: Advertisement, now: Date): boolean {
  const today = localToday(now);
  return (
    ad.active &&
    ad.startDate <= today &&
    ad.expiryDate >= today &&
    Boolean(ad.imageUrl)
  );
}

function sortAds(items: Advertisement[]): Advertisement[] {
  return [...items].sort(
    (left, right) =>
      left.displayOrder - right.displayOrder ||
      left.startDate.localeCompare(right.startDate) ||
      left.createdAt.localeCompare(right.createdAt),
  );
}

async function readAll(): Promise<Advertisement[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Advertisement[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeAll(items: Advertisement[]): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function listAdvertisements(): Promise<Advertisement[]> {
  return sortAds(await readAll());
}

export async function getActiveAdvertisements(
  now = new Date(),
): Promise<Advertisement[]> {
  const items = (await readAll()).filter((ad) => isVisible(ad, now));
  return sortAds(items);
}

export async function getAdvertisementById(
  id: string,
  activeOnly = true,
  now = new Date(),
): Promise<Advertisement | null> {
  const ad = (await readAll()).find((item) => item.id === id) ?? null;
  if (!ad) return null;
  return activeOnly && !isVisible(ad, now) ? null : ad;
}

export async function createAdvertisement(
  input: AdvertisementInput,
): Promise<Advertisement> {
  const now = new Date().toISOString();
  const ad: Advertisement = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  await writeAll([...(await readAll()), ad]);
  return ad;
}

export async function updateAdvertisement(
  id: string,
  input: AdvertisementInput,
): Promise<Advertisement | null> {
  const items = await readAll();
  if (!items.some((ad) => ad.id === id)) return null;
  const next = items.map((ad) =>
    ad.id === id ? { ...ad, ...input, id, updatedAt: new Date().toISOString() } : ad,
  );
  await writeAll(next);
  return next.find((ad) => ad.id === id) ?? null;
}

export async function deleteAdvertisement(id: string): Promise<boolean> {
  const items = await readAll();
  const next = items.filter((ad) => ad.id !== id);
  if (next.length === items.length) return false;
  await writeAll(next);
  return true;
}
