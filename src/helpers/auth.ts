import { fetch } from "undici";

type BearerTokenPayload = {
  sub: string;
  name?: string;
  allowedDocumentNames?: string[];
  editonlyDocumentNames?: string[];
  canCommentDocumentNames?: string[];
  readonlyDocumentNames?: string[];
  expiresAt?: string;
};

export const bearerToken = async (payload: BearerTokenPayload) => {
  const apiUrl = process.env.NEXT_PUBLIC_INK_API_URL;
  const apiSecret = process.env.INK_API_SECRET;

  if (!apiUrl || !apiSecret) {
    throw new Error(
      "Missing NEXT_PUBLIC_INK_API_URL or INK_API_SECRET environment variables",
    );
  }

  if (!payload.expiresAt) {
    // Set expiration time to 100 days from now
    payload.expiresAt = new Date(Date.now() + 100 * 24 * 60 * 60).toISOString();
  }

  // Call the gen-token API endpoint
  const response = await fetch(`${apiUrl}/gen-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiSecret,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to generate token: ${response.status} ${response.statusText}`,
    );
  }

  const token = await response.text();

  return `Bearer ${token}`;
};

export function apiSecret() {
  return process.env.INK_API_SECRET;
}
