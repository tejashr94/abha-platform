"use server";
import { revalidatePath } from "next/cache";
import { ConsentStatus, RecordType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { createRecordSchema, uploadLabReportSchema, dispenseSchema, formatZodFieldErrors, } from "./schemas";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
// ─── Create Record (Doctor/Pharmacy) ─────────────────────────────────────────
export async function createRecordAction(_prevState, formData) {
    const session = await getSession();
    if (!session)
        return { error: "Authentication required." };
    const type = formData.get("type");
    const typeActionMap = {
        CONSULTATION: "record:create:consultation",
        PRESCRIPTION: "record:create:prescription",
        LAB_REPORT: "record:create:lab_report",
    };
    const requiredAction = typeActionMap[type];
    if (!requiredAction || !can(session.role, requiredAction)) {
        return { error: `Your role cannot create ${type ?? "unknown"} records.` };
    }
    const parsed = createRecordSchema.safeParse({
        patientAbhaNumber: formData.get("patientAbhaNumber"),
        type: formData.get("type"),
        title: formData.get("title"),
        summary: formData.get("summary"),
        fileUrl: formData.get("fileUrl") || undefined,
    });
    if (!parsed.success) {
        return { fieldErrors: formatZodFieldErrors(parsed.error) };
    }
    const { patientAbhaNumber, title, summary, fileUrl } = parsed.data;
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber: patientAbhaNumber },
    });
    if (!patient)
        return { error: "No patient found with that ABHA number." };
    // Doctors must have consent
    if (session.role === "DOCTOR") {
        const doctorProfile = await prisma.doctorProfile.findUnique({
            where: { userId: session.userId },
        });
        if (!doctorProfile)
            return { error: "Doctor profile not found." };
        const consent = await prisma.consent.findFirst({
            where: {
                patientId: patient.id,
                doctorId: doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: { gt: new Date() },
            },
        });
        if (!consent)
            return { error: "No active consent from this patient." };
    }
    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { institutionId: true },
    });
    if (!user?.institutionId)
        return { error: "Your account is not linked to an institution." };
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
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: `RECORD_CREATE_${type}`,
            targetPatientId: patient.id,
        },
    });
    revalidatePath("/doctor");
    revalidatePath("/pharmacy");
    revalidatePath("/patient");
    return { success: true, data: { id: record.id } };
}
// ─── Upload Lab Report (LAB role with file upload) ───────────────────────────
const ALLOWED_FILE_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export async function uploadLabReportAction(_prevState, formData) {
    const session = await getSession();
    if (!session)
        return { error: "Authentication required." };
    if (!can(session.role, "record:create:lab_report")) {
        return { error: "Your role cannot upload lab reports." };
    }
    const parsed = uploadLabReportSchema.safeParse({
        patientAbhaNumber: formData.get("patientAbhaNumber"),
        title: formData.get("title"),
        summary: formData.get("summary"),
    });
    if (!parsed.success) {
        return { fieldErrors: formatZodFieldErrors(parsed.error) };
    }
    const file = formData.get("file");
    if (!file || !(file instanceof File) || file.size === 0) {
        return { fieldErrors: { file: ["A lab report file is required."] } };
    }
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        return {
            fieldErrors: {
                file: [`File type "${file.type}" is not allowed. Accepted: PDF, JPEG, PNG, WebP.`],
            },
        };
    }
    if (file.size > MAX_FILE_SIZE) {
        return { fieldErrors: { file: ["File must be under 5 MB."] } };
    }
    const { patientAbhaNumber, title, summary } = parsed.data;
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber: patientAbhaNumber },
    });
    if (!patient)
        return { error: "No patient found with that ABHA number." };
    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { institutionId: true },
    });
    if (!user?.institutionId)
        return { error: "Your account is not linked to an institution." };
    // Save file to public/uploads
    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const timestamp = Date.now();
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileName = `${timestamp}_${safeFileName}`;
    const filePath = join(uploadDir, fileName);
    const bytes = new Uint8Array(await file.arrayBuffer());
    await writeFile(filePath, bytes);
    const fileUrl = `/uploads/${fileName}`;
    const record = await prisma.healthRecord.create({
        data: {
            patientId: patient.id,
            institutionId: user.institutionId,
            createdById: session.userId,
            type: RecordType.LAB_REPORT,
            title,
            summary,
            fileUrl,
        },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "LAB_REPORT_UPLOADED",
            targetPatientId: patient.id,
        },
    });
    revalidatePath("/lab");
    revalidatePath("/patient");
    return { success: true, data: { id: record.id, fileUrl } };
}
// ─── Dispense Medicine (PHARMACY role) ────────────────────────────────────────
export async function dispenseMedicineAction(_prevState, formData) {
    const session = await getSession();
    if (!session)
        return { error: "Authentication required." };
    if (!can(session.role, "record:dispense")) {
        return { error: "Your role cannot dispense prescriptions." };
    }
    const parsed = dispenseSchema.safeParse({
        recordId: formData.get("recordId"),
    });
    if (!parsed.success) {
        return { fieldErrors: formatZodFieldErrors(parsed.error) };
    }
    const record = await prisma.healthRecord.findUnique({
        where: { id: parsed.data.recordId },
        select: { id: true, type: true, dispensedAt: true, patientId: true },
    });
    if (!record)
        return { error: "Health record not found." };
    if (record.type !== RecordType.PRESCRIPTION) {
        return { error: "Only PRESCRIPTION records can be dispensed." };
    }
    if (record.dispensedAt) {
        return { error: "This prescription has already been dispensed." };
    }
    await prisma.healthRecord.update({
        where: { id: record.id },
        data: {
            dispensedAt: new Date(),
            dispensedById: session.userId,
        },
    });
    await prisma.auditLog.create({
        data: {
            actorId: session.userId,
            action: "PRESCRIPTION_DISPENSED",
            targetPatientId: record.patientId,
        },
    });
    revalidatePath("/pharmacy");
    revalidatePath("/patient");
    return { success: true, data: { dispensedRecordId: record.id } };
}
