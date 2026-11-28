import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { env } from "../config/env";
import { asyncHandler } from "../utils/async-handler";
import {
  createAdvertisement,
  deleteAdvertisement,
  getActiveAdvertisements,
  getAdvertisementById,
  listAdvertisements,
  updateAdvertisement,
} from "../services/advertisements.service";

const router = Router();

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const imageSchema = z
  .string()
  .refine(
    (value) => value.startsWith("data:image/") && value.length <= 2_000_000,
    "Provide an image data URL under 2 MB",
  );
const optionalImageSchema = z
  .string()
  .refine(
    (value) => value === "" || (value.startsWith("data:image/") && value.length <= 2_000_000),
    "Provide an image data URL under 2 MB",
  );
const destinationSchema = z
  .string()
  .refine(
    (value) =>
      (value.startsWith("/") && !value.startsWith("//")) ||
      /^https?:\/\/[^\s]+$/.test(value),
    "Provide an http(s) URL or a path starting with /",
  );

const inputSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().max(1000),
    imageUrl: imageSchema,
    destinationUrl: destinationSchema,
    active: z.boolean(),
    startDate: dateSchema,
    expiryDate: dateSchema,
    displayOrder: z.number().int().min(0),
    logoUrl: optionalImageSchema,
    promoText: z.string().max(300),
  })
  .strict()
  .refine((value) => value.expiryDate >= value.startDate, {
    path: ["expiryDate"],
    message: "Expiry date must be on or after start date",
  });

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!env.ADMIN_TOKEN) {
    res.status(503).json({
      error: { code: "ADMIN_NOT_CONFIGURED", message: "Admin token is not configured" },
    });
    return;
  }
  if (req.header("x-admin-token") !== env.ADMIN_TOKEN) {
    res.status(401).json({
      error: { code: "UNAUTHORIZED", message: "Admin token required" },
    });
    return;
  }
  next();
}

router.get(
  "/active",
  asyncHandler(async (_req, res) => {
    const ads = await getActiveAdvertisements();
    res.status(200).json({ success: true, data: ads });
  }),
);

router.get(
  "/admin",
  requireAdmin,
  asyncHandler(async (_req, res) => {
    res.status(200).json({ success: true, data: await listAdvertisements() });
  }),
);

router.post(
  "/admin",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = inputSchema.parse(req.body);
    const ad = await createAdvertisement(input);
    res.status(201).json({ success: true, data: ad });
  }),
);

router.patch(
  "/admin/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const input = inputSchema.parse(req.body);
    const ad = await updateAdvertisement(id, input);
    if (!ad) {
      res
        .status(404)
        .json({ error: { code: "ADVERTISEMENT_NOT_FOUND", message: "Advertisement not found" } });
      return;
    }
    res.status(200).json({ success: true, data: ad });
  }),
);

router.delete(
  "/admin/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const deleted = await deleteAdvertisement(id);
    if (!deleted) {
      res
        .status(404)
        .json({ error: { code: "ADVERTISEMENT_NOT_FOUND", message: "Advertisement not found" } });
      return;
    }
    res.status(200).json({ success: true, data: { id: req.params.id } });
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const ad = await getAdvertisementById(id);
    if (!ad) {
      res
        .status(404)
        .json({ error: { code: "ADVERTISEMENT_NOT_FOUND", message: "Advertisement not found" } });
      return;
    }
    res.status(200).json({ success: true, data: ad });
  }),
);

export default router;
