import express from "express";
import { getUrlAnalytics } from "../controllers/analytics.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/:shortCode", protect, getUrlAnalytics);

export default router;
