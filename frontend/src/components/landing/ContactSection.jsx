import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Send, Shield } from 'lucide-react';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function ContactSection({ notify }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setError('Please complete your name, email, subject, and message before sending.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitted(true);
    setForm(INITIAL_FORM);
    if (notify) {
      notify('Inquiry recorded in demo mode. Thank you for contacting ForenIX.');
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-[#080d18] py-20 sm:py-24 border-t border-[#141f30]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left info */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#223954] bg-[#0e192a] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5cc8ff]">
              Contact & Inquiries
            </div>
            <h2 className="mt-4 font-['Manrope'] text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
              Connect with the ForenIX Team
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
              Have questions about ForenIX&apos;s blockchain custody model, cryptographic evidence
              storage, or forensic laboratory workflows? Send us a message below.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-xl border border-[#1d2b3e] bg-[#0d1626]/80 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#264a74] bg-[#10233d] text-[#5cc8ff]">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100">Platform Support Desk</div>
                  <div className="mt-0.5 text-xs text-slate-400">contact@forenix.gov</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#1d2b3e] bg-[#0d1626]/80 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#264a74] bg-[#10233d] text-[#38bdf8]">
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100">Digital Forensics Division</div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    Central Cyber Investigation &amp; Evidence Unit
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#1d2b3e] bg-[#0d1626]/80 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#264a74] bg-[#10233d] text-[#7dd3fc]">
                  <Shield size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100">Authorized Portal Access</div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    Personnel account requests are provisioned by your Police IT Officer.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#1e2e44] bg-[#0c1524]/90 p-6 sm:p-8 shadow-[0_20px_55px_rgba(0,0,0,0.45)] backdrop-blur-md">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
                    <CheckCircle2 size={28} />
                  </div>
                  <h3 className="mt-5 font-['Manrope'] text-xl font-bold text-slate-50">
                    Message Received (Demo Mode)
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-slate-400">
                    Thank you for reaching out to ForenIX. This public contact form runs in
                    frontend demonstration mode with no backend submission.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#2c4a6e] bg-[#102138] px-5 py-2.5 text-xs font-semibold text-[#7dd3fc] transition-colors hover:border-[#4b9cff] hover:text-white"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-xs font-semibold text-slate-300"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Officer / Researcher Name"
                        value={form.name}
                        onChange={handleChange('name')}
                        className="w-full rounded-xl border border-[#24364d] bg-[#08101c] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-[#4b9cff] focus:ring-2 focus:ring-[#4b9cff]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-xs font-semibold text-slate-300"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        placeholder="name@agency.gov"
                        value={form.email}
                        onChange={handleChange('email')}
                        className="w-full rounded-xl border border-[#24364d] bg-[#08101c] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-[#4b9cff] focus:ring-2 focus:ring-[#4b9cff]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-2 block text-xs font-semibold text-slate-300"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="Architecture inquiry, lab deployment, or general question"
                      value={form.subject}
                      onChange={handleChange('subject')}
                      className="w-full rounded-xl border border-[#24364d] bg-[#08101c] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-[#4b9cff] focus:ring-2 focus:ring-[#4b9cff]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-xs font-semibold text-slate-300"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="Write your message here..."
                      value={form.message}
                      onChange={handleChange('message')}
                      className="w-full resize-y rounded-xl border border-[#24364d] bg-[#08101c] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-[#4b9cff] focus:ring-2 focus:ring-[#4b9cff]/20"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
                    >
                      {error}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-[11px] text-slate-500">
                      Frontend demonstration form · No external data transmitted
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#4ba8ff] bg-gradient-to-b from-[#2594ff] to-[#176dc9] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(37,148,255,0.35)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5"
                    >
                      <Send size={15} />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
