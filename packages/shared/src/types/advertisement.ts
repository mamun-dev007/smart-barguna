export interface Advertisement {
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
}

export type AdvertisementInput = Omit<
  Advertisement,
  "id" | "createdAt" | "updatedAt"
>;
