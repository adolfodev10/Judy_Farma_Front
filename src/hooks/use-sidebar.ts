import { useState, useEffect } from "react";

export function useSidebar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [desktopExpanded, setDesktopExpanded] = useState(() => {
        const saved = localStorage.getItem("sidebar-expanded");
        return saved ? JSON.parse(saved) : true;
    });

    useEffect(() => {
        localStorage.setItem("sidebar-expanded", JSON.stringify(desktopExpanded));
    }, [desktopExpanded]);

    const toggleMobile = () => setMobileOpen((prev) => !prev);
    const closeMobile = () => setMobileOpen(false);
    const toggleDesktop = () => setDesktopExpanded((prev: boolean) => !prev);

    return {
        mobileOpen,
        desktopExpanded,
        toggleMobile,
        closeMobile,
        toggleDesktop,
    };
}