'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { dealApi, claimApi } from '@/lib/api';
import type { Deal } from '@/lib/types';

export default function DealDetailPage() {
  const { dealId } = useParams<{ dealId: string }>();
  const router = useRouter();
  const { user, token, verify } = useAuth();

  const [deal, setDeal] = useState<Deal | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Claim state
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // Fetch deal
  useEffect(() => {
    if (!dealId) return;
    dealApi
      .getById(dealId)
      .then((res) => setDeal(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [dealId]);

  // ── Claim handler ──────────────────────────────────────
  const handleClaim = async () => {
    if (!token || !deal) return;
    setClaiming(true);
    setClaimError('');
    try {
      await claimApi.create(deal._id, token);
      setClaimSuccess(true);
    } catch (err: unknown) {
      setClaimError(err instanceof Error ? err.message : 'Failed to claim deal.');
    } finally {
      setClaiming(false);
    }
  };

  // ── Verify handler ─────────────────────────────────────
  const handleVerify = async () => {
    setVerifying(true);
    setClaimError('');
    try {
      await verify();
    } catch (err: unknown) {
      setClaimError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  // ── Loading ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Navbar />
        <svg className="animate-spin w-8 h-8 text-accent-400" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      </div>
    );
  }

  // ── Not found ──────────────────────────────────────────
  if (notFound || !deal) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4">
        <Navbar />
        <div className="text-center">
          <p className="text-6xl mb-4">🔗</p>
          <h1 className="text-slate-100 font-display text-2xl font-600 mb-2">Deal not found</h1>
          <p className="text-slate-500 text-sm mb-6">This deal may have been removed or is no longer active.</p>
          <Link href="/deals" className="btn-primary">Back to Deals</Link>
        </div>
      </div>
    );
  }

  const isLocked = deal.accessLevel === 'locked';
  const needsVerification = isLocked && user && !user.verified;
  const canClaim = user && (!isLocked || user.verified);

  // ── Render ─────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Background accent */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-accent-500 opacity-[0.05] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 pt-24 pb-16">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-center gap-2 text-slate-600 text-xs mb-8"
        >
          <Link href="/deals" className="hover:text-slate-400 transition-colors">Deals</Link>
          <span>/</span>
          <span className="text-slate-500">{deal.title}</span>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Main Content ────────────────────────────── */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Header badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-body font-500 capitalize">
                  {deal.category}
                </span>
                {isLocked && (
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#fbbf24" strokeWidth="2">
                      <rect x="2" y="5" width="8" height="6" rx="1" />
                      <path d="M4 5V3.5a2 2 0 014 0V5" strokeLinecap="round" />
                    </svg>
                    <span className="text-amber-400 text-xs font-body font-500">Verification Required</span>
                  </span>
                )}
                {!isLocked && (
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#34d399" strokeWidth="2">
                      <circle cx="6" cy="6" r="5" />
                      <path d="M4 6l1.5 1.5L8 4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-emerald-400 text-xs font-body font-500">Open Access</span>
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-display font-700 text-slate-100 mb-3">
                {deal.title}
              </h1>

              {/* Partner */}
              <p className="text-slate-500 text-sm mb-6">
                Offered by <span className="text-slate-300 font-500">{deal.partner.name}</span>
                {deal.partner.website && (
                  <>
                    {' · '}
                    <a
                      href={deal.partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-400 hover:text-accent-300 transition-colors"
                    >
                      Visit website →
                    </a>
                  </>
                )}
              </p>

              {/* Description */}
              <div className="glass rounded-2xl p-6 mb-6">
                <h2 className="text-slate-300 font-body font-600 text-sm uppercase tracking-wider mb-3">
                  About this deal
                </h2>
                <p className="text-slate-400 text-sm leading-relaxed">{deal.description}</p>
              </div>

              {/* Eligibility */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-slate-300 font-body font-600 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M7 1l1.5 3 3.3.5-2.4 2.3.6 3.2L7 8.5 4 10l.6-3.2L2.2 4.5 5.5 4z" strokeLinejoin="round" />
                  </svg>
                  Eligibility
                </h2>
                <p className="text-slate-500 text-sm leading-relaxed">{deal.eligibilityConditions}</p>
              </div>
            </motion.div>
          </div>

          {/* ── Sidebar: Claim Card ────────────────────── */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass rounded-2xl p-6 sticky top-24"
            >
              {/* Value */}
              <div className="text-center mb-6">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Deal Value</p>
                <p className="text-accent-400 font-display text-2xl font-700">{deal.dealValue}</p>
                <p className="text-slate-600 text-xs mt-1">
                  ~${deal.estimatedSavings.toLocaleString()} in savings
                </p>
              </div>

              <div className="border-t border-white/[0.06] pt-5">
                {/* Success */}
                <AnimatePresence>
                  {claimSuccess && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <p className="text-emerald-400 font-body font-600 text-sm">Deal Claimed!</p>
                      <p className="text-slate-500 text-xs mt-1">Check your dashboard for status.</p>
                      <Link href="/dashboard" className="btn-primary text-xs px-4 py-2 mt-4 w-full justify-center">
                        View Dashboard
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error */}
                <AnimatePresence>
                  {claimError && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-rose-400 text-xs mb-4"
                    >
                      {claimError}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Not logged in */}
                {!user && !claimSuccess && (
                  <div className="text-center">
                    <p className="text-slate-500 text-xs mb-4">
                      Sign in to claim this deal.
                    </p>
                    <Link href="/auth" className="btn-primary text-xs px-4 py-2 w-full justify-center">
                      Sign In
                    </Link>
                  </div>
                )}

                {/* Needs verification */}
                {needsVerification && !claimSuccess && (
                  <div className="text-center">
                    <p className="text-slate-500 text-xs mb-4">
                      This deal requires account verification to claim.
                    </p>
                    <button
                      onClick={handleVerify}
                      disabled={verifying}
                      className="btn-primary text-xs px-4 py-2 w-full justify-center disabled:opacity-50"
                    >
                      {verifying ? 'Verifying…' : 'Verify Account'}
                    </button>
                  </div>
                )}

                {/* Can claim */}
                {canClaim && !claimSuccess && (
                  <button
                    onClick={handleClaim}
                    disabled={claiming}
                    className="btn-primary text-sm px-4 py-3 w-full justify-center disabled:opacity-50"
                  >
                    {claiming ? (
                      <>
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                        </svg>
                        Claiming…
                      </>
                    ) : (
                      'Claim This Deal'
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
