import { createHmac, timingSafeEqual } from "node:crypto";

import type { CvContentType, TenantSlug } from "@dilm/shared-types";

export const CV_UPLOAD_TOKEN_MINUTES = 30;

export interface UploadClaim {
  tenant: TenantSlug;
  submissionId: string;
  contentType: CvContentType;
  key: string;
}

function digest(claim: UploadClaim, expires: number, secret: string): Buffer {
  return createHmac("sha256", secret)
    .update(
      JSON.stringify([
        "cv-upload",
        claim.tenant,
        claim.submissionId,
        claim.contentType,
        claim.key,
        expires,
      ]),
    )
    .digest();
}

export function signUploadToken(
  claim: UploadClaim,
  secret: string,
  now: number = Date.now(),
): string {
  if (!secret) throw new Error("CV_UPLOAD_SECRET is not configured.");
  const expires = now + CV_UPLOAD_TOKEN_MINUTES * 60_000;
  return `${expires}.${digest(claim, expires, secret).toString("hex")}`;
}

export function verifyUploadToken(
  token: unknown,
  claim: UploadClaim,
  secret: string,
  now: number = Date.now(),
): boolean {
  if (!secret || typeof token !== "string") return false;
  const match = /^(\d{1,15})\.([0-9a-f]{64})$/.exec(token);
  if (!match) return false;
  const expires = Number(match[1]);
  const wanted = digest(claim, expires, secret);
  return (
    timingSafeEqual(wanted, Buffer.from(match[2]!, "hex")) && now <= expires
  );
}
