import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.set('trust proxy', false); 
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: "5kb" }));
app.use(cookieParser());

/*app.use((req, res, next) => {
  console.log(`Request received: ${req.method} ${req.url}`);
  console.log(req.headers);
  console.log(req.cookies);
  next();
});*/

// Routes
import userRoute from "./routes/user.route.js";
import urlRoute from "./routes/url.route.js";

app.use("/api/user", userRoute);
app.use("/api/url", urlRoute);

export { app };
