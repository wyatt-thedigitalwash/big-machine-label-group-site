import HeroSection from "@/components/HeroSection";
import RosterSection from "@/components/RosterSection";
import ShopTeaserSection from "@/components/shop/ShopTeaserSection";
import OnTourSection from "@/components/OnTourSection";
import WatchCarousel from "@/components/WatchCarousel";
import LabelStatementSection from "@/components/LabelStatementSection";
import NewsTeaserSection from "@/components/NewsTeaserSection";

// Keeps the Shop section in step with the store, like /shop.
export const revalidate = 300;

export default function Home() {
  return (
    <>
      <HeroSection />
      <RosterSection />
      <ShopTeaserSection />
      <OnTourSection />
      <WatchCarousel />
      <LabelStatementSection />
      <NewsTeaserSection />
    </>
  );
}
