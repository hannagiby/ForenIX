import React from 'react';
import { LogIn, Shield } from 'lucide-react';

const FOOTER_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Features', id: 'features' },
  { label: 'Contact', id: 'contact' },
];

export default function LandingFooter({ onNavigateLogin }) {
  const scrollTo = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-[#162235] bg-[#060a14] text-slate-400">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Description */}
          <div className="md:col-span-5">
            <a
              href="#home"
              onClick={(e) => scrollTo(e, 'home')}
              className="inline-flex items-center gap-3"
            >
              <div className="brand-mark">
                <Shield size={20} />
                <span className="mark-spark">✦</span>
              </div>
              <div>
                <span className="block font-['Manrope'] text-lg font-extrabold tracking-tight text-slate-50">
                  Foren<span className="text-[#4cc3ff]">IX</span>
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Digital Evidence Management
                </span>
              </div>
            </a>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-400">
              ForenIX is a Blockchain-Based Secure Digital Forensic Evidence Management System
              uniting cryptographic hashing, decentralized IPFS storage, and AI-assisted forensic
              workflows.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-4">
            <h4 className="font-['Manrope'] text-xs font-bold uppercase tracking-[0.14em] text-slate-200">
              Quick Links
            </h4>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => scrollTo(e, link.id)}
                    className="text-slate-400 transition-colors hover:text-[#67c8ff]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Portal Access */}
          <div className="md:col-span-3">
            <h4 className="font-['Manrope'] text-xs font-bold uppercase tracking-[0.14em] text-slate-200">
              Platform Access
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Authorized officers and forensic specialists can sign in via the secure workspace
              login portal.
            </p>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#315b88] bg-[#0e1f36] px-4 py-2 text-xs font-semibold text-[#7dd3fc] transition-colors hover:border-[#4b9cff] hover:bg-[#142c4c] hover:text-white"
            >
              <LogIn size={14} />
              Login
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#141f31] pt-6 text-[11px] text-slate-500 sm:flex-row">
          <span>
            &copy; {new Date().getFullYear()} ForenIX · Blockchain-Based Secure Digital Forensic
            Evidence Management System.
          </span>
          <span>Encrypted · Tamper-Evident · Role-Governed</span>
        </div>
      </div>
    </footer>
  );
}
