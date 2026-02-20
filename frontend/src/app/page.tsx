'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import HeroScene from '@/components/effects/HeroScene';

// ── Animated counter hook ────────────────────────────────
function useCounter(target: number, duration = 1800) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView || !ref.current) return;
    const start = performance.now();
    const update = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(ease * target);
      if (ref.current) ref.current.textContent = current.toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }, [isInView, target, duration]);

  return ref;
}

// ── Stats data ───────────────────────────────────────────
const STATS = [
  { label: 'In Total Savings', value: 148000, prefix: '$', suffix: '+' },
  { label: 'Active Deals', value: 47, prefix: '', suffix: '' },
  { label: 'Partner Companies', value: 32, prefix: '', suffix: '+' }
];

// ── Categories showcase ──────────────────────────────────
const CATEGORIES = [
  { name: 'Cloud', icon: '☁️' },
  { name: 'Marketing', icon: '📢' },
  { name: 'Analytics', icon: '📊' },
  { name: 'Productivity', icon: '⚡' },
  { name: 'Security', icon: '🔐' },
  { name: 'Design', icon: '🎨' },
  { name: 'DevTools', icon: '🛠️' },
  { name: 'Communication', icon: '💬' }
];

// ── Animated stat component ──────────────────────────────
function AnimatedStat({ label, value, prefix, suffix }: typeof STATS[0]) {
  const counterRef = useCounter(value);
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-slate-300 text-3xl font-display font-700">
        {prefix}<span ref={counterRef}>0</span>{suffix}
      </span>
      <span className="text-slate-500 text-xs font-body uppercase tracking-wider">{label}</span>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* ── Hero Section ─────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden">
        {/* 3D Background */}
        <div className="absolute inset-0 z-0">
          <HeroScene />
        </div>

        {/* Gradient overlay to blend scene into page */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-slate-950/40 via-slate-950/60 to-slate-950" />

        {/* Content */}
        <div className="relative z-20 max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent-500/30 bg-accent-500/10 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse-slow" />
            <span className="text-accent-400 text-xs font-body font-500 uppercase tracking-wider">
              Exclusive Benefits for Startups
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-5xl sm:text-6xl md:text-7xl font-display font-700 text-slate-100 leading-[1.1] mb-6"
          >
            Premium SaaS tools.
            <br />
            <span className="text-gradient">Built-in savings.</span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 font-body leading-relaxed"
          >
            Stop paying full price. Access curated, exclusive deals on cloud services,
            marketing tools, analytics platforms — and more — designed for early-stage teams.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/deals" className="btn-primary text-sm px-8 py-3.5">
              <span>Explore Deals</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/auth" className="btn-secondary text-sm px-8 py-3.5">
              Sign Up Free
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1"
        >
          <span className="text-slate-600 text-xs uppercase tracking-widest">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-0.5 h-6 bg-gradient-to-b from-accent-500 to-transparent rounded-full"
          />
        </motion.div>
      </section>

      {/* ── Stats Bar ────────────────────────────────────── */}
      <section className="relative z-10 bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 py-14">
          <div className="glass rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-around gap-8">
            {STATS.map((stat) => (
              <AnimatedStat key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Value Proposition ────────────────────────────── */}
      <section id="about" className="relative z-10 bg-slate-950 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-3xl sm:text-4xl font-display font-700 text-slate-100 mb-4"
            >
              Everything you need to launch faster
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-slate-500 text-base max-w-xl mx-auto"
            >
              We hand-pick deals from the tools that matter most — so you spend time building, not negotiating.
            </motion.p>
          </div>

          {/* Category Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
              >
                <Link
                  href={`/deals?category=${cat.name.toLowerCase().replace('devtools', 'devtools')}`}
                  className="glass-hover rounded-xl p-5 flex flex-col items-center gap-2 group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                    {cat.icon}
                  </span>
                  <span className="text-slate-300 text-sm font-body font-500 group-hover:text-accent-400 transition-colors">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ─────────────────────────────────── */}
      <section className="relative z-10 bg-slate-950 py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl font-display font-700 text-slate-100 text-center mb-16"
          >
            How it works
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Create an account',
                desc: 'Sign up in seconds. No credit card required.',
                color: 'text-accent-400'
              },
              {
                step: '02',
                title: 'Browse & filter deals',
                desc: 'Search by category, access level, or savings value.',
                color: 'text-emerald-400'
              },
              {
                step: '03',
                title: 'Claim your benefits',
                desc: 'One click to claim. Verify to unlock premium deals.',
                color: 'text-amber-400'
              }
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className="glass-hover rounded-2xl p-6 relative"
              >
                <span className={`text-4xl font-display font-700 ${item.color} opacity-30`}>
                  {item.step}
                </span>
                <h3 className="text-slate-100 font-body font-600 text-base mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-500 text-sm font-body leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────── */}
      <section className="relative z-10 bg-slate-950 py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass rounded-3xl p-10 sm:p-14 border border-accent-500/10"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-700 text-slate-100 mb-4">
              Ready to save on the tools you need?
            </h2>
            <p className="text-slate-500 text-base mb-8 max-w-lg mx-auto">
              Join hundreds of startups already unlocking exclusive SaaS benefits.
            </p>
            <Link href="/deals" className="btn-primary text-sm px-8 py-3.5">
              Browse All Deals
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/[0.06] py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-slate-600 text-xs">© 2025 StartupBene. All rights reserved.</span>
          <div className="flex gap-6">
            <Link href="/deals" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Deals</Link>
            <Link href="/auth" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
