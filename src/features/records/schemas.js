import { z } from "zod";
// ─── Shared field validators ────────────────────────────────────────────────
export const abhaNumberField = z
    .string()
    .trim()
    .regex(/^\d{14}$/, "ABHA number must be exactly 14 digits.");
export const dateField = z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format.")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date value.");
export const recordTypeEnum = z.enum(["CONSULTATION", "PRESCRIPTION", "LAB_REPORT"]);
export const consentStatusEnum = z.enum(["PENDING", "APPROVED", "REVOKED"]);
export const institutionTypeEnum = z.enum(["HOSPITAL", "PHARMACY", "LAB"]);
export const roleEnum = z.enum(["PATIENT", "DOCTOR", "PHARMACY", "LAB", "ADMIN"]);
export const genderEnum = z.enum(["Male", "Female", "Other"]);
export const bloodGroupEnum = z.enum([
    "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
]);
// ─── Record schemas ─────────────────────────────────────────────────────────
export const createRecordSchema = z.object({
    patientAbhaNumber: abhaNumberField,
    type: recordTypeEnum,
    title: z.string().trim().min(2, "Title must be at least 2 characters.").max(200),
    summary: z.string().trim().min(5, "Summary must be at least 5 characters.").max(2000),
    fileUrl: z.string().url().optional().or(z.literal("")),
});
export const updateRecordSchema = z.object({
    title: z.string().trim().min(2).max(200).optional(),
    summary: z.string().trim().min(5).max(2000).optional(),
    fileUrl: z.string().url().optional().or(z.literal("")),
});
// ─── Consent schemas ────────────────────────────────────────────────────────
export const requestConsentSchema = z.object({
    patientAbhaNumber: abhaNumberField,
    durationDays: z.coerce
        .number()
        .int()
        .min(1, "Duration must be at least 1 day.")
        .max(365, "Duration cannot exceed 365 days."),
});
export const updateConsentSchema = z.object({
    status: z.enum(["APPROVED", "REVOKED"]),
});
// ─── Dispense schema ────────────────────────────────────────────────────────
export const dispenseSchema = z.object({
    recordId: z.string().trim().min(1, "Record ID is required."),
});
// ─── Lab report upload schema ────────────────────────────────────────────────
export const uploadLabReportSchema = z.object({
    patientAbhaNumber: abhaNumberField,
    title: z.string().trim().min(2, "Title is required.").max(200),
    summary: z.string().trim().min(5, "Summary is required.").max(2000),
});
// ─── Admin schemas ──────────────────────────────────────────────────────────
export const updateUserSchema = z.object({
    name: z.string().trim().min(1).max(100).optional(),
    role: roleEnum.optional(),
    institutionId: z.string().trim().optional().or(z.literal("")),
});
export const createInstitutionSchema = z.object({
    name: z.string().trim().min(2, "Institution name is required.").max(200),
    type: institutionTypeEnum,
    city: z.string().trim().min(2, "City is required.").max(100),
});
// ─── Zod error helper ───────────────────────────────────────────────────────
export function formatZodFieldErrors(error) {
    const fieldErrors = {};
    for (const issue of error.issues) {
        const key = issue.path.join(".") || "_root";
        if (!fieldErrors[key])
            fieldErrors[key] = [];
        fieldErrors[key].push(issue.message);
    }
    return fieldErrors;
}
