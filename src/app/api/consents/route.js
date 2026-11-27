import { ConsentStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonCreated, jsonError, jsonFieldErrors, json403, json404, requireSession, } from "@/lib/api-helpers";
import { requestConsentSchema, formatZodFieldErrors, } from "@/features/records/schemas";
/**
 * GET /api/consents
 * - PATIENT → own consents
 * - DOCTOR  → consents where they are the doctor
 * - ADMIN   → all consents
 */
export async function GET() {
    const { session, errorResponse } = await requireSession();
    if (errorResponse)
        return errorResponse;
    if (session.role === Role.PATIENT) {
        const profile = await prisma.patientProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!profile)
            return json404("Patient profile");
        const consents = await prisma.consent.findMany({
            where: { patientId: profile.id },
            include: {
                doctor: {
                    include: {
                        user: { select: { name: true } },
                        institution: { select: { name: true, city: true } },
                    },
                },
            },
            orderBy: { updatedAt: "desc" },
        });
        return jsonOk(consents);
    }
    if (session.role === Role.DOCTOR) {
        const doctorProfile = await prisma.doctorProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!doctorProfile)
            return json404("Doctor profile");
        const consents = await prisma.consent.findMany({
            where: { doctorId: doctorProfile.id },
            include: {
                patient: { include: { user: { select: { name: true } } } },
            },
            orderBy: { updatedAt: "desc" },
        });
        return jsonOk(consents);
    }
    if (session.role === Role.ADMIN) {
        const consents = await prisma.consent.findMany({
            include: {
                patient: { include: { user: { select: { name: true } } } },
                doctor: { include: { user: { select: { name: true } } } },
            },
            orderBy: { updatedAt: "desc" },
        });
        return jsonOk(consents);
    }
    return json403();
}
/**
 * POST /api/consents
 * DOCTOR requests consent from a patient.
 */
export async function POST(request) {
    const { session, errorResponse } = await requireSession("consent:request");
    if (errorResponse)
        return errorResponse;
    let body;
    try {
        body = await request.json();
    }
    catch {
        return jsonError("Invalid JSON body.");
    }
    const parsed = requestConsentSchema.safeParse(body);
    if (!parsed.success) {
        return jsonFieldErrors(formatZodFieldErrors(parsed.error));
    }
    const { patientAbhaNumber, durationDays } = parsed.data;
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber: patientAbhaNumber },
    });
    if (!patient)
        return json404("Patient with that ABHA number");
    const doctorProfile = await prisma.doctorProfile.findUnique({
        where: { userId: session.userId },
    });
    if (!doctorProfile)
        return json404("Doctor profile");
    // Check for existing consent
    const existing = await prisma.consent.findUnique({
        where: {
            patientId_doctorId: {
                patientId: patient.id,
                doctorId: doctorProfile.id,
            },
        },
    });
    if (existing && existing.status === ConsentStatus.APPROVED && existing.expiresAt > new Date()) {
        return jsonError("An active consent already exists with this patient.", 400);
    }
    const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    const consent = existing
        ? await prisma.consent.update({
            where: { id: existing.id },
            data: { status: ConsentStatus.PENDING, expiresAt },
        })
        : await prisma.consent.create({
            data: {
                patientId: patient.id,
                doctorId: doctorProfile.id,
                status: ConsentStatus.PENDING,
                expiresAt,
            },
        });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "CONSENT_REQUESTED",
            targetPatientId: patient.id,
        },
    });
    return jsonCreated(consent);
}
