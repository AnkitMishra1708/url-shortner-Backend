import shortid from "shortid";
import { URL } from "../models/url.model.js";

const generateNewUrl = async (req, res) => {
  const body = req.body;

  if (!body.url) {
    return res.status(400).json({ error: "Url is required!" });
  }

  const shortId = shortid.generate();

  await URL.create({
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

  const entry = await URL.findOneAndUpdate(
    { shortId },
    {
      $push: {
        visitHistory: { timestamp: Date.now() },
      },
    }
  );

  res.redirect(entry.redirectUrl);
};

const getAnalytics = async (req, res) => {
  const shortId = req.params.shortId;

  const result = await URL.findOne({ shortId });

  return res
    .status(200)
    .json({
      totalClicks: result.visitHistory.length,
      analytics: result.visitHistory,
    });
};

export { generateNewUrl, getUrl, getAnalytics };
