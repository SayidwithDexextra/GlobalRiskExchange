import type { Metadata } from "next";
import RealEstatePage from "@/components/realestate/RealEstatePage";

export const metadata: Metadata = {
  title: "Real Estate | Dexetera",
  description: "Real estate, made tradable. Create a futures market on any housing number, from state building permits to the 30-year mortgage rate, and trade it long or short.",
  alternates: { canonical: "/real-estate" },
  openGraph: {
    type: "website",
    url: "/real-estate",
    siteName: "Dexetera",
    title: "Real estate, made tradable | Dexetera",
    description: "Futures on any housing number. Permits, building costs and home prices, long or short.",
    images: [{ url: "/real-estate/og-real-estate.png", width: 1200, height: 630, alt: "Dexetera real estate markets: California and New York building permits" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Real estate, made tradable | Dexetera",
    description: "Futures on any housing number. Permits, building costs and home prices, long or short.",
    images: ["/real-estate/og-real-estate.png"],
  },
};

export default function Page() {
  return <RealEstatePage />;
}
