import React from 'react';
import {
  BrainCircuit,
  FileText,
  Fingerprint,
  Link2,
  LockKeyhole,
  UserCheck,
} from 'lucide-react';
import { KEY_FEATURES } from '../../data/landingData';

const FEATURE_ICONS = {
  storage: LockKeyhole,
  integrity: Fingerprint,
  custody: Link2,
  'ai-analysis': BrainCircuit,
  rbac: UserCheck,
  reports: FileText,
};

const FEATURE_ACCENTS = {
  blue: 'bg-[#102642] border-[#26568b] text-[#5cc8ff]',
  cyan: 'bg-[#0e2938] border-[#1f5e78] text-[#22d3ee]',
  emerald: 'bg-[#102b28] border-[#206154] text-[#4ade80]',
  violet: 'bg-[#211d3f] border-[#483c87] text-[#a78bfa]',
  amber: 'bg-[#2f2314] border-[#664924] text-[#fbbf24]',
  sky: 'bg-[#122742] border-[#295994] text-[#7dd3fc]',
};

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#0a101d] py-20 sm:py-24 border-t border-[#141f30]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(56,189,248,0.08),transparent_60%)]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#223954] bg-[#0e192a] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5cc8ff]">
            Core Capabilities
          </div>
          <h2 className="mt-4 font-['Manrope'] text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
            Powerful Features. Trusted Evidence.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
            Purpose-built capabilities covering the full lifecycle of digital evidence custody,
            cryptographic verification, and forensic reporting.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {KEY_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id] || LockKeyhole;
            return (
              <div
                key={feature.id}
                className="group flex flex-col rounded-2xl border border-[#1e2d42] bg-[#0d1626]/85 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#4b9cff]/70 hover:bg-[#111d32] hover:shadow-[0_20px_45px_rgba(11,34,66,0.45)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${
                      FEATURE_ACCENTS[feature.accent]
                    }`}
                  >
                    <Icon size={22} />
                  </div>
                  <span className="rounded-full border border-[#233750] bg-[#091220] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-300">
                    {feature.badge}
                  </span>
                </div>

                <h3 className="mt-5 font-['Manrope'] text-lg font-bold text-slate-100 group-hover:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>

                <div className="mt-auto pt-5">
                  <div className="h-[1px] w-full bg-gradient-to-r from-[#243b57] via-[#38bdf8]/40 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
