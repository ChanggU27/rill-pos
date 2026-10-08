import "server-only";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";
import { z } from "zod";

const SessionSchema = z.object({
  userId: z.string().min(1),
  username: z.string().min(1),
  name: z.string(),
  iat: z.number().optional(),
  exp: z.number().optional(),
});

export type SessionPayload = z.infer<typeof SessionSchema>;

const COOKIE_NAME = "rill_session";

// jose expects the secret to be a Uint8Array, not a standard string
function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured in environment variables.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(
  payload: Omit<SessionPayload, "iat" | "exp">,
  durationSeconds: number
): Promise<string> {
  const secret = getSecretKey();

  return await new SignJWT(payload as unknown as JWTPayload)
    .setProtectedHeader({ alg: "HS256" }) // Standard symmetric HMAC-SHA256
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + durationSeconds)
    .sign(secret);
}

export async function verifySession(
  token: string
): Promise<SessionPayload | null> {
  try {
    const secret = getSecretKey();

    // 1. Verify signature and expiration, strictly pinning the HS256 algorithm
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    // 2. Validate payload shape at runtime with Zod
    const parsed = SessionSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    // Expired or tampered tokens are expected control flow: fail gracefully
    return null;
  }
}

export async function createSessionCookie(
  user: { id: string; username: string; name: string },
  rememberMe: boolean = true
) {
  const durationSeconds = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;

  const token = await signSession(
    {
      userId: user.id,
      username: user.username,
      name: user.name,
    },
    durationSeconds
  );

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: durationSeconds,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  return await verifySession(token);
}

export async function destroySessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
