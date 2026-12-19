import Url from "../models/Url.model.js";
import Click from "../models/Click.model.js";
import ApiError from "../utils/ApiError.js";

export const getUrlAnalytics = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return next(new ApiError(404, "Short URL not found."));
    }

    if (!url.userId || url.userId.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, "You are not authorized to view analytics for this URL."));
    }

    const [clicksByDate, devices, browsers, referrers] = await Promise.all([
      Click.aggregate([
        { $match: { urlId: url._id } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: "$_id", count: 1 } },
      ]),
      Click.aggregate([
        { $match: { urlId: url._id } },
        { $group: { _id: "$deviceType", count: { $sum: 1 } } },
        { $project: { _id: 0, device: "$_id", count: 1 } },
      ]),
      Click.aggregate([
        { $match: { urlId: url._id } },
        { $group: { _id: "$browser", count: { $sum: 1 } } },
        { $project: { _id: 0, browser: "$_id", count: 1 } },
      ]),
      Click.aggregate([
        { $match: { urlId: url._id } },
        { $group: { _id: "$referrer", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, referrer: "$_id", count: 1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        totalClicks: url.clicks,
        clicksByDate,
        devices,
        browsers,
        referrers,
      },
    });
  } catch (error) {
    next(error);
  }
};
