import { Router } from "express";
import { generateNewUrl, getUrl } from "../controllers/url.controller.js";

const router = Router();

router.route("/generateNewUrl").post(generateNewUrl);
router.route("/:shortId").get(getUrl);

export default router;
