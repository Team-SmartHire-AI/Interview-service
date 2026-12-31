export interface Schedule {
  id: string;
  interview_id: string;
  interview_scheduled_at: Date;
  status: string;
  candidate_response: string | null;
}

export interface ScheduleRepository {
  upcoming(candidateId: string): Promise<Schedule[]>;
}
