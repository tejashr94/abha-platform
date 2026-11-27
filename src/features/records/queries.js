import { ConsentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
/**
 * Fetches health records for a specific patient on behalf of a doctor.
 * Enforces RBAC (`record:read:consented`) AND verifies that an APPROVED,
 * unexpired Consent exists between the doctor and the patient.
 */
export async function getConsentedPatientRecords(actorUserId, actorRole, patientProfileId) {
    assertCan(actorRole, "record:read:consented");
    const doctorProfile = await prisma.doctorProfile.findUnique({
        where: { userId: actorUserId },
    });
    if (!doctorProfile) {
        throw new Error("Doctor profile not found.");
    }
    const activeConsent = await prisma.consent.findFirst({
        where: {
            patientId: patientProfileId,
            doctorId: doctorProfile.id,
            status: ConsentStatus.APPROVED,
            expiresAt: { gt: new Date() },
        },
    });
    if (!activeConsent) {
        return {
            authorized: false,
            records: [],
            reason: "No active, unexpired patient consent found.",
        };
    }
    const records = await prisma.healthRecord.findMany({
        where: { patientId: patientProfileId },
        include: {
            institution: true,
            createdBy: { select: { name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
    });
    return {
        authorized: true,
        records,
        consentExpiresAt: activeConsent.expiresAt,
    };
}
