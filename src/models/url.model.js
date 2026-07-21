import mongoose from "mongoose";

const urlSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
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

const URL = mongoose.model("Url", urlSchema);

export { URL };
