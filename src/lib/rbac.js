export const ROLE_PERMISSIONS = {
    PATIENT: ["record:read:own", "consent:manage:own", "audit:read:own"],
    DOCTOR: [
        "record:read:consented",
        "record:create:consultation",
        "record:create:prescription",
        "record:update:own",
        "record:delete:own",
        "consent:request",
        "patient:lookup",
    ],
    PHARMACY: [
        "record:read:consented",
        "record:create:prescription",
        "record:dispense",
        "patient:lookup",
    ],
    LAB: ["record:create:lab_report", "patient:lookup"],
    ADMIN: [
        "record:read:all",
        "institution:manage",
        "user:manage",
        "audit:read",
        "patient:lookup",
    ],
};
/**
 * Checks whether a given role is permitted to perform an action.
 */
export function can(role, action) {
    if (!role)
        return false;
    return ROLE_PERMISSIONS[role]?.includes(action) ?? false;
}
/**
 * Throws an Error if the role is not permitted to perform the action.
 */
export function assertCan(role, action) {
    if (!can(role, action)) {
        throw new Error(`Forbidden: role "${role ?? "NONE"}" cannot perform "${action}".`);
    }
}
