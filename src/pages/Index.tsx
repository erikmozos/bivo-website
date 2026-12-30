import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import AuthoritySection from "@/components/sections/AuthoritySection";
import HowItWorksSection from "@/components/sections/HowItWorksSection";
import AlliancesSection from "@/components/sections/AlliancesSection";
import CoachSection from "@/components/sections/CoachSection";
import RecognitionsSection from "@/components/sections/RecognitionsSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import PricingSection from "@/components/sections/PricingSection";
import TeamSection from "@/components/sections/TeamSection";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLocale } from "@/hooks/useLocale";
import { resolveSectionId } from "@/lib/sectionIds";

const Index = () => {
  const location = useLocation();
  const { lang } = useLocale();

  useEffect(() => {
    if (location.state?.scrollTo) {
      const sectionId = resolveSectionId(location.state.scrollTo, lang);
      const element = document.getElementById(sectionId);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
      window.history.replaceState({}, document.title, `#${sectionId}`);
    }

    if (location.hash) {
      const sectionId = resolveSectionId(location.hash.substring(1), lang);
      const element = document.getElementById(sectionId);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  }, [location.state, location.hash, lang]);

  return (
    // pb: espacio para que los botones fijos (prueba gratis y WhatsApp) no tapen el pie
    <div className="min-h-screen flex flex-col bg-black pb-44 md:pb-24">
      <Navbar />

      <main className="flex-grow">
        <HeroSection />
        <AlliancesSection />
        <AuthoritySection />
        <HowItWorksSection />
        <TestimonialsSection />
        <PricingSection />
        <RecognitionsSection />
        <CoachSection />
        <TeamSection />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
