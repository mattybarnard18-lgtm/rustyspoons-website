import crypto from "crypto";

/**
 * Verify HMAC signature for request bodies.
 * Website should compute: hex(hmac_sha256(API_SIGNING_SECRET, rawBody))
 */
export function verifySignature(rawBody: string, signature: string | undefined, secret: string): boolean {
  if (!signature) return false;
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(rawBody);
  const digest = hmac.digest("hex");
  // Compare in constant-time to prevent timing attacks
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}
