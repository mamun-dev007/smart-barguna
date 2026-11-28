import { Router } from "express";
import advertisementsRoutes from "./advertisements.routes";
import healthRoutes from "./health.routes";
import noticesRoutes from "./notices.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/notices", noticesRoutes);
router.use("/advertisements", advertisementsRoutes);

export default router;
