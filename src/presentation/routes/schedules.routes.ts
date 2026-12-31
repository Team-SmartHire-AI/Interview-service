import { API_ROUTES } from "../../shared/constants/routes.constants";
import { Router } from "express";
import type { IUseCase } from "../../application/interfaces/use-case.interface";
import type { CandidateSchedules } from "../../application/use-cases/get-schedules.use-case";
import { COMMON_MESSAGES, HTTP_STATUS } from "../../shared/constants";
import { ApiResponse } from "../../shared/responses/api-response";

export function createSchedulesRouter(schedules: IUseCase<string, CandidateSchedules>) {
  const router = Router();
  router.get(API_ROUTES.SCHEDULES, async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    const data = await schedules.execute(req.get("authorization") ?? "");
    res.status(HTTP_STATUS.OK).json(ApiResponse.success(COMMON_MESSAGES.SCHEDULES, data));
  });
  return router;
}
