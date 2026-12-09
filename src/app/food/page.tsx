import type { Metadata } from "next";
import { createT } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/requestLocale";
import { FoodMapView } from "@/components/map/FoodMapView";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const t = createT(locale);
  const title = t("map.metaTitle");
  const description = t("map.metaDescription");
  return {
    title,
    description,
    alternates: { canonical: "/food" },
    openGraph: { title, description, url: "/food" },
  };
}

export default function FoodPage() {
  return <FoodMapView mapsApiKey={process.env.GOOGLE_MAPS_API_KEY ?? ""} />;
}
