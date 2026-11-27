"use server";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSession, destroySession, getRoleHomePath } from "@/lib/session";
import { patientLoginSchema, staffLoginSchema } from "./schemas";
import { logger } from "@/lib/logger";

const MOCK_PATIENT_OTP = "123456";

// Rate-limiting / attempt-limiting sliding window store
const loginAttempts = new Map(); // key -> { count, expiresAt }
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

function checkRateLimit(key) {
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (record) {
    if (now < record.expiresAt) {
      if (record.count >= MAX_ATTEMPTS) {
        const remainingMinutes = Math.ceil((record.expiresAt - now) / 60000);
        return `Too many failed attempts. Locked out for ${remainingMinutes} more minute(s).`;
      }
    } else {
      loginAttempts.delete(key);
    }
  }
  return null;
}

function recordFailedAttempt(key) {
  const now = Date.now();
  const record = loginAttempts.get(key) || { count: 0, expiresAt: now + LOCKOUT_MS };
  record.count += 1;
  record.expiresAt = now + LOCKOUT_MS;
  loginAttempts.set(key, record);
}

function clearAttempts(key) {
  loginAttempts.delete(key);
}

export async function loginPatientAction(_prevState, formData) {
    const parsed = patientLoginSchema.safeParse({
        abhaNumber: formData.get("abhaNumber"),
        otp: formData.get("otp"),
    });
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message ?? "Invalid ABHA credentials." };
    }
    const { abhaNumber, otp } = parsed.data;

    const rateLimitError = checkRateLimit(`patient_${abhaNumber}`);
    if (rateLimitError) {
        logger.warn("Rate limit exceeded for patient ABHA login", { abhaNumber });
        return { error: rateLimitError };
    }

    if (otp !== MOCK_PATIENT_OTP) {
        recordFailedAttempt(`patient_${abhaNumber}`);
        logger.warn("Invalid OTP entered for ABHA number", { abhaNumber });
        return { error: "Invalid OTP. Use mock OTP 123456 for demo accounts." };
    }
    const patient = await prisma.patientProfile.findUnique({
        where: { abhaNumber },
        include: { user: true },
    });
    if (!patient || patient.user.role !== Role.PATIENT) {
        recordFailedAttempt(`patient_${abhaNumber}`);
        return { error: "No patient found with that 14-digit ABHA number." };
    }

    clearAttempts(`patient_${abhaNumber}`);
    await createSession(patient.user.id, patient.user.role);
    logger.info("Patient authenticated successfully via ABHA", { userId: patient.user.id, abhaNumber });

    await prisma.auditLog.create({
        data: {
            actorId: patient.user.id,
            action: "PATIENT_ABHA_LOGIN",
            targetPatientId: patient.id,
        },
    });
    redirect(getRoleHomePath(patient.user.role));
}

export async function loginStaffAction(_prevState, formData) {
    const parsed = staffLoginSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message ?? "Invalid login details." };
    }
    const { email, password } = parsed.data;
    const rateLimitKey = `staff_${email.toLowerCase()}`;

    const rateLimitError = checkRateLimit(rateLimitKey);
    if (rateLimitError) {
        logger.warn("Rate limit exceeded for staff login", { email });
        return { error: rateLimitError };
    }

    const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
    });
    if (!user || user.role === Role.PATIENT || !user.passwordHash) {
        recordFailedAttempt(rateLimitKey);
        return { error: "Invalid staff email or password." };
    }
    const isValid = verifyPassword(password, user.passwordHash);
    if (!isValid) {
        recordFailedAttempt(rateLimitKey);
        logger.warn("Failed staff login password verification", { email, role: user.role });
        return { error: "Invalid staff email or password." };
    }

    clearAttempts(rateLimitKey);
    await createSession(user.id, user.role);
    logger.info("Staff user authenticated", { userId: user.id, role: user.role });

    await prisma.auditLog.create({
        data: {
            actorId: user.id,
            action: `STAFF_LOGIN_${user.role}`,
        },
    });
    redirect(getRoleHomePath(user.role));
}
export async function logoutAction() {
    await destroySession();
    redirect("/login");
}
