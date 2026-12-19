import type { Metadata } from "next";
import RealEstatePage from "@/components/realestate/RealEstatePage";

export const metadata: Metadata = {
  title: "Real Estate | Dexetera",
  description: "Real estate, made tradable. Create a futures market on any housing number, from state building permits to the 30-year mortgage rate, and trade it long or short.",
  alternates: { canonical: "/real-estate" },
  openGraph: {
    title: "Real Estate | Dexetera",
    description: "Real estate, made tradable. Create a futures market on any housing number and trade it long or short.",
    images: ["/real-estate/construction-poster.webp"],
  },
};

export default function Page() {
  return <RealEstatePage />;
}
