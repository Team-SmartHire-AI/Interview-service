import { createPublicKey } from "node:crypto";
import { jwtVerify } from "jose";
import { z } from "zod";
import type { CandidateIdentity } from "../../application/interfaces/candidate-identity.interface";
import { COMMON_MESSAGES, ERROR_CODE } from "../../shared/constants";
import { AppError, UnavailableError } from "../../shared/errors/app.error";

export class DashboardIdentity implements CandidateIdentity {
  private readonly key;
  constructor(
    encoded: string | undefined,
    private readonly maxAge: number,
    private readonly tolerance: number
  ) {
    if (encoded)
      this.key = createPublicKey({
        key: Buffer.from(encoded, "base64"),
        format: "der",
        type: "spki"
      });
  }

  async requireActiveCandidate(authorization: string): Promise<string> {
    const token = /^Bearer (\S+)$/i.exec(authorization)?.[1];
    const unauthorized = new AppError(ERROR_CODE.UNAUTHORIZED, COMMON_MESSAGES.UNAUTHORIZED);
    if (!token) throw unauthorized;
    if (!this.key) throw new UnavailableError();
    const { payload } = await jwtVerify(token, this.key, {
      algorithms: ["EdDSA"],
      typ: "dashboard+jwt",
      issuer: "smarthire-dashboard-service",
      audience: "interview-service",
      maxTokenAge: this.maxAge,
      clockTolerance: this.tolerance,
      requiredClaims: ["exp", "sub", "iat", "jti"]
    }).catch(() => {
      throw unauthorized;
    });
    const id = z.uuid().safeParse(payload.sub);
    if (!id.success) throw unauthorized;
    if (
      payload.scope !== "dashboard:read" ||
      payload.role !== "CANDIDATE" ||
      payload.status !== "ACTIVE"
    ) {
      throw new AppError(ERROR_CODE.FORBIDDEN, COMMON_MESSAGES.FORBIDDEN);
    }
    return id.data;
  }
}
