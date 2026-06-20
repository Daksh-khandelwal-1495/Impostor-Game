import express, { type Express } from "express";
import cors from "cors";
import { logger } from "./logger.js";
import pinoHttp from "pino-http";
import { roomsRouter } from "./rooms.js";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }),
);

// Allow requests from any origin so the Expo app (any device) can reach the server
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", roomsRouter);

export default app;
