import React, { useEffect, useState } from 'react';
import { LogIn, Menu, Shield, X } from 'lucide-react';
import { NAV_LINKS } from '../../data/landingData';

export default function LandingNavbar({ onNavigateLogin }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      const offsets = NAV_LINKS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        const rect = el.getBoundingClientRect();
        return { id: item.id, top: Math.abs(rect.top - 120) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0]) setActiveId(offsets[0].id);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#080d18]/90 backdrop-blur-xl border-b border-[#1c2b3e] shadow-[0_10px_35px_rgba(0,0,0,0.45)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home')}
          className="flex items-center gap-3 group"
        >
          <div className="brand-mark transition-transform duration-200 group-hover:scale-105">
            <Shield size={21} />
            <span className="mark-spark">✦</span>
          </div>
          <div className="leading-tight">
            <span className="block font-['Manrope'] text-[19px] font-extrabold tracking-tight text-slate-50">
              Foren<span className="text-[#4cc3ff]">IX</span>
            </span>
            <span className="block text-[9px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
              Digital Forensics
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-200 ${
                  isActive
                    ? 'text-[#67c8ff] bg-[#10233b]/80 border border-[#244973]/60'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateLogin}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[#4ba8ff]/80 bg-gradient-to-b from-[#2594ff] to-[#176dc9] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_6px_22px_rgba(37,148,255,0.35)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5"
          >
            <LogIn size={15} />
            Login
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#23344a] bg-[#0e1726]/90 text-slate-200 hover:border-[#4b9cff] hover:text-white transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#1c2b3e] bg-[#080d18]/95 backdrop-blur-xl px-5 py-4 space-y-1.5">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#122640] text-[#67c8ff] border border-[#274b73]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateLogin();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#4ba8ff]/80 bg-gradient-to-b from-[#2594ff] to-[#176dc9] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_22px_rgba(37,148,255,0.3)]"
            >
              <LogIn size={16} />
              Login to ForenIX
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
