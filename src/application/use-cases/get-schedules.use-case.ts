import type { CandidateIdentity } from "../interfaces/candidate-identity.interface";
import type { IUseCase } from "../interfaces/use-case.interface";
import type { Schedule, ScheduleRepository } from "../../domain/repositories/schedule.repository";

export interface CandidateSchedules {
  candidate_id: string;
  interviews: Schedule[];
}

export class GetSchedules implements IUseCase<string, CandidateSchedules> {
  constructor(
    private readonly identity: CandidateIdentity,
    private readonly schedules: ScheduleRepository
  ) {}

  async execute(authorization: string): Promise<CandidateSchedules> {
    const candidateId = await this.identity.requireActiveCandidate(authorization);
    return { candidate_id: candidateId, interviews: await this.schedules.upcoming(candidateId) };
  }
}
