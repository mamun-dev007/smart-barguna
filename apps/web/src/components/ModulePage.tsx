import { notFound } from "next/navigation";
import { getSubmenuLabel, NAV_ITEMS } from "./navigation";
import PlaceholderPage from "./PlaceholderPage";

export function generateSectionParams(sectionHref: string) {
  const section = NAV_ITEMS.find((item) => item.href === sectionHref);
  return (section?.submenu ?? [])
    .filter((sub) => sub.href.startsWith(`${sectionHref}/`))
    .map((sub) => ({ slug: sub.href.slice(sectionHref.length + 1) }));
}

function labelFromHref(href: string): string | undefined {
  const fromNav = getSubmenuLabel(href);
  if (fromNav) return fromNav;
  const segment = href.split("/").filter(Boolean).pop();
  if (!segment) return undefined;
  return segment.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function ModulePage({ href }: { href: string }) {
  const label = labelFromHref(href);
  if (!label) notFound();

  return (
    <PlaceholderPage
      title={label}
      description={`${label} information will appear here when this module is implemented.`}
    />
  );
}
