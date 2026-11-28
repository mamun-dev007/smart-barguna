import { useEffect, useState, type ReactNode } from "react";
import {
  ADVERTISEMENTS,
  BLOOD_GROUPS,
  EMERGENCY_NUMBERS,
  EMERGENCY_SERVICES,
  JOB_NEWS,
  MANUAL_SERVICES,
  TOURISM_PLACES,
  type AdvertisementItem,
} from "../data/home";
import { fetchActiveAdvertisements } from "../features/advertisements/advertisementApi";
import AdvertisementSection from "../components/home/AdvertisementSection";
import BloodInfoSection from "../components/home/BloodInfoSection";
import EmergencyNumbersSection from "../components/home/EmergencyNumbersSection";
import EmergencyServicesSection from "../components/home/EmergencyServicesSection";
import JobNewsSection from "../components/home/JobNewsSection";
import ManualServicesSection from "../components/home/ManualServicesSection";
import TourismPlacesSection from "../components/home/TourismPlacesSection";

const HOME_SECTIONS: { key: string; node: ReactNode }[] = [
  { key: "blood-info", node: <BloodInfoSection groups={BLOOD_GROUPS} /> },

  {
    key: "emergency-numbers",
    node: <EmergencyNumbersSection numbers={EMERGENCY_NUMBERS} />,
  },
  {
    key: "emergency-services",
    node: <EmergencyServicesSection services={EMERGENCY_SERVICES} />,
  },
  {
    key: "manual-services",
    node: <ManualServicesSection services={MANUAL_SERVICES} />,
  },
  {
    key: "tourism-places",
    node: <TourismPlacesSection places={TOURISM_PLACES} />,
  },
  { key: "job-news", node: <JobNewsSection jobs={JOB_NEWS} /> },
];

export default function Home() {
  const [ads, setAds] = useState<AdvertisementItem[]>(ADVERTISEMENTS);

  useEffect(() => {
    const controller = new AbortController();
    fetchActiveAdvertisements(controller.signal)
      .then(setAds)
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return (
    <main className="sb-container w-full py-4 sm:py-6">
      <AdvertisementSection ads={ads} />
      {HOME_SECTIONS.map(({ key, node }) => (
        <div key={key}>{node}</div>
      ))}
    </main>
  );
}
