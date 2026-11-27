"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
/**
 * Tracks mobile navigation drawer state and active route matching.
 */
export function useNavigationState() {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);
    return {
        pathname,
        mobileMenuOpen,
        setMobileMenuOpen,
        toggleMobileMenu: () => setMobileMenuOpen((prev) => !prev),
        closeMobileMenu: () => setMobileMenuOpen(false),
        isActive,
    };
}
