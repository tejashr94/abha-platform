import { ConsentStatus, RecordType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { jsonOk, jsonCreated, jsonError, jsonFieldErrors, json403, json404, requireSession, } from "@/lib/api-helpers";
import { createRecordSchema, formatZodFieldErrors, } from "@/features/records/schemas";
/**
 * GET /api/records
 * - PATIENT → own records
 * - DOCTOR  → records of patients with APPROVED consent
 * - PHARMACY → PRESCRIPTION records of consented patients
 * - ADMIN   → all records
 */
export async function GET(request) {
    const { session, errorResponse } = await requireSession();
    if (errorResponse)
        return errorResponse;
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20")));
    const skip = (page - 1) * limit;
    if (session.role === "PATIENT") {
        const profile = await prisma.patientProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!profile)
            return json404("Patient profile");
        const [records, total] = await Promise.all([
            prisma.healthRecord.findMany({
                where: { patientId: profile.id },
                include: {
                    institution: true,
                    createdBy: { select: { name: true, role: true } },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.healthRecord.count({ where: { patientId: profile.id } }),
        ]);
        return jsonOk({ records, total, page, limit });
    }
    if (session.role === "DOCTOR") {
        const doctorProfile = await prisma.doctorProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!doctorProfile)
            return json404("Doctor profile");
        const consentedPatientIds = (await prisma.consent.findMany({
            where: {
                doctorId: doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: { gt: new Date() },
            },
            select: { patientId: true },
        })).map((c) => c.patientId);
        const [records, total] = await Promise.all([
            prisma.healthRecord.findMany({
                where: { patientId: { in: consentedPatientIds } },
                include: {
                    patient: { include: { user: { select: { name: true } } } },
                    institution: true,
                    createdBy: { select: { name: true, role: true } },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.healthRecord.count({
                where: { patientId: { in: consentedPatientIds } },
            }),
        ]);
        // Audit log for every consented patient viewed
        const uniquePatientIds = [...new Set(records.map((r) => r.patientId))];
        if (uniquePatientIds.length > 0) {
            await prisma.auditLog.createMany({
                data: uniquePatientIds.map((pid) => ({
                    actorId: session.userId,
                    action: "DOCTOR_LIST_PATIENT_RECORDS",
                    targetPatientId: pid,
                })),
            });
        }
        return jsonOk({ records, total, page, limit });
    }
    if (session.role === "PHARMACY") {
        // Pharmacy can view PRESCRIPTION records (they have record:read:consented)
        const [records, total] = await Promise.all([
            prisma.healthRecord.findMany({
                where: { type: RecordType.PRESCRIPTION },
                include: {
                    patient: { include: { user: { select: { name: true } } } },
                    institution: true,
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.healthRecord.count({
                where: { type: RecordType.PRESCRIPTION },
            }),
        ]);
        return jsonOk({ records, total, page, limit });
    }
    if (session.role === "ADMIN") {
        if (!can(session.role, "record:read:all"))
            return json403();
        const [records, total] = await Promise.all([
            prisma.healthRecord.findMany({
                include: {
                    patient: { include: { user: { select: { name: true } } } },
                    institution: true,
                    createdBy: { select: { name: true, role: true } },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.healthRecord.count(),
        ]);
        return jsonOk({ records, total, page, limit });
    }
    return json403();
}
/**
 * POST /api/records
 * - DOCTOR  → CONSULTATION, PRESCRIPTION
 * - PHARMACY → PRESCRIPTION
 * - LAB     → LAB_REPORT
 */
export async function POST(request) {
    const { session, errorResponse } = await requireSession();
    if (errorResponse)
        return errorResponse;
    let body;
    try {
        body = await request.json();
    }
    catch {
        return jsonError("Invalid JSON body.");
    }
    const parsed = createRecordSchema.safeParse(body);
    if (!parsed.success) {
        return jsonFieldErrors(formatZodFieldErrors(parsed.error));
    }
    const { patientAbhaNumber, type, title, summary, fileUrl } = parsed.data;
    // Check role permission for specific record type
    const typeActionMap = {
        CONSULTATION: "record:create:consultation",
        PRESCRIPTION: "record:create:prescription",
        LAB_REPORT: "record:create:lab_report",
    };
    const requiredAction = typeActionMap[type];
    if (!requiredAction || !can(session.role, requiredAction)) {
        return json403(`Your role cannot create ${type} records.`);
    }
    // Lookup patient
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber: patientAbhaNumber },
    });
    if (!patient)
        return json404("Patient with that ABHA number");
    // For doctors, check consent
    if (session.role === "DOCTOR") {
        const doctorProfile = await prisma.doctorProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!doctorProfile)
            return json404("Doctor profile");
        const consent = await prisma.consent.findFirst({
            where: {
                patientId: patient.id,
                doctorId: doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: { gt: new Date() },
            },
        });
        if (!consent) {
            return json403("No active consent from this patient.");
        }
    }
    // Resolve institution from creator
    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { institutionId: true },
    });
    if (!user?.institutionId) {
        return jsonError("Your account is not linked to an institution.", 400);
    }
    const record = await prisma.healthRecord.create({
        data: {
            patientId: patient.id,
            institutionId: user.institutionId,
            createdById: session.userId,
            type: type,
            title,
            summary,
            fileUrl: fileUrl || null,
        },
        include: {
            institution: true,
            patient: { select: { abhaNumber: true } },
        },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: `RECORD_CREATE_${type}`,
            targetPatientId: patient.id,
        },
    });
    return jsonCreated(record);
}
