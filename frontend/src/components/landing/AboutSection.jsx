import React from 'react';
import { Fingerprint, Link2, ShieldCheck } from 'lucide-react';
import { ABOUT_CARDS } from '../../data/landingData';

const CARD_ICONS = {
  'secure-management': ShieldCheck,
  'evidence-integrity': Fingerprint,
  'chain-of-custody': Link2,
};

const CARD_STYLES = {
  blue: 'bg-[#102642] border-[#26568b] text-[#5cc8ff]',
  cyan: 'bg-[#0e2a38] border-[#1f5e78] text-[#22d3ee]',
  indigo: 'bg-[#172347] border-[#314a8a] text-[#84b5ff]',
};

export default function AboutSection() {
  return (
    <section id="about" className="relative bg-[#080d18] py-20 sm:py-24 border-t border-[#141f30]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#223954] bg-[#0e192a] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5cc8ff]">
            Platform Overview
          </div>
          <h2 className="mt-4 font-['Manrope'] text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
            About ForenIX
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-slate-300/90 sm:text-base">
            ForenIX is a digital forensic evidence management platform developed to provide a secure
            and reliable environment for handling digital evidence. It combines blockchain
            technology, cryptographic security, decentralized storage, and artificial intelligence
            to support evidence management, integrity verification, and transparent chain-of-custody
            tracking.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ABOUT_CARDS.map((card) => {
            const Icon = CARD_ICONS[card.id] || ShieldCheck;
            return (
              <div
                key={card.id}
                className="group relative overflow-hidden rounded-2xl border border-[#1e2d42] bg-[#0d1626]/80 p-7 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3c7bc0]/80 hover:bg-[#101c30] hover:shadow-[0_20px_50px_rgba(14,48,88,0.35)]"
              >
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#4b9cff]/5 blur-2xl transition-opacity duration-300 group-hover:bg-[#38bdf8]/15" />

                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${
                      CARD_STYLES[card.accent]
                    }`}
                  >
                    <Icon size={23} />
                  </div>
                  <span className="rounded-md border border-[#22344a] bg-[#09111e] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-slate-400 group-hover:text-[#7dd3fc]">
                    {card.tag}
                  </span>
                </div>

                <h3 className="mt-6 font-['Manrope'] text-lg font-bold text-slate-100">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
