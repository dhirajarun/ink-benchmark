import {BASE_API_URL, API_SECRET} from "./constants.js"
import {fetch} from "undici"

export const generateToken = async (payload) => {
  if (!BASE_API_URL || !API_SECRET) {
    throw new Error(
      "Missing NEXT_PUBLIC_INK_API_URL or INK_API_SECRET environment variables",
    );
  }

  if (!payload.expiresAt) {
    // Set expiration time to 100 days from now
    payload.expiresAt = new Date(Date.now() + 100 * 24 * 60 * 60).toISOString();
  }

  // Call the gen-token API endpoint
  const response = fetch(`${BASE_API_URL}/gen-token`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: API_SECRET,
    },
    body: JSON.stringify(payload)
  });

  if (response.status !== 200) {
    throw new Error(
      `Failed to generate token: ${response.status} ${response.status_text}`,
    );
  }

  const token = response.body.toString();

  return token;
};

export const bearerToken =  (payload) => {
  return `Bearer ${generateToken(payload)}`
}


export function apiSecret() {
  return __ENV.INK_API_SECRET;
}
