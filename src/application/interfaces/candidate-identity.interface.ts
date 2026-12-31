export interface CandidateIdentity {
  requireActiveCandidate(authorization: string): Promise<string>;
}
