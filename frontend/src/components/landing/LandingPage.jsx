import React from 'react';
import AboutSection from './AboutSection';
import ContactSection from './ContactSection';
import FeaturesSection from './FeaturesSection';
import HeroSection from './HeroSection';
import LandingFooter from './LandingFooter';
import LandingNavbar from './LandingNavbar';

export default function LandingPage({ onNavigateLogin, notify }) {
  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100 antialiased selection:bg-[#2594ff]/30 selection:text-white">
      <LandingNavbar onNavigateLogin={onNavigateLogin} />
      <main>
        <HeroSection onNavigateLogin={onNavigateLogin} />
        <AboutSection />
        <FeaturesSection />
        <ContactSection notify={notify} />
      </main>
      <LandingFooter onNavigateLogin={onNavigateLogin} />
    </div>
  );
}
