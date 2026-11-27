"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { abhaNumberField } from "@/features/records/schemas";
import { Button, FormField } from "@/components/ui";

/**
 * CONTROLLED FORM COMPONENT WITH CLIENT-SIDE ZOD VALIDATION
 * Demonstrates:
 * - Controlled input with `useState`
 * - Client-side validation using Zod (`abhaNumberField`)
 * - Accessible error messaging (`aria-invalid`, `aria-live`)
 * - Clean routing to dynamic nested routes `/doctor/patients/[abhaNumber]`
 */
export function PatientSearchForm() {
  const router = useRouter();
  const [abhaNumber, setAbhaNumber] = useState("");
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // Client-side Zod validation
    const result = abhaNumberField.safeParse(abhaNumber.trim());
    if (!result.success) {
      setError(result.error.issues[0]?.message || "Invalid 14-digit ABHA number.");
      return;
    }

    setIsSearching(true);
    router.push(`/doctor/patients/${result.data}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <FormField
        id="abha-search-input"
        label="Lookup Patient by 14-Digit ABHA ID"
        hint="Try demo ABHA: 14000000000001 or 14000000000002"
        error={error}
        required
      >
        <div className="flex gap-2">
          <input
            id="abha-search-input"
            type="text"
            value={abhaNumber}
            onChange={(e) => {
              setAbhaNumber(e.target.value.replace(/\D/g, ""));
              if (error) setError("");
            }}
            placeholder="14000000000001"
            maxLength={14}
            className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              error
                ? "border-rose-500 focus:ring-rose-500"
                : "border-slate-300 focus:border-sky-600 focus:ring-sky-600"
            }`}
          />
          <Button
            type="submit"
            variant="secondary"
            isLoading={isSearching}
            className="shrink-0"
          >
            Lookup &rarr;
          </Button>
        </div>
      </FormField>
    </form>
  );
}
