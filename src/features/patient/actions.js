"use server";
import { revalidatePath } from "next/cache";
import { ConsentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { requestConsentSchema, formatZodFieldErrors, } from "@/features/records/schemas";
// ─── Request Consent (DOCTOR) ────────────────────────────────────────────────
export async function requestConsentAction(_prevState, formData) {
    const session = await getSession();
    if (!session)
        return { error: "Authentication required." };
    if (!can(session.role, "consent:request")) {
        return { error: "Your role cannot request consents." };
    }
    const parsed = requestConsentSchema.safeParse({
        patientAbhaNumber: formData.get("patientAbhaNumber"),
        durationDays: Number(formData.get("durationDays")),
    });
    if (!parsed.success) {
        return { fieldErrors: formatZodFieldErrors(parsed.error) };
    }
    const { patientAbhaNumber, durationDays } = parsed.data;
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber: patientAbhaNumber },
    });
    if (!patient)
        return { error: "No patient found with that ABHA number." };
    const doctorProfile = await prisma.doctorProfile.findUnique({
        where: { userId: session.userId },
    });
    if (!doctorProfile)
        return { error: "Doctor profile not found." };
    const existing = await prisma.consent.findUnique({
        where: {
            patientId_doctorId: {
                patientId: patient.id,
                doctorId: doctorProfile.id,
            },
        },
    });
    if (existing &&
        existing.status === ConsentStatus.APPROVED &&
        existing.expiresAt > new Date()) {
        return { error: "An active consent already exists with this patient." };
    }
    const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    if (existing) {
        await prisma.consent.update({
            where: { id: existing.id },
            data: { status: ConsentStatus.PENDING, expiresAt },
        });
    }
    else {
        await prisma.consent.create({
            data: {
                patientId: patient.id,
                doctorId: doctorProfile.id,
                status: ConsentStatus.PENDING,
                expiresAt,
            },
        });
    }
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "CONSENT_REQUESTED",
            targetPatientId: patient.id,
        },
    });
    revalidatePath("/doctor");
    revalidatePath("/patient");
    return { success: true };
}
// ─── Approve Consent (PATIENT) ───────────────────────────────────────────────
export async function approveConsentAction(_prevState, formData) {
    const session = await getSession();
    if (!session)
        return { error: "Authentication required." };
    if (!can(session.role, "consent:manage:own")) {
        return { error: "Your role cannot manage consents." };
    }
    const consentId = formData.get("consentId");
    if (!consentId)
        return { error: "Consent ID is required." };
    const consent = await prisma.consent.findUnique({
        where: { id: consentId },
        include: { patient: { select: { userId: true } } },
    });
    if (!consent)
        return { error: "Consent not found." };
    if (consent.patient.userId !== session.userId) {
        return { error: "You can only approve your own consents." };
    }
    if (consent.status !== ConsentStatus.PENDING) {
        return { error: `Cannot approve a consent with status "${consent.status}".` };
    }
    await prisma.consent.update({
        where: { id: consentId },
        data: { status: ConsentStatus.APPROVED },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "CONSENT_APPROVED",
            targetPatientId: consent.patientId,
        },
    });
    revalidatePath("/patient");
    revalidatePath("/doctor");
    return { success: true };
}
// ─── Revoke Consent (PATIENT) ────────────────────────────────────────────────
export async function revokeConsentAction(_prevState, formData) {
    const session = await getSession();
    if (!session)
        return { error: "Authentication required." };
    if (!can(session.role, "consent:manage:own")) {
        return { error: "Your role cannot manage consents." };
    }
    const consentId = formData.get("consentId");
    if (!consentId)
        return { error: "Consent ID is required." };
    const consent = await prisma.consent.findUnique({
        where: { id: consentId },
        include: { patient: { select: { userId: true } } },
    });
    if (!consent)
        return { error: "Consent not found." };
    if (consent.patient.userId !== session.userId) {
        return { error: "You can only revoke your own consents." };
    }
    if (consent.status === ConsentStatus.REVOKED) {
        return { error: "This consent is already revoked." };
    }
    await prisma.consent.update({
        where: { id: consentId },
        data: { status: ConsentStatus.REVOKED },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "CONSENT_REVOKED",
            targetPatientId: consent.patientId,
        },
    });
    revalidatePath("/patient");
    revalidatePath("/doctor");
    return { success: true };
}
