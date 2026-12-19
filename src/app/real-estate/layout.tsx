import { Inter_Tight } from "next/font/google";

// A lighter, tighter display face gives this page its own feel next to the main site.
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-rx",
  display: "swap",
});

export default function RealEstateLayout({ children }: { children: React.ReactNode }) {
  return <div className={interTight.variable}>{children}</div>;
}
