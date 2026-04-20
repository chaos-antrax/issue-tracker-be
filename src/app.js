import cors from "cors";
import express from "express";
import session from "express-session";
import MongoStore from "connect-mongo";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

export function createApp() {
  const app = express();
  const cookieMaxAge = env.SESSION_TTL_HOURS * 60 * 60 * 1000;

  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(
    session({
      name: env.SESSION_NAME,
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      store: MongoStore.create({
        mongoUrl: env.MONGODB_URI,
        ttl: env.SESSION_TTL_HOURS * 60 * 60,
      }),
      cookie: {
        httpOnly: true,
        sameSite: env.NODE_ENV === "production" ? "none" : "lax",
        secure: env.NODE_ENV === "production",
        maxAge: cookieMaxAge,
      },
    }),
  );

  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      uptime: process.uptime(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/issues", issueRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
