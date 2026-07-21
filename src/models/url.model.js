import mongoose from "mongoose";

const urlSchema = new mongoose.Schema(
  {
    shortId: {
      type: String,
      required: true,
      unique: true,
    },
    redirectUrl: {
      type: String,
      required: true,
    },
    visitHistory: [
      {
        timestamp: { type: Number },
        country: { type: String, default: "Unknown" },
        city: { type: String, default: "Unknown" },
      },
    ],
  },
  { timestamps: true }
);

const URL = mongoose.model("url", urlSchema);

export { URL };
