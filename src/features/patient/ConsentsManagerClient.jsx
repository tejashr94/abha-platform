"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge, Card, ErrorState, SkeletonTable, Button } from "@/components/ui";

/**
 * CLIENT-SIDE FETCHING & OPTIMISTIC UI UPDATES WITH REACT QUERY
 * Demonstrates:
 * - `useQuery`: server state fetching, caching, background refetch
 * - `useMutation` with `onMutate`: Instant optimistic UI update before server responds
 * - Rollback on error (`onError`) and synchronization on settlement (`onSettled`)
 */
export function ConsentsManagerClient() {
  const queryClient = useQueryClient();

  // 1. Fetch consents
  const {
    data: consents = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["patient-consents"],
    queryFn: async () => {
      const res = await fetch("/api/consents");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load consents.");
      return json.data || [];
    },
  });

  // 2. Mutation with Optimistic UI Update
  const updateConsentMutation = useMutation({
    mutationFn: async ({ consentId, status }) => {
      const res = await fetch(`/api/consents/${consentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `Failed to ${status} consent.`);
      return json.data;
    },
    // Optimistic Update: Update cache immediately
    onMutate: async ({ consentId, status }) => {
      await queryClient.cancelQueries({ queryKey: ["patient-consents"] });
      const previousConsents = queryClient.getQueryData(["patient-consents"]);

      queryClient.setQueryData(["patient-consents"], (old = []) =>
        old.map((c) => (c.id === consentId ? { ...c, status } : c))
      );

      return { previousConsents };
    },
    // Rollback if server fails
    onError: (err, newTodo, context) => {
      if (context?.previousConsents) {
        queryClient.setQueryData(["patient-consents"], context.previousConsents);
      }
    },
    // Always sync back with server
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["patient-consents"] });
    },
  });

  if (isLoading) {
    return <SkeletonTable rows={4} cols={4} />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load consents"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }

  const pendingList = consents.filter((c) => c.status === "PENDING");
  const approvedList = consents.filter((c) => c.status === "APPROVED");
  const revokedList = consents.filter((c) => c.status === "REVOKED");

  return (
    <div className="space-y-6">
      {/* Pending Consents */}
      <Card
        title={`Pending Access Requests (${pendingList.length})`}
        subtitle="Doctors requesting access to your ABHA health records"
      >
        {pendingList.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-500">
            No pending consent requests at this time.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingList.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {c.doctor?.user?.name} ({c.doctor?.specialization})
                  </p>
                  <p className="text-slate-500">
                    {c.doctor?.institution?.name} &middot; Requested until{" "}
                    {new Date(c.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={updateConsentMutation.isPending}
                    onClick={() =>
                      updateConsentMutation.mutate({
                        consentId: c.id,
                        status: "APPROVED",
                      })
                    }
                  >
                    Approve (Optimistic)
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={updateConsentMutation.isPending}
                    onClick={() =>
                      updateConsentMutation.mutate({
                        consentId: c.id,
                        status: "REVOKED",
                      })
                    }
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Approved Consents */}
      <Card
        title={`Approved Active Consents (${approvedList.length})`}
        subtitle="Doctors currently authorized to query your health records"
      >
        {approvedList.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-500">
            No active consents granted.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {approvedList.map((c) => {
              const isExpired = new Date(c.expiresAt) <= new Date();
              return (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">
                        {c.doctor?.user?.name} ({c.doctor?.specialization})
                      </p>
                      <Badge tone={isExpired ? "red" : "green"}>
                        {isExpired ? "EXPIRED" : "ACTIVE"}
                      </Badge>
                    </div>
                    <p className="text-slate-500">
                      {c.doctor?.institution?.name} &middot; Valid until{" "}
                      {new Date(c.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  {!isExpired ? (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={updateConsentMutation.isPending}
                      onClick={() =>
                        updateConsentMutation.mutate({
                          consentId: c.id,
                          status: "REVOKED",
                        })
                      }
                    >
                      Revoke Access
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Revoked / Historic */}
      <Card
        title={`Revoked & Inactive Consents (${revokedList.length})`}
        subtitle="Doctor access that has been explicitly denied or revoked"
      >
        {revokedList.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-500">
            No revoked consents recorded.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {revokedList.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between py-2 text-slate-600"
              >
                <span>
                  {c.doctor?.user?.name} &middot; {c.doctor?.institution?.name}
                </span>
                <Badge tone="red">REVOKED</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
