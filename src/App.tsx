import { useState } from 'react';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LiveAppDemo } from './components/LiveAppDemo';
import { Navbar } from './components/Navbar';
import { PricingAndInquiry } from './components/PricingAndInquiry';
import { Language, SectorId } from './types/app';

export default function App() {
  const [lang, setLang] = useState<Language>('hi');
  const [activeSector, setActiveSector] = useState<SectorId>('mandal');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('rural-starter');

  const handleNavigate = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectSectorAndJump = (sector: SectorId) => {
    setActiveSector(sector);
    handleNavigate('live-demo');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar lang={lang} onNavigate={handleNavigate} />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          onLanguageChange={setLang}
          onNavigate={handleNavigate}
          onSelectSector={setActiveSector}
        />

        <CapabilitiesSection
          lang={lang}
          activeSector={activeSector}
          onSelectSectorAndJump={handleSelectSectorAndJump}
        />

        <LiveAppDemo
          lang={lang}
          activeSector={activeSector}
          onSectorChange={setActiveSector}
        />

        <PricingAndInquiry
          lang={lang}
          selectedPlanId={selectedPlanId}
          onSelectPlan={setSelectedPlanId}
          activeSector={activeSector}
        />
      </main>

      <Footer lang={lang} onNavigate={handleNavigate} />
    </div>
  );
}
