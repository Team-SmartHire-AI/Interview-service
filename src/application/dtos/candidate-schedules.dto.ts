import type { Schedule } from "../../domain/repositories/schedule.repository";

export interface CandidateSchedules {
  candidate_id: string;
  interviews: Schedule[];
}
