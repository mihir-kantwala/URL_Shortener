import express from "express";
import {
  shortenUrl,
  getUserUrls,
  deleteUrl,
} from "../controllers/url.controller.js";
import { protect, optionalAuth } from "../middlewares/auth.middleware.js";
import { shortenLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post("/shorten", shortenLimiter, optionalAuth, shortenUrl);
router.get("/my-urls", protect, getUserUrls);
router.delete("/:id", protect, deleteUrl);

export default router;
