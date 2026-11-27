import { NextResponse } from "next/server";
import { getRoleHomePath, SESSION_COOKIE_NAME, verifySessionToken, } from "@/lib/session";
const ROLE_ROUTE_PREFIXES = [
    { prefix: "/patient", role: "PATIENT" },
    { prefix: "/doctor", role: "DOCTOR" },
    { prefix: "/pharmacy", role: "PHARMACY" },
    { prefix: "/lab", role: "LAB" },
    { prefix: "/admin", role: "ADMIN" },
];
export function proxy(request) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);
    if (pathname === "/login" && session) {
        return NextResponse.redirect(new URL(getRoleHomePath(session.role), request.url));
    }
    const matchedRoute = ROLE_ROUTE_PREFIXES.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`));
    if (!matchedRoute) {
        return NextResponse.next();
    }
    if (!session) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
    }
    if (session.role !== matchedRoute.role) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
    return NextResponse.next();
}
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
