import express from "express";

import { createContainer } from "./composition/container";
import { requestLogger } from "./presentation/middlewares/request-logger";
import { errorHandler } from "./presentation/middlewares/error.middleware";

import { COMMON_MESSAGES, ERROR_CODE, HTTP_STATUS } from "./shared/constants";
import { ApiResponse } from "./shared/responses/api-response";

export function createApp(container = createContainer()) {
  const app = express();

  app.disable("x-powered-by");

  app.use(requestLogger);

  app.use(
    express.json({
      limit: "100kb"
    })
  );

  app.use(container.healthRouter);
  app.use(container.schedulesRouter);

  app.use((req, res) => {
    res
      .status(HTTP_STATUS.NOT_FOUND)
      .json(ApiResponse.error(COMMON_MESSAGES.ROUTE_NOT_FOUND, ERROR_CODE.ROUTE_NOT_FOUND));
  });

  app.use(errorHandler);

  return app;
}
