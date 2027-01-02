import { API_ROUTES } from "../../shared/constants/routes.constants";
import { Router } from "express";
import { COMMON_MESSAGES, HTTP_STATUS } from "../../shared/constants";
import { ApiResponse } from "../../shared/responses/api-response";

export function createHealthRouter(serviceName: string) {
  const router = Router();
  router.get(API_ROUTES.HEALTH, (_req, res) => {
    res.status(HTTP_STATUS.OK).json(
      ApiResponse.success(COMMON_MESSAGES.SERVICE_HEALTHY, {
        status: "UP",
        service: serviceName,
        uptime: process.uptime()
      })
    );
  });
  return router;
}
