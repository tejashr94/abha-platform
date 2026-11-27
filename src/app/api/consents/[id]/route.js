import { ConsentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, jsonFieldErrors, json403, json404, requireSession, } from "@/lib/api-helpers";
import { updateConsentSchema, formatZodFieldErrors, } from "@/features/records/schemas";
/**
 * PATCH /api/consents/[id]
 * PATIENT approves or revokes a consent.
 */
export async function PATCH(request, context) {
    const { session, errorResponse } = await requireSession("consent:manage:own");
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
    const parsed = updateConsentSchema.safeParse(body);
    if (!parsed.success) {
        return jsonFieldErrors(formatZodFieldErrors(parsed.error));
    }
    const consent = await prisma.consent.findUnique({
        where: { id },
        include: {
            patient: { select: { userId: true } },
            doctor: { include: { user: { select: { name: true } } } },
        },
    });
    if (!consent)
        return json404("Consent");
    // Only the patient who owns the consent can approve/revoke it
    if (consent.patient.userId !== session.userId) {
        return json403("You can only manage your own consents.");
    }
    const { status } = parsed.data;
    // Cannot approve an already-revoked consent without a new request
    if (status === "APPROVED" && consent.status === ConsentStatus.REVOKED) {
        return jsonError("Cannot re-approve a revoked consent. The doctor must request a new consent.", 400);
    }
    const updated = await prisma.consent.update({
        where: { id },
        data: { status: status },
        include: {
            doctor: { include: { user: { select: { name: true } } } },
        },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: `CONSENT_${status}`,
            targetPatientId: consent.patientId,
        },
    });
    return jsonOk(updated);
}
