import express from "express";
import "dotenv/config";
import connectDB from "./db/db.js";

const app = express();
const port = process.env.PORT || 8080;

app.use(express.json());

// Routes
import urlRoute from "./routes/url.routes.js";
app.use("/api/url", urlRoute);

connectDB()
  .then(() => {
    app.on("Error", (error) => {
      console.error("Error:", error);
      throw error;
    });

    app.listen(port, () => {
      console.log(`Server is running on port: ${port}`);
    });
  })
  .catch((error) => {
    console.error("Mongodb connection failed:", error);
  });
