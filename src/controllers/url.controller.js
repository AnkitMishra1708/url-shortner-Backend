import shortid from "shortid";
import { URL } from "../models/url.model.js";

const generateNewUrl = async (req, res) => {
  const body = req.body;

  if (!body.url) {
    return res.status(400).json({ error: "Url is required!" });
  }

  if (!req.user || !req.user._id) {
    return res
      .status(401)
      .json({ error: "Unauthorized. User data not found." });
  }

  const shortId = shortid.generate();

  await URL.create({
    user: req.user._id,
    shortId: shortId,
    redirectUrl: body.url,
    visitHistory: [],
  });

  return res
    .status(200)
    .json({ Message: "Short url generated successfully.", id: shortId });
};

const getUrl = async (req, res) => {
  const shortId = req.params.shortId;
  let userIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  let geoData = { country: "Unknown", city: "Unknown" };

  try {
    userIp === "::1" || userIp === "127.0.0.1" ? (userIp = "8.8.8.8") : userIp;
    const response = await fetch(`http://ip-api.com/json/${userIp}`);
    const data = await response.json();

    if (data.status === "success") {
      geoData.country = data.countryCode;
      geoData.city = data.city;
    }
  } catch (error) {
    console.error("IP Lookup failed, continuing with fallback:", error);
  }

  const entry = await URL.findOneAndUpdate(
    { shortId },
    {
      $push: {
        visitHistory: {
          timestamp: Date.now(),
          country: geoData.country,
          city: geoData.city,
        },
      },
    },
    { returnDocument: "after" }
  );

  res.redirect(entry.redirectUrl);
};

const getAnalytics = async (req, res) => {
  const shortId = req.params.shortId;

  const result = await URL.findOne({ shortId });

  return res.status(200).json({
    totalClicks: result.visitHistory.length,
    analytics: result.visitHistory,
  });
};

export { generateNewUrl, getUrl, getAnalytics };
