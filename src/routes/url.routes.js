import { Router } from "express";
import {
  generateNewUrl,
  getUrl,
  getAnalytics,
} from "../controllers/url.controller.js";

const router = Router();

router.route("/generateNewUrl").post(generateNewUrl);
router.route("/:shortId").get(getUrl);
router.route("/analytics/:shortId").get(getAnalytics);

export default router;
