import express from "express";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: "5kb" }));
app.use(cookieParser());

// Routes
import userRoute from "./routes/user.route.js";
import urlRoute from "./routes/url.route.js";

app.use("/api/user", userRoute);
app.use("/api/url", urlRoute);

export { app };
