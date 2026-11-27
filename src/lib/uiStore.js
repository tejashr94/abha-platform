"use client";

import { create } from "zustand";

/**
 * ============================================================================
 * STATE MANAGEMENT ARCHITECTURE COMPARISON
 * ============================================================================
 *
 * 1. LOCAL STATE (`useState`, `useReducer`):
 *    - SCOPE: Component-scoped or small parent-child subtree.
 *    - USE CASE: Ephemeral UI state such as controlled form inputs (`searchQuery`),
 *      accordion toggles, local tab selection, and modal open flags.
 *    - WHY HERE: Zero overhead, automatic garbage collection when unmounted,
 *      and no risk of cross-component pollution.
 *
 * 2. GLOBAL CLIENT STATE (`Zustand` & `Context API`):
 *    - SCOPE: Application-wide client state shared across arbitrary components.
 *    - USE CASE:
 *      a) Context API (`UserContext`): Auth session & logged-in user profile,
 *         injected once from the server layout and accessed via `useUser()`.
 *      b) Zustand (`useUIStore`): High-frequency client UI state including:
 *         - Floating notification toasts (`addToast`, `removeToast`)
 *         - Responsive sidebar visibility (`isSidebarOpen`)
 *         - Doctor's currently selected active patient context (`selectedPatient`)
 *    - WHY HERE: Zustand avoids React Context re-render cascades through selector-based
 *      subscriptions, requires no boilerplate wrapping providers, and holds no server data.
 *
 * 3. SERVER STATE (`TanStack React Query`):
 *    - SCOPE: Async data owned by the backend database / API endpoints.
 *    - USE CASE:
 *      - Patient consent ledger list (`/api/consents`) with Optimistic UI updates
 *      - Admin institutions, users, and audit log tables with background refetching
 *    - WHY HERE: Handles network deduplication, caching, stale-while-revalidate,
 *      loading/error state management, and optimistic rollback out of the box.
 * ============================================================================
 */

export const useUIStore = create((set) => ({
  // 1. Toast Notifications
  toasts: [],
  addToast: ({ type = "info", message, duration = 4000 }) => {
    const id = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts, { id, type, message, duration }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),

  // 2. Responsive Navigation Sidebar State
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (isOpen) => set({ isSidebarOpen: Boolean(isOpen) }),

  // 3. Doctor Active Patient Context
  selectedPatient: null,
  setSelectedPatient: (patient) => set({ selectedPatient: patient }),
  clearSelectedPatient: () => set({ selectedPatient: null }),
}));
