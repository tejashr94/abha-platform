import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, jsonFieldErrors, json404, requireSession, } from "@/lib/api-helpers";
import { updateUserSchema, formatZodFieldErrors, } from "@/features/records/schemas";
/**
 * GET /api/admin/users
 * ADMIN lists all users with profiles.
 */
export async function GET(request) {
    const { errorResponse } = await requireSession("user:manage");
    if (errorResponse)
        return errorResponse;
    const { searchParams } = request.nextUrl;
    const role = searchParams.get("role") ?? undefined;
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20")));
    const skip = (page - 1) * limit;
    const where = role ? { role: role } : {};
    const [users, total] = await Promise.all([
        prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                institutionId: true,
                institution: { select: { name: true, type: true } },
                createdAt: true,
                patientProfile: {
                    select: { abhaNumber: true, abhaAddress: true },
                },
                doctorProfile: {
                    select: { registrationNo: true, specialization: true },
                },
            },
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        }),
        prisma.user.count({ where }),
    ]);
    return jsonOk({ users, total, page, limit });
}
/**
 * PATCH /api/admin/users
 * ADMIN updates a user (name, role, institutionId).
 * Body must include { userId: string, ...changes }.
 */
export async function PATCH(request) {
    const { session, errorResponse } = await requireSession("user:manage");
    if (errorResponse)
        return errorResponse;
    let body;
    try {
        body = await request.json();
    }
    catch {
        return jsonError("Invalid JSON body.");
    }
    const { userId, ...rest } = body;
    if (!userId || typeof userId !== "string") {
        return jsonError("userId is required.", 400);
    }
    const parsed = updateUserSchema.safeParse(rest);
    if (!parsed.success) {
        return jsonFieldErrors(formatZodFieldErrors(parsed.error));
    }
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing)
        return json404("User");
    const updated = await prisma.user.update({
        where: { id: userId },
        data: {
            ...(parsed.data.name && { name: parsed.data.name }),
            ...(parsed.data.role && { role: parsed.data.role }),
            ...(parsed.data.institutionId !== undefined && {
                institutionId: parsed.data.institutionId || null,
            }),
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            institutionId: true,
        },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: `ADMIN_UPDATE_USER_${updated.role}`,
        },
    });
    return jsonOk(updated);
}
