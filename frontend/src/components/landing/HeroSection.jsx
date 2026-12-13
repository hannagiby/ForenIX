import React from 'react';
import {
  ArrowRight,
  Cpu,
  Database,
  FileCheck2,
  Fingerprint,
  Link2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import heroBg from '../../assets/forensic-hero-bg.jpg';

export default function HeroSection({ onNavigateLogin }) {
  const scrollToFeatures = () => {
    const el = document.getElementById('features');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden bg-[#060a14] pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Forensic backdrop image + dark navy/charcoal cyber scrims */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060a14]/90 via-[#080d18]/80 to-[#080d18]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,rgba(56,189,248,0.16),transparent_55%),radial-gradient(ellipse_at_15%_75%,rgba(37,148,255,0.14),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 fx-grid-bg opacity-45" />

      {/* Subtle floating digital particles & network arcs */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        viewBox="0 0 1440 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-60 610 C 240 500, 520 690, 860 440 C 1100 265, 1280 340, 1520 190"
          stroke="url(#heroArc1)"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
        <path
          d="M120 140 C 420 260, 680 120, 990 290 C 1220 415, 1340 280, 1500 330"
          stroke="url(#heroArc2)"
          strokeWidth="1"
        />
        <circle cx="240" cy="540" r="3" fill="#38bdf8" />
        <circle cx="860" cy="440" r="4" fill="#4b9cff" />
        <circle cx="990" cy="290" r="3" fill="#22d3ee" />
        <circle cx="520" cy="210" r="2.5" fill="#60a5fa" />
        <circle cx="1180" cy="610" r="3" fill="#38bdf8" />
        <defs>
          <linearGradient id="heroArc1" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2594ff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#38bdf8" stopOpacity="0.6" />
            <stop offset="1" stopColor="#2594ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="heroArc2" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="0.5" stopColor="#4b9cff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left column: Hero Copy & Actions */}
        <div className="lg:col-span-6 space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2b5888]/70 bg-[#0e1e36]/80 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#7dd3fc] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" />
            BLOCKCHAIN-BASED DIGITAL FORENSIC EVIDENCE PLATFORM
          </div>

          <h1 className="font-['Manrope'] text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-50 sm:text-5xl xl:text-[56px]">
            Securing Digital Evidence.{' '}
            <span className="bg-gradient-to-r from-[#4b9cff] via-[#38bdf8] to-[#7dd3fc] bg-clip-text text-transparent">
              Strengthening Digital Justice.
            </span>
          </h1>

          <p className="max-w-xl text-[15px] leading-relaxed text-slate-300/90 sm:text-[17px]">
            ForenIX is a secure digital forensic evidence management platform designed to protect
            digital evidence through encryption, blockchain-based traceability, and AI-assisted
            forensic analysis.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={scrollToFeatures}
              className="inline-flex items-center gap-2.5 rounded-xl border border-[#2b4260] bg-[#101c2f]/85 px-6 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-md transition-all duration-200 hover:border-[#4b9cff] hover:bg-[#152640] hover:-translate-y-0.5"
            >
              Explore Features
              <ArrowRight size={16} className="text-[#38bdf8]" />
            </button>

            <button
              type="button"
              onClick={onNavigateLogin}
              className="inline-flex items-center gap-2.5 rounded-xl border border-[#4ba8ff] bg-gradient-to-b from-[#2594ff] to-[#176dc9] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,148,255,0.38)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5"
            >
              Get Started / Login
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3 border-t border-[#1b2a3e]/80">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10253f] border border-[#234872] text-[#5cc8ff]">
                <Lock size={15} />
              </div>
              <div>
                <div className="font-semibold text-slate-100">AES + IPFS</div>
                <div className="text-[11px] text-slate-400">Encrypted Vault</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f2936] border border-[#1f556e] text-[#22d3ee]">
                <Fingerprint size={15} />
              </div>
              <div>
                <div className="font-semibold text-slate-100">SHA-256</div>
                <div className="text-[11px] text-slate-400">Tamper Detection</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#142544] border border-[#2a4d82] text-[#7aaeff]">
                <Link2 size={15} />
              </div>
              <div>
                <div className="font-semibold text-slate-100">Blockchain</div>
                <div className="text-[11px] text-slate-400">Chain of Custody</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: 3D-inspired Digital Evidence & Blockchain Telemetry Visual */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="relative w-full max-w-[540px]">
            {/* Ambient radial glow behind the visual */}
            <div className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-[#2594ff]/20 via-[#38bdf8]/15 to-transparent blur-3xl" />

            {/* Main Glassmorphic Forensic Console Frame */}
            <div className="relative rounded-2xl border border-[#284366]/80 bg-[#0b1324]/85 p-5 sm:p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              {/* Animated subtle scan line */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                <div className="fx-scan h-16 w-full bg-gradient-to-b from-transparent via-[#38bdf8]/10 to-transparent" />
              </div>

              {/* Console Header */}
              <div className="relative flex items-center justify-between border-b border-[#1c2c42] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1b4b80] to-[#0f2644] border border-[#3a7ec4]/60 text-[#67c8ff]">
                    <ShieldCheck size={19} />
                  </div>
                  <div>
                    <div className="font-['Manrope'] text-sm font-bold text-slate-100">
                      Evidence Cryptographic Vault
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      NODE: GANACHE-EVM · IPFS-GATEWAY
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  INTEGRITY SEALED
                </span>
              </div>

              {/* Central 3D-style Layered Node & Hash Core */}
              <div className="relative my-5 grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
                {/* Isometric Evidence Shield Ring */}
                <div className="sm:col-span-5 flex items-center justify-center py-2">
                  <div className="relative flex h-40 w-40 items-center justify-center">
                    <div className="fx-pulse-ring absolute inset-0 rounded-full border border-dashed border-[#38bdf8]/45" />
                    <div className="absolute inset-3 rounded-full border border-[#4b9cff]/30 bg-[#0d1c33]/70 shadow-inner" />
                    <div className="absolute inset-7 rounded-2xl rotate-12 border border-[#38bdf8]/40 bg-gradient-to-br from-[#143258]/80 to-[#0a1628]/90 shadow-[0_0_28px_rgba(56,189,248,0.22)]" />
                    <div className="relative z-10 flex flex-col items-center text-center">
                      <Fingerprint size={36} className="text-[#5cc8ff] drop-shadow-[0_0_12px_rgba(56,189,248,0.6)]" />
                      <span className="mt-1.5 font-mono text-[10px] font-bold tracking-widest text-cyan-200">
                        SHA-256
                      </span>
                      <span className="text-[9px] text-slate-400">ZERO DRIFT</span>
                    </div>
                  </div>
                </div>

                {/* Live-style Forensic Artifact Metadata Stack */}
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="rounded-xl border border-[#1f324a] bg-[#08101d]/90 p-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="uppercase tracking-wider">Evidence Hash Digest</span>
                      <span className="text-[#38bdf8] font-semibold">Verified</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-200 truncate">
                      9f84c2a7d1e04b88...3b7c9e71b
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#1f324a] bg-[#08101d]/90 p-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="uppercase tracking-wider">IPFS Content Identifier</span>
                      <span className="text-sky-300 font-semibold">AES-256</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-200 truncate">
                      bafybeigdyrzt5sfp7udm7...x24k4q
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#1f324a] bg-[#08101d]/90 p-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="uppercase tracking-wider">AI Forensic Triage</span>
                      <span className="text-violet-300 font-semibold">98.4% Match</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1a293e]">
                      <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-[#2594ff] to-[#22d3ee]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Blockchain Custody Chain Strip */}
              <div className="relative rounded-xl border border-[#1e3148] bg-[#09111f]/95 p-3.5">
                <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <span>Immutable Custody Ledger</span>
                  <span className="font-mono text-[#67c8ff]">3 Confirmed Blocks</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div className="rounded-lg border border-[#243b57] bg-[#0f1c30] p-2">
                    <div className="flex items-center gap-1.5 text-[#5cc8ff] font-semibold">
                      <Database size={12} /> Block #1042
                    </div>
                    <div className="mt-1 text-slate-400 truncate">Intake Logged</div>
                  </div>
                  <div className="rounded-lg border border-[#243b57] bg-[#0f1c30] p-2">
                    <div className="flex items-center gap-1.5 text-[#38bdf8] font-semibold">
                      <Link2 size={12} /> Block #1043
                    </div>
                    <div className="mt-1 text-slate-400 truncate">Lab Transfer</div>
                  </div>
                  <div className="rounded-lg border border-[#24594c] bg-[#0f2424] p-2">
                    <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                      <FileCheck2 size={12} /> Block #1044
                    </div>
                    <div className="mt-1 text-slate-300 truncate">Report Anchored</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Glass Badges */}
            <div className="fx-float hidden sm:flex absolute -top-5 -right-4 items-center gap-2 rounded-xl border border-[#2c527d]/80 bg-[#0d192d]/90 px-3.5 py-2 text-xs font-medium text-slate-100 backdrop-blur-md shadow-xl">
              <Sparkles size={14} className="text-[#38bdf8]" />
              <span>AI Metadata Extraction</span>
            </div>
            <div className="fx-float-slow hidden sm:flex absolute -bottom-4 -left-4 items-center gap-2 rounded-xl border border-[#2c527d]/80 bg-[#0d192d]/90 px-3.5 py-2 text-xs font-medium text-slate-100 backdrop-blur-md shadow-xl">
              <Cpu size={14} className="text-[#4b9cff]" />
              <span>Smart Contract Verified</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
