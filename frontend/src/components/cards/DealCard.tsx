'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Deal } from '@/lib/types';

// ── Category colours ─────────────────────────────────────
const CAT_COLORS: Record<string, string> = {
  cloud: 'text-sky-400 bg-sky-400/10',
  marketing: 'text-violet-400 bg-violet-400/10',
  analytics: 'text-amber-400 bg-amber-400/10',
  productivity: 'text-emerald-400 bg-emerald-400/10',
  security: 'text-rose-400 bg-rose-400/10',
  design: 'text-pink-400 bg-pink-400/10',
  devtools: 'text-cyan-400 bg-cyan-400/10',
  communication: 'text-orange-400 bg-orange-400/10'
};

interface DealCardProps {
  deal: Deal;
}

export default function DealCard({ deal }: DealCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const isLocked = deal.accessLevel === 'locked';

  // ── 3D tilt on mouse move ──────────────────────────────
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
    const y = -((e.clientX - rect.left) / rect.width - 0.5) * 12;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHovered(false);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transformStyle: 'preserve-3d',
        transition: hovered ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out'
      }}
      className="relative group cursor-pointer"
    >
      <Link href={`/deals/${deal._id}`} className="block">
        <div
          className={`relative glass-hover rounded-2xl p-5 h-full shadow-card hover:shadow-card-hover transition-shadow duration-300 ${
            isLocked ? 'border-slate-700/50' : ''
          }`}
        >
          {/* Locked overlay */}
          {isLocked && (
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-transparent via-slate-950/20 to-slate-950/40 pointer-events-none z-10" />
          )}

          {/* Top row: badge + lock icon */}
          <div className="flex items-start justify-between mb-4">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-body font-500 ${
                CAT_COLORS[deal.category] || 'text-slate-400 bg-slate-800'
              }`}
            >
              {deal.category.charAt(0).toUpperCase() + deal.category.slice(1)}
            </span>

            {isLocked && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#fbbf24" strokeWidth="2">
                  <rect x="2" y="5" width="8" height="6" rx="1" />
                  <path d="M4 5V3.5a2 2 0 014 0V5" strokeLinecap="round" />
                </svg>
                <span className="text-amber-400 text-xs font-body font-500">Locked</span>
              </div>
            )}
          </div>

          {/* Partner name */}
          <p className="text-slate-500 text-xs font-body mb-2 uppercase tracking-wider">
            {deal.partner.name}
          </p>

          {/* Title */}
          <h3 className="text-slate-100 font-body font-600 text-sm leading-snug mb-2 group-hover:text-accent-400 transition-colors duration-200">
            {deal.title}
          </h3>

          {/* Description */}
          <p className="text-slate-500 text-xs leading-relaxed mb-4 line-clamp-2">
            {deal.description}
          </p>

          {/* Value badge */}
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500/10 border border-accent-500/20">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#2dd4bf" strokeWidth="2">
                <path d="M6 1l1.5 3 3.3.5-2.4 2.3.6 3.2L6 8.5 3 10l.6-3.2L1.2 4.5 4.5 4z" strokeLinejoin="round" />
              </svg>
              <span className="text-accent-400 text-xs font-body font-600">{deal.dealValue}</span>
            </div>

            {/* Arrow */}
            <motion.svg
              width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
              strokeWidth="2" className="text-slate-600 group-hover:text-accent-400 transition-colors"
              animate={{ x: hovered ? 2 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
