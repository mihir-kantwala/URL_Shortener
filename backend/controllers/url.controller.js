import Url from "../models/Url.model.js";
import Click from "../models/Click.model.js";
import ApiError from "../utils/ApiError.js";
import { generateShortCode } from "../utils/generateCode.js";
import { validateUrl, validateCustomAlias } from "../utils/validateUrl.js";

const parseUserAgent = (ua = "") => {
  const lower = ua.toLowerCase();
  let deviceType = "desktop";
  if (/tablet|ipad/i.test(lower)) deviceType = "tablet";
  else if (/mobile|android|iphone|ipod/i.test(lower)) deviceType = "mobile";

  let browser = "Other";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("chrome/")) browser = "Chrome";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";

  return { deviceType, browser };
};

export const shortenUrl = async (req, res, next) => {
  try {
    const { originalUrl, customAlias, expiresInDays } = req.body;

    const urlCheck = validateUrl(originalUrl);
    if (!urlCheck.valid) {
      return next(new ApiError(400, urlCheck.error));
    }

    let expiresAt = null;
    if (expiresInDays !== undefined && expiresInDays !== null && expiresInDays !== "") {
      const days = Number(expiresInDays);
      if (Number.isNaN(days) || days <= 0) {
        return next(new ApiError(400, "expiresInDays must be a positive number."));
      }
      expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    }

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;

    // Handle custom alias (no retries if taken)
    if (customAlias && customAlias.trim() !== "") {
      const aliasCheck = validateCustomAlias(customAlias);
      if (!aliasCheck.valid) {
        return next(new ApiError(400, aliasCheck.error));
      }

      const existing = await Url.findOne({ shortCode: aliasCheck.alias });
      if (existing) {
        return next(new ApiError(409, "This custom alias is already taken."));
      }

      const url = await Url.create({
        originalUrl: urlCheck.normalizedUrl,
        shortCode: aliasCheck.alias,
        customAlias: true,
        userId: req.user?._id || null,
        expiresAt,
      });

      return res.status(201).json({
        success: true,
        data: {
          id: url._id,
          shortUrl: `${baseUrl}/${url.shortCode}`,
          shortCode: url.shortCode,
          originalUrl: url.originalUrl,
          expiresAt: url.expiresAt,
          createdAt: url.createdAt,
        },
      });
    }

    // Auto-generated shortCode with E11000 collision retry
    const MAX_RETRIES = 5;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const shortCode = generateShortCode();
      try {
        const url = await Url.create({
          originalUrl: urlCheck.normalizedUrl,
          shortCode,
          customAlias: false,
          userId: req.user?._id || null,
          expiresAt,
        });

        return res.status(201).json({
          success: true,
          data: {
            id: url._id,
            shortUrl: `${baseUrl}/${url.shortCode}`,
            shortCode: url.shortCode,
            originalUrl: url.originalUrl,
            expiresAt: url.expiresAt,
            createdAt: url.createdAt,
          },
        });
      } catch (err) {
        if (err.code === 11000 && attempt < MAX_RETRIES - 1) {
          continue; // Collision detected, retry with a new code
        }
        throw err;
      }
    }
  } catch (error) {
    next(error);
  }
};

export const redirectUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return next(new ApiError(404, "Short URL not found."));
    }

    if (!url.isActive || (url.expiresAt && url.expiresAt < new Date())) {
      return next(new ApiError(410, "This short URL has expired."));
    }

    // Fire-and-forget click tracking so redirection is not delayed
    const ua = req.get("user-agent") || "";
    const { deviceType, browser } = parseUserAgent(ua);

    Promise.all([
      Url.updateOne({ _id: url._id }, { $inc: { clicks: 1 } }),
      Click.create({
        urlId: url._id,
        ipAddress: req.ip || "unknown",
        userAgent: ua,
        deviceType,
        browser,
        referrer: req.get("referer") || "direct",
      }),
    ]).catch((err) => console.error("Click tracking error:", err.message));

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    next(error);
  }
};

export const getUserUrls = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [urls, total] = await Promise.all([
      Url.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Url.countDocuments({ userId: req.user._id }),
    ]);

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;

    res.status(200).json({
      success: true,
      data: urls.map((u) => ({
        id: u._id,
        shortUrl: `${baseUrl}/${u.shortCode}`,
        shortCode: u.shortCode,
        originalUrl: u.originalUrl,
        clicks: u.clicks,
        customAlias: u.customAlias,
        expiresAt: u.expiresAt,
        isActive: u.isActive,
        createdAt: u.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    const url = await Url.findById(id);

    if (!url) {
      return next(new ApiError(404, "URL not found."));
    }

    if (!url.userId || url.userId.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, "You are not authorized to delete this URL."));
    }

    await Promise.all([
      Url.deleteOne({ _id: url._id }),
      Click.deleteMany({ urlId: url._id }),
    ]);

    res.status(200).json({
      success: true,
      message: "URL and its analytics deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
