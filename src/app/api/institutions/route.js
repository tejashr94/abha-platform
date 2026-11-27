import { prisma } from "@/lib/prisma";
import { jsonOk, jsonCreated, jsonError, jsonFieldErrors, requireSession } from "@/lib/api-helpers";
import { createInstitutionSchema, formatZodFieldErrors } from "@/features/records/schemas";

/**
 * GET /api/institutions
 * Any authenticated user can list participating institutions.
 */
export async function GET() {
    const { errorResponse } = await requireSession();
    if (errorResponse)
        return errorResponse;
    const institutions = await prisma.institution.findMany({
        include: {
            _count: {
                select: { doctors: true, staff: true, records: true },
            },
        },
        orderBy: { name: "asc" },
    });
    return jsonOk(institutions);
}

/**
 * POST /api/institutions
 * ADMIN registers a new participating institution.
 */
export async function POST(request) {
    const { session, errorResponse } = await requireSession("institution:manage");
    if (errorResponse)
        return errorResponse;

    let body;
    try {
        body = await request.json();
    } catch {
        return jsonError("Invalid JSON body.");
    }

    const parsed = createInstitutionSchema.safeParse(body);
    if (!parsed.success) {
        return jsonFieldErrors(formatZodFieldErrors(parsed.error));
    }

    const { name, type, city } = parsed.data;

    const institution = await prisma.institution.create({
        data: { name, type, city },
        include: {
            _count: {
                select: { doctors: true, staff: true, records: true },
            },
        },
    });

    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: `ADMIN_REGISTER_INSTITUTION_${type}`,
        },
    });

    return jsonCreated(institution);
}
