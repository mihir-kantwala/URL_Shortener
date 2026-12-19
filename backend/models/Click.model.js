import mongoose from "mongoose";

const clickSchema = new mongoose.Schema({
  urlId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Url",
    required: true,
    index: true,
  },
  ipAddress: {
    type: String,
    default: "unknown",
  },
  userAgent: {
    type: String,
    default: "",
  },
  deviceType: {
    type: String,
    enum: ["mobile", "tablet", "desktop", "unknown"],
    default: "unknown",
  },
  browser: {
    type: String,
    default: "Other",
  },
  referrer: {
    type: String,
    default: "direct",
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

const Click = mongoose.model("Click", clickSchema);
export default Click;
