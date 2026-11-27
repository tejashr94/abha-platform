import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
export const SESSION_COOKIE_NAME = "abha_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
function getSessionSecret() {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 16) {
        throw new Error("SESSION_SECRET must be set and at least 16 characters long.");
    }
    return secret;
}
function signPayload(encodedPayload) {
    return createHmac("sha256", getSessionSecret())
        .update(encodedPayload)
        .digest("base64url");
}
export function createSessionToken(userId, role) {
    const payload = {
        userId,
        role,
        exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
    };
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const signature = signPayload(encoded);
    return `${encoded}.${signature}`;
}
export function verifySessionToken(token) {
    if (!token)
        return null;
    const parts = token.split(".");
    if (parts.length !== 2)
        return null;
    const [encoded, providedSig] = parts;
    if (!encoded || !providedSig)
        return null;
    const expectedSig = signPayload(encoded);
    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (providedBuf.length !== expectedBuf.length)
        return null;
    if (!timingSafeEqual(providedBuf, expectedBuf))
        return null;
    try {
        const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
        if (!parsed.userId || !parsed.role || !parsed.exp)
            return null;
        if (parsed.exp < Math.floor(Date.now() / 1000))
            return null;
        return parsed;
    }
    catch {
        return null;
    }
}
export async function createSession(userId, role) {
    const token = createSessionToken(userId, role);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE_SECONDS,
    });
}
export async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
}
export async function destroySession() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
}
export function getRoleHomePath(role) {
    const rolePaths = {
        PATIENT: "/patient",
        DOCTOR: "/doctor",
        PHARMACY: "/pharmacy",
        LAB: "/lab",
        ADMIN: "/admin",
    };
    return rolePaths[role];
}
