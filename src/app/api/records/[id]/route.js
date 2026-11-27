import { ConsentStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { jsonOk, jsonError, jsonFieldErrors, json403, json404, requireSession, } from "@/lib/api-helpers";
import { updateRecordSchema, formatZodFieldErrors, } from "@/features/records/schemas";
/**
 * GET /api/records/[id]
 */
export async function GET(_request, context) {
    const { session, errorResponse } = await requireSession();
    if (errorResponse)
        return errorResponse;
    const { id } = await context.params;
    const record = await prisma.healthRecord.findUnique({
        where: { id },
        include: {
            patient: { include: { user: { select: { name: true } } } },
            institution: true,
            createdBy: { select: { id: true, name: true, role: true } },
        },
    });
    if (!record)
        return json404("Health record");
    // PATIENT: only own records
    if (session.role === Role.PATIENT) {
        const profile = await prisma.patientProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!profile || record.patientId !== profile.id)
            return json403();
    }
    // DOCTOR: consent-gated
    else if (session.role === Role.DOCTOR) {
        const doctorProfile = await prisma.doctorProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!doctorProfile)
            return json404("Doctor profile");
        const consent = await prisma.consent.findFirst({
            where: {
                patientId: record.patientId,
                doctorId: doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: { gt: new Date() },
            },
        });
        if (!consent)
            return json403("No active consent for this patient.");
        await prisma.auditLog.create({
            data: {
                actorId: session.userId,
                action: "DOCTOR_VIEW_RECORD",
                targetPatientId: record.patientId,
            },
        });
    }
    // PHARMACY: only prescription records
    else if (session.role === Role.PHARMACY) {
        if (record.type !== "PRESCRIPTION")
            return json403("Pharmacy can only view prescriptions.");
        await prisma.auditLog.create({
            data: {
                actorId: session.userId,
                action: "PHARMACY_VIEW_PRESCRIPTION",
                targetPatientId: record.patientId,
            },
        });
    }
    // LAB: only lab reports they created
    else if (session.role === Role.LAB) {
        if (record.createdBy.id !== session.userId)
            return json403("Lab users can only view their own reports.");
        await prisma.auditLog.create({
            data: {
                actorId: session.userId,
                action: "LAB_VIEW_REPORT",
                targetPatientId: record.patientId,
            },
        });
    }
    // ADMIN: full access
    else if (session.role === Role.ADMIN) {
        if (!can(session.role, "record:read:all"))
            return json403();
    }
    else {
        return json403();
    }
    return jsonOk(record);
}
/**
 * PUT /api/records/[id]
 * Only the creator (DOCTOR) can update their own records.
 */
export async function PUT(request, context) {
    const { session, errorResponse } = await requireSession("record:update:own");
    if (errorResponse)
        return errorResponse;
    const { id } = await context.params;
    let body;
    try {
        body = await request.json();
    }
    catch {
        return jsonError("Invalid JSON body.");
    }
    const parsed = updateRecordSchema.safeParse(body);
    if (!parsed.success) {
        return jsonFieldErrors(formatZodFieldErrors(parsed.error));
    }
    const record = await prisma.healthRecord.findUnique({
        where: { id },
        select: { createdById: true, patientId: true },
    });
    if (!record)
        return json404("Health record");
    if (record.createdById !== session.userId) {
        return json403("You can only update records you created.");
    }
    const updated = await prisma.healthRecord.update({
        where: { id },
        data: {
            ...(parsed.data.title && { title: parsed.data.title }),
            ...(parsed.data.summary && { summary: parsed.data.summary }),
            ...(parsed.data.fileUrl !== undefined && {
                fileUrl: parsed.data.fileUrl || null,
            }),
        },
        include: { institution: true },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "RECORD_UPDATE",
            targetPatientId: record.patientId,
        },
    });
    return jsonOk(updated);
}
/**
 * DELETE /api/records/[id]
 * Only the creator (DOCTOR) can delete their own records.
 */
export async function DELETE(_request, context) {
    const { session, errorResponse } = await requireSession("record:delete:own");
    if (errorResponse)
        return errorResponse;
    const { id } = await context.params;
    const record = await prisma.healthRecord.findUnique({
        where: { id },
        select: { createdById: true, patientId: true },
    });
    if (!record)
        return json404("Health record");
    if (record.createdById !== session.userId) {
        return json403("You can only delete records you created.");
    }
    await prisma.healthRecord.delete({ where: { id } });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "RECORD_DELETE",
            targetPatientId: record.patientId,
        },
    });
    return jsonOk({ deleted: true, id });
}
