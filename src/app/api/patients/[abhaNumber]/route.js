import { ConsentStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonOk, json404, requireSession, } from "@/lib/api-helpers";
/**
 * GET /api/patients/[abhaNumber]
 * Doctor/Pharmacy/Lab/Admin lookup of a patient by ABHA number.
 * For DOCTOR and PHARMACY, records are returned only if an APPROVED consent exists.
 */
export async function GET(_request, context) {
    const { session, errorResponse } = await requireSession("patient:lookup");
    if (errorResponse)
        return errorResponse;
    const { abhaNumber } = await context.params;
    if (!/^\d{14}$/.test(abhaNumber)) {
        return json404("Patient (invalid ABHA format)");
    }
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber },
        include: { user: { select: { name: true, role: true } } },
    });
    if (!patient)
        return json404("Patient with that ABHA number");
    // Build base response
    const baseData = {
        id: patient.id,
        abhaNumber: patient.abhaNumber,
        abhaAddress: patient.abhaAddress,
        name: patient.user.name,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        dob: patient.dob.toISOString().slice(0, 10),
    };
    // For doctor: check consent, then include consented records
    if (session.role === Role.DOCTOR) {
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
            await prisma.auditLog.create({
                data: {
                    actorId: session.userId,
                    action: "DOCTOR_PATIENT_LOOKUP_NO_CONSENT",
                    targetPatientId: patient.id,
                },
            });
            return jsonOk({
                ...baseData,
                consentStatus: "NONE",
                records: [],
                message: "No active consent. Request consent to view health records.",
            });
        }
        const records = await prisma.healthRecord.findMany({
            where: { patientId: patient.id },
            include: {
                institution: true,
                createdBy: { select: { name: true, role: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        await prisma.auditLog.create({
            data: {
                actorId: session.userId,
                action: "DOCTOR_PATIENT_LOOKUP",
                targetPatientId: patient.id,
            },
        });
        return jsonOk({
            ...baseData,
            consentStatus: "APPROVED",
            consentExpiresAt: consent.expiresAt.toISOString(),
            records,
        });
    }
    // For pharmacy: show prescription records only
    if (session.role === Role.PHARMACY) {
        const records = await prisma.healthRecord.findMany({
            where: { patientId: patient.id, type: "PRESCRIPTION" },
            include: { institution: true },
            orderBy: { createdAt: "desc" },
        });
        await prisma.auditLog.create({
            data: {
                actorId: session.userId,
                action: "PHARMACY_PATIENT_LOOKUP",
                targetPatientId: patient.id,
            },
        });
        return jsonOk({ ...baseData, prescriptions: records });
    }
    // LAB / ADMIN: return patient info only (no records for lab lookup)
    if (session.role === Role.LAB) {
        await prisma.auditLog.create({
            data: {
                actorId: session.userId,
                action: "LAB_PATIENT_LOOKUP",
                targetPatientId: patient.id,
            },
        });
    }
    return jsonOk(baseData);
}
