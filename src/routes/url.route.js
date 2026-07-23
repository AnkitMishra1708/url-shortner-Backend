import { Router } from "express";
import {
  generateNewUrl,
  getUrl,
  getAnalytics,
} from "../controllers/url.controller.js";
import { verifyJwt } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/generateNewUrl").post(verifyJwt,generateNewUrl);
router.route("/:shortId").get(getUrl);
router.route("/analytics/:shortId").get(verifyJwt,getAnalytics);

export default router;
