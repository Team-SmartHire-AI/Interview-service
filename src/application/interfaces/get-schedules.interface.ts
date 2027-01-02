import type { CandidateSchedules } from "../dtos/candidate-schedules.dto";
import type { IUseCase } from "./use-case.interface";

export type GetSchedulesUseCase = IUseCase<string, CandidateSchedules>;
