'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { claimApi } from '@/lib/api';
import type { Claim } from '@/lib/types';

// ── Status badge colours ─────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  pending: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  approved: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  rejected: 'text-rose-400 bg-rose-400/10 border-rose-400/20'
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, loading: authLoading, verify } = useAuth();

  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  // Guard: redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
  }, [user, authLoading, router]);

  // Fetch claims
  useEffect(() => {
    if (!token) return;
    claimApi
      .getMy(token)
      .then((res) => setClaims(res.data))
      .catch(() => setClaims([]))
      .finally(() => setLoading(false));
  }, [token]);

  // Verify handler
  const handleVerify = async () => {
    setVerifying(true);
    setVerifyError('');
    try {
      await verify();
    } catch (err: unknown) {
      setVerifyError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  // Show nothing while auth resolves
  if (authLoading || !user) return null;

  // ── Computed stats ───────────────────────────────────
  const totalSavings = claims
    .filter((c) => c.status === 'approved')
    .reduce((sum, c) => sum + (c.deal.estimatedSavings || 0), 0);

  const approvedCount = claims.filter((c) => c.status === 'approved').length;
  const pendingCount = claims.filter((c) => c.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-500 opacity-[0.04] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-24 pb-16">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-display font-700 text-slate-100">
            Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">Welcome back, {user.name}</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Sidebar: Profile ──────────────────────── */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            {/* Profile card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-12 rounded-full bg-accent-500/20 border-2 border-accent-500/40 flex items-center justify-center">
                  <span className="text-accent-400 font-display font-700 text-lg">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-slate-100 font-body font-600 text-sm">{user.name}</p>
                  <p className="text-slate-600 text-xs">{user.email}</p>
                </div>
              </div>

              {/* Verification status */}
              {user.verified ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#34d399" strokeWidth="2">
                    <circle cx="7" cy="7" r="6" />
                    <path d="M4.5 7l1.5 1.5L9.5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-emerald-400 text-xs font-body font-500">Account Verified</span>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 mb-3">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#fbbf24" strokeWidth="2">
                      <circle cx="7" cy="7" r="6" />
                      <path d="M7 4v3M7 9v.5" strokeLinecap="round" />
                    </svg>
                    <span className="text-amber-400 text-xs font-body font-500">Not Verified</span>
                  </div>
                  <p className="text-slate-600 text-xs mb-3">
                    Verify to unlock premium deals.
                  </p>
                  {verifyError && (
                    <p className="text-rose-400 text-xs mb-2">{verifyError}</p>
                  )}
                  <button
                    onClick={handleVerify}
                    disabled={verifying}
                    className="btn-primary text-xs px-4 py-2 w-full justify-center disabled:opacity-50"
                  >
                    {verifying ? 'Verifying…' : 'Verify Now'}
                  </button>
                </div>
              )}
            </motion.div>

            {/* Stats mini-cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="grid grid-cols-2 gap-3"
            >
              <div className="glass rounded-xl p-4 text-center">
                <p className="text-slate-100 font-display font-700 text-xl">{approvedCount}</p>
                <p className="text-slate-600 text-xs mt-0.5">Approved</p>
              </div>
              <div className="glass rounded-xl p-4 text-center">
                <p className="text-slate-100 font-display font-700 text-xl">{pendingCount}</p>
                <p className="text-slate-600 text-xs mt-0.5">Pending</p>
              </div>
            </motion.div>

            {/* Total savings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="glass rounded-xl p-4 border border-accent-500/10"
            >
              <p className="text-slate-600 text-xs uppercase tracking-wider mb-1">Total Savings</p>
              <p className="text-accent-400 font-display font-700 text-2xl">
                ${totalSavings.toLocaleString()}
              </p>
            </motion.div>
          </div>

          {/* ── Main: Claimed Deals ────────────────────── */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-slate-100 font-body font-600 text-sm uppercase tracking-wider">
                  My Claimed Deals
                </h2>
                <Link href="/deals" className="text-accent-400 hover:text-accent-300 text-xs transition-colors">
                  Browse more →
                </Link>
              </div>

              {/* Loading skeleton */}
              {loading && (
                <div className="flex flex-col gap-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton rounded-xl h-24 animate-pulse" />
                  ))}
                </div>
              )}

              {/* Empty state */}
              {!loading && claims.length === 0 && (
                <div className="glass rounded-2xl p-10 text-center">
                  <p className="text-4xl mb-3">📦</p>
                  <p className="text-slate-400 text-sm">No claimed deals yet.</p>
                  <p className="text-slate-600 text-xs mt-1 mb-4">
                    Start by exploring available deals.
                  </p>
                  <Link href="/deals" className="btn-primary text-xs px-4 py-2">
                    Explore Deals
                  </Link>
                </div>
              )}

              {/* Claims list */}
              {!loading && claims.length > 0 && (
                <div className="flex flex-col gap-3">
                  {claims.map((claim, i) => (
                    <motion.div
                      key={claim._id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: i * 0.08 }}
                      className="glass-hover rounded-xl p-4 group"
                    >
                      <Link href={`/deals/${claim.deal._id}`} className="block">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0 mr-4">
                            {/* Category + Status */}
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="text-slate-600 text-xs capitalize">{claim.deal.category}</span>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-body font-500 ${
                                  STATUS_STYLES[claim.status]
                                }`}
                              >
                                {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                              </span>
                            </div>

                            {/* Title */}
                            <p className="text-slate-100 font-body font-600 text-sm truncate group-hover:text-accent-400 transition-colors">
                              {claim.deal.title}
                            </p>

                            {/* Partner */}
                            <p className="text-slate-600 text-xs mt-0.5">{claim.deal.partner.name}</p>
                          </div>

                          {/* Value */}
                          <div className="text-right flex-shrink-0">
                            <p className="text-accent-400 font-body font-600 text-sm">
                              {claim.deal.dealValue}
                            </p>
                            <p className="text-slate-600 text-xs mt-0.5">
                              {new Date(claim.claimedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
