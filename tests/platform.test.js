import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { can } from "../src/lib/rbac.js";
import {
  abhaNumberField,
  createRecordSchema,
  requestConsentSchema,
  updateConsentSchema,
} from "../src/features/records/schemas.js";

describe("1. Role-Based Access Control (RBAC) Unit Tests", () => {
  test("PATIENT permissions: can read own records and manage own consents only", () => {
    assert.equal(can("PATIENT", "record:read:own"), true);
    assert.equal(can("PATIENT", "consent:manage:own"), true);
    assert.equal(can("PATIENT", "record:read:all"), false);
    assert.equal(can("PATIENT", "record:create:consultation"), false);
    assert.equal(can("PATIENT", "institution:manage"), false);
  });

  test("DOCTOR permissions: can read consented, create consultations/Rx, request consent", () => {
    assert.equal(can("DOCTOR", "record:read:consented"), true);
    assert.equal(can("DOCTOR", "record:create:consultation"), true);
    assert.equal(can("DOCTOR", "record:create:prescription"), true);
    assert.equal(can("DOCTOR", "consent:request"), true);
    assert.equal(can("DOCTOR", "record:create:lab_report"), false);
    assert.equal(can("DOCTOR", "institution:manage"), false);
  });

  test("PHARMACY permissions: can dispense and create prescriptions", () => {
    assert.equal(can("PHARMACY", "record:dispense"), true);
    assert.equal(can("PHARMACY", "record:create:prescription"), true);
    assert.equal(can("PHARMACY", "record:create:consultation"), false);
    assert.equal(can("PHARMACY", "record:create:lab_report"), false);
  });

  test("LAB permissions: can create lab reports only", () => {
    assert.equal(can("LAB", "record:create:lab_report"), true);
    assert.equal(can("LAB", "record:create:consultation"), false);
    assert.equal(can("LAB", "record:dispense"), false);
  });

  test("ADMIN permissions: full administrative, user, and audit read access", () => {
    assert.equal(can("ADMIN", "record:read:all"), true);
    assert.equal(can("ADMIN", "institution:manage"), true);
    assert.equal(can("ADMIN", "user:manage"), true);
    assert.equal(can("ADMIN", "audit:read"), true);
  });

  test("Null or undefined role returns false for any action", () => {
    assert.equal(can(null, "record:read:own"), false);
    assert.equal(can(undefined, "audit:read"), false);
  });
});

describe("2. Zod Schema Validation Unit Tests", () => {
  test("abhaNumberField validates strictly 14-digit strings", () => {
    assert.equal(abhaNumberField.safeParse("14000000000001").success, true);
    assert.equal(abhaNumberField.safeParse("123").success, false);
    assert.equal(abhaNumberField.safeParse("1400000000000a").success, false);
    assert.equal(abhaNumberField.safeParse("140000000000001").success, false);
  });

  test("createRecordSchema validates valid consultation record inputs", () => {
    const valid = {
      patientAbhaNumber: "14000000000001",
      type: "CONSULTATION",
      title: "Routine Checkup",
      summary: "Patient is healthy and stable.",
    };
    assert.equal(createRecordSchema.safeParse(valid).success, true);

    const invalidType = { ...valid, type: "INVALID_TYPE" };
    assert.equal(createRecordSchema.safeParse(invalidType).success, false);

    const shortSummary = { ...valid, summary: "bad" };
    assert.equal(createRecordSchema.safeParse(shortSummary).success, false);
  });

  test("requestConsentSchema validates duration bounds (1 to 365 days)", () => {
    assert.equal(
      requestConsentSchema.safeParse({
        patientAbhaNumber: "14000000000001",
        durationDays: 30,
      }).success,
      true
    );
    assert.equal(
      requestConsentSchema.safeParse({
        patientAbhaNumber: "14000000000001",
        durationDays: 0,
      }).success,
      false
    );
    assert.equal(
      requestConsentSchema.safeParse({
        patientAbhaNumber: "14000000000001",
        durationDays: 400,
      }).success,
      false
    );
  });

  test("updateConsentSchema enforces APPROVED or REVOKED status", () => {
    assert.equal(updateConsentSchema.safeParse({ status: "APPROVED" }).success, true);
    assert.equal(updateConsentSchema.safeParse({ status: "REVOKED" }).success, true);
    assert.equal(updateConsentSchema.safeParse({ status: "PENDING" }).success, false);
  });
});

describe("3. Consent Expiry and Validity Logic Unit Tests", () => {
  function isConsentActive(consent) {
    if (!consent) return false;
    if (consent.status !== "APPROVED") return false;
    return new Date(consent.expiresAt) > new Date();
  }

  test("Consent is active only when APPROVED and expiration is in future", () => {
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

    assert.equal(isConsentActive({ status: "APPROVED", expiresAt: futureDate }), true);
    assert.equal(isConsentActive({ status: "APPROVED", expiresAt: pastDate }), false);
    assert.equal(isConsentActive({ status: "PENDING", expiresAt: futureDate }), false);
    assert.equal(isConsentActive({ status: "REVOKED", expiresAt: futureDate }), false);
    assert.equal(isConsentActive(null), false);
  });
});
