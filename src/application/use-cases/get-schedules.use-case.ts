import type { CandidateIdentity } from "../interfaces/candidate-identity.interface";
import type { CandidateSchedules } from "../dtos/candidate-schedules.dto";
import type { GetSchedulesUseCase } from "../interfaces/get-schedules.interface";
import type { ScheduleRepository } from "../../domain/repositories/schedule.repository";

export class GetSchedules implements GetSchedulesUseCase {
  constructor(
    private readonly identity: CandidateIdentity,
    private readonly schedules: ScheduleRepository
  ) {}

  async execute(authorization: string): Promise<CandidateSchedules> {
    const candidateId = await this.identity.requireActiveCandidate(authorization);
    return { candidate_id: candidateId, interviews: await this.schedules.upcoming(candidateId) };
  }
}
