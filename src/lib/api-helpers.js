import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
export function jsonOk(data, status = 200) {
    return NextResponse.json({ data }, { status });
}
export function jsonCreated(data) {
    return NextResponse.json({ data }, { status: 201 });
}
export function jsonError(error, status = 400) {
    return NextResponse.json({ error }, { status });
}
export function jsonFieldErrors(fieldErrors) {
    return NextResponse.json({ error: "Validation failed.", fieldErrors }, { status: 400 });
}
export function json401() {
    return jsonError("Authentication required.", 401);
}
export function json403(detail) {
    return jsonError(detail ?? "You do not have permission to perform this action.", 403);
}
export function json404(entity = "Resource") {
    return jsonError(`${entity} not found.`, 404);
}
/**
 * Reads the cookie-based session and optionally asserts a required RBAC action.
 * Returns the session or null (and sets the appropriate error response).
 */
export async function requireSession(requiredAction) {
    const session = await getSession();
    if (!session) {
        return { session: null, errorResponse: json401() };
    }
    if (requiredAction && !can(session.role, requiredAction)) {
        return { session: null, errorResponse: json403() };
    }
    return { session, errorResponse: null };
}
