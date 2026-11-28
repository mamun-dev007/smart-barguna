import {
  CloudSun,
  Globe,
  Hospital,
  House,
  Info,
  Landmark,
  Megaphone,
  Newspaper,
  Settings,
  Siren,
  Star,
  type LucideIcon,
} from "lucide-react";

export type NavSubItem = {
  label: string;
  href: string;
};

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  submenu?: NavSubItem[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: House },
  { label: "News", href: "/news", icon: Newspaper },
  {
    label: "Services",
    href: "/services",
    icon: Hospital,
    submenu: [
      { label: "Healthcare", href: "/services/healthcare" },
      { label: "Blood Bank", href: "/services/blood-bank" },
      { label: "Jobs & Career", href: "/services/jobs-career" },
      { label: "Education", href: "/services/education" },
      { label: "Transport", href: "/services/transport" },
      { label: "Events", href: "/services/events" },
    ],
  },
  {
    label: "Explore Barguna",
    href: "/explore",
    icon: Globe,
    submenu: [
      { label: "Tourist Places", href: "/explore/tourist-places" },
      { label: "Hotels & Accommodation", href: "/explore/hotels-accommodation" },
      { label: "Restaurants & Food", href: "/explore/restaurants-food" },
      { label: "History & Culture", href: "/explore/history-culture" },
      { label: "Upazila Information", href: "/explore/upazila-information" },
      { label: "Union Information", href: "/explore/union-information" },
      { label: "Maps & Locations", href: "/explore/maps-locations" },
      { label: "Local Discovery", href: "/explore/local-discovery" },
    ],
  },
  { label: "Emergency & Safety", href: "/emergency", icon: Siren },
  { label: "Weather", href: "/weather", icon: CloudSun },
  { label: "District Information", href: "/district", icon: Landmark },
  { label: "App Rating", href: "/app-rating", icon: Star },
  { label: "Advertisement", href: "/advertisement", icon: Megaphone },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "About Smart Barguna", href: "/about", icon: Info },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  return (
    pathname === item.href ||
    pathname.startsWith(`${item.href}/`) ||
    (item.submenu?.some((sub) => sub.href === pathname) ?? false)
  );
}

export function findActiveGroup(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find(
    (item) =>
      item.submenu &&
      (isNavItemActive(item, pathname) ||
        item.submenu.some((sub) => sub.href === pathname)),
  );
}

export function getSubmenuLabel(href: string): string | undefined {
  for (const item of NAV_ITEMS) {
    const match = item.submenu?.find((sub) => sub.href === href);
    if (match) return match.label;
  }
  return undefined;
}

export function filterNavItems(query: string): NavItem[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];

  const results: NavItem[] = [];
  for (const item of NAV_ITEMS) {
    if (item.label.toLowerCase().includes(term)) results.push(item);
    for (const sub of item.submenu ?? []) {
      if (sub.label.toLowerCase().includes(term)) {
        results.push({ label: sub.label, href: sub.href, icon: item.icon });
      }
    }
  }
  return results.slice(0, 8);
}
