"use server";
// Re-export requestConsentAction from patient actions for the doctor form
// (the doctor UI calls this directly)
export { requestConsentAction } from "@/features/patient/actions";
