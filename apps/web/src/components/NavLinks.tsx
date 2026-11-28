"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { findActiveGroup, isNavItemActive, NAV_ITEMS } from "./navigation";

type NavLinksProps = {
  variant?: "sidebar" | "drawer";
  collapsed?: boolean;
  onNavigate?: () => void;
};

export default function NavLinks({
  variant = "sidebar",
  collapsed = false,
  onNavigate,
}: NavLinksProps) {
  const pathname = usePathname();
  const [override, setOverride] = useState<{
    pathname: string;
    href: string | null;
  } | null>(null);
  const isSidebar = variant === "sidebar";
  const autoExpanded = findActiveGroup(pathname)?.href ?? null;
  const expanded =
    override?.pathname === pathname ? override.href : autoExpanded;

  function toggle(href: string) {
    setOverride({
      pathname,
      href: expanded === href ? null : href,
    });
  }

  return (
    <ul className={isSidebar ? "sb-nav-list" : "sb-drawer-nav"}>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(item, pathname);
        const showSubmenu = Boolean(item.submenu) && !collapsed;
        const isExpanded = showSubmenu && expanded === item.href;
        const submenuId = `sb-submenu-${variant}-${item.href.replace(/[^a-z0-9]+/gi, "-")}`;
        const label = (
          <>
            <Icon className="sb-nav-icon" aria-hidden="true" />
            <span className="sb-nav-label">{item.label}</span>
            {isSidebar ? (
              <span className="sb-nav-tooltip" aria-hidden="true">
                {item.label}
              </span>
            ) : null}
          </>
        );

        return (
          <li key={item.label} className="sb-nav-item">
            {showSubmenu ? (
              <div className="sb-nav-row" data-active={active ? "true" : undefined}>
                <button
                  type="button"
                  className="sb-nav-row-main"
                  onClick={() => toggle(item.href)}
                  aria-expanded={isExpanded}
                  aria-controls={submenuId}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {label}
                </button>
                <button
                  type="button"
                  className="sb-nav-toggle"
                  onClick={() => toggle(item.href)}
                  aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label} submenu`}
                  aria-expanded={isExpanded}
                  aria-controls={submenuId}
                >
                  <ChevronDown
                    className="sb-nav-chevron"
                    data-expanded={isExpanded ? "true" : undefined}
                    aria-hidden="true"
                  />
                </button>
              </div>
            ) : (
              <Link
                href={item.href}
                className={isSidebar ? "sb-nav-link" : "sb-drawer-link"}
                data-active={active ? "true" : undefined}
                aria-current={active ? "page" : undefined}
                aria-label={isSidebar && collapsed ? item.label : undefined}
                onClick={onNavigate}
              >
                {label}
              </Link>
            )}

            {showSubmenu && item.submenu ? (
              <div
                id={submenuId}
                className="sb-submenu-wrap"
                data-expanded={isExpanded ? "true" : "false"}
                aria-hidden={!isExpanded}
                inert={!isExpanded}
              >
                <div className="sb-submenu-inner">
                  <ul className="sb-submenu-list">
                    {item.submenu.map((sub) => {
                      const subActive = pathname === sub.href;
                      return (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            className="sb-submenu-link"
                            data-active={subActive ? "true" : undefined}
                            aria-current={subActive ? "page" : undefined}
                            onClick={onNavigate}
                          >
                            {sub.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
