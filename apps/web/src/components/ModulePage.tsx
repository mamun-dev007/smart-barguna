import { notFound } from "next/navigation";
import { getSubmenuLabel, NAV_ITEMS } from "./navigation";
import PlaceholderPage from "./PlaceholderPage";

export function generateSectionParams(sectionHref: string) {
  const section = NAV_ITEMS.find((item) => item.href === sectionHref);
  return (section?.submenu ?? [])
    .filter((sub) => sub.href.startsWith(`${sectionHref}/`))
    .map((sub) => ({ slug: sub.href.slice(sectionHref.length + 1) }));
}

export default function ModulePage({ href }: { href: string }) {
  const label = getSubmenuLabel(href);
  if (!label) notFound();

  return (
    <PlaceholderPage
      title={label}
      description={`${label} information will appear here when this module is implemented.`}
    />
  );
}
