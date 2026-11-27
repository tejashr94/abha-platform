import { z } from "zod";
export const patientLoginSchema = z.object({
    abhaNumber: z
        .string()
        .trim()
        .regex(/^\d{14}$/, "ABHA number must be exactly 14 digits."),
    otp: z
        .string()
        .trim()
        .regex(/^\d{6}$/, "OTP must be a 6-digit code."),
});
export const staffLoginSchema = z.object({
    email: z.string().trim().email("Enter a valid institutional email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
});
