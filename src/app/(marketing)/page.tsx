import { LandingNavbar } from "@/components/landing/navbar";
import { LandingHero } from "@/components/landing/hero";
import { DeviceSwitchIllustration } from "@/components/landing/device-switch-illustration";
import { HowItWorks } from "@/components/landing/how-it-works";
import { OfflineAndConflicts } from "@/components/landing/offline-and-conflicts";
import { EmiPreview } from "@/components/landing/emi-preview";
import { PrivacyFaqFooter } from "@/components/landing/privacy-faq-footer";
import { SectionDivider } from "@/components/landing/section-divider";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cloud-50 text-charcoal-900">
      <LandingNavbar />
      <main>
        <LandingHero />
        <SectionDivider />
        <DeviceSwitchIllustration />
        <SectionDivider />
        <HowItWorks />
        <SectionDivider />
        <OfflineAndConflicts />
        <SectionDivider />
        <EmiPreview />
        <SectionDivider />
        <PrivacyFaqFooter />
      </main>
    </div>
  );
}
