import { HomeShowcase } from "@/components/home/home-showcase";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <HomeShowcase />
      <SiteFooter />
    </div>
  );
}
