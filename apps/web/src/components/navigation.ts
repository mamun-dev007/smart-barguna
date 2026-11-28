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
  {
    label: "Home",
    href: "/",
    icon: House,
    submenu: [
      { label: "Home Dashboard", href: "/" },
      { label: "Important Updates", href: "/important-updates" },
      { label: "Quick Access", href: "/quick-access" },
    ],
  },
  {
    label: "News",
    href: "/news",
    icon: Newspaper,
    submenu: [
      { label: "Latest News", href: "/news/latest" },
      { label: "Barguna News", href: "/news/barguna" },
      { label: "National News", href: "/news/national" },
      { label: "International News", href: "/news/international" },
      { label: "Politics", href: "/news/politics" },
      { label: "Education", href: "/news/education" },
      { label: "Sports", href: "/news/sports" },
      { label: "Health", href: "/news/health" },
      { label: "Business", href: "/news/business" },
      { label: "Popular News", href: "/news/popular" },
    ],
  },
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
  {
    label: "Emergency & Safety",
    href: "/emergency",
    icon: Siren,
    submenu: [
      { label: "Emergency Numbers", href: "/emergency/numbers" },
      { label: "Police Station", href: "/emergency/police-station" },
      { label: "Fire Service", href: "/emergency/fire-service" },
      { label: "Ambulance", href: "/emergency/ambulance" },
      { label: "Hospital Emergency", href: "/emergency/hospital-emergency" },
      { label: "Cyclone Alerts", href: "/emergency/cyclone-alerts" },
      { label: "Disaster Information", href: "/emergency/disaster-information" },
      { label: "Safety Guidelines", href: "/emergency/safety-guidelines" },
    ],
  },
  { label: "Weather", href: "/weather", icon: CloudSun },
  { label: "District Information", href: "/district", icon: Landmark },
  { label: "App Rating", href: "/app-rating", icon: Star },
  { label: "Advertisement", href: "/advertisement", icon: Megaphone },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    submenu: [
      { label: "Language", href: "/settings/language" },
      { label: "Dark Mode", href: "/settings/dark-mode" },
      { label: "Notifications", href: "/settings/notifications" },
      { label: "Saved Items", href: "/library" },
      { label: "Offline Content", href: "/settings/offline-content" },
    ],
  },
  {
    label: "About Smart Barguna",
    href: "/about",
    icon: Info,
    submenu: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/about/contact" },
      { label: "Privacy Policy", href: "/about/privacy-policy" },
      { label: "Terms & Conditions", href: "/about/terms-conditions" },
      { label: "Share Smart Barguna", href: "/about/share" },
    ],
  },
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
