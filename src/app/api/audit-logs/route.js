import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonOk, json403, json404, requireSession } from "@/lib/api-helpers";
/**
 * GET /api/audit-logs
 * - ADMIN → all audit logs
 * - PATIENT → audit logs targeting their own profile
 */
export async function GET(request) {
    const { session, errorResponse } = await requireSession();
    if (errorResponse)
        return errorResponse;
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? "30")));
    const skip = (page - 1) * limit;
    if (session.role === Role.ADMIN) {
        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                include: {
                    actor: { select: { name: true, role: true, email: true } },
                    targetPatient: { select: { abhaNumber: true, abhaAddress: true } },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.auditLog.count(),
        ]);
        return jsonOk({ logs, total, page, limit });
    }
    if (session.role === Role.PATIENT) {
        const profile = await prisma.patientProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!profile)
            return json404("Patient profile");
        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                where: { targetPatientId: profile.id },
                include: {
                    actor: { select: { name: true, role: true } },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.auditLog.count({ where: { targetPatientId: profile.id } }),
        ]);
        return jsonOk({ logs, total, page, limit });
    }
    return json403("Only ADMIN and PATIENT roles can view audit logs.");
}
