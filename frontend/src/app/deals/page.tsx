'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import DealCard from '@/components/cards/DealCard';
import SkeletonCard from '@/components/cards/SkeletonCard';
import { dealApi } from '@/lib/api';
import type { Deal, DealCategory, AccessLevel } from '@/lib/types';

const CATEGORIES: { label: string; value: DealCategory | '' }[] = [
  { label: 'All', value: '' },
  { label: 'Cloud', value: 'cloud' },
  { label: 'Marketing', value: 'marketing' },
  { label: 'Analytics', value: 'analytics' },
  { label: 'Productivity', value: 'productivity' },
  { label: 'Security', value: 'security' },
  { label: 'Design', value: 'design' },
  { label: 'DevTools', value: 'devtools' },
  { label: 'Communication', value: 'communication' }
];

const ACCESS_FILTERS: { label: string; value: AccessLevel | '' }[] = [
  { label: 'All Access', value: '' },
  { label: 'Public', value: 'public' },
  { label: 'Locked', value: 'locked' }
];

export default function DealsPage() {
  const searchParams = useSearchParams();

  // Filter state
  const [category, setCategory] = useState<DealCategory | ''>(
    (searchParams.get('category') as DealCategory) || ''
  );
  const [access, setAccess] = useState<AccessLevel | ''>('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'newest' | 'savings_asc' | 'savings_desc'>('newest');

  // Data state
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // ── Fetch deals ──────────────────────────────────────
  const fetchDeals = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const res = await dealApi.list({
        category,
        access,
        search,
        page: currentPage,
        limit: 12,
        sort
      });

      if (reset) {
        setDeals(res.data);
        setPage(1);
      } else {
        setDeals((prev) => [...prev, ...res.data]);
      }
      setTotal(res.pagination?.total || 0);
      setHasMore(res.pagination?.hasMore || false);
    } catch (err) {
      console.error('Failed to fetch deals:', err);
    } finally {
      setLoading(false);
    }
  }, [category, access, search, sort, page]);

  // Reset + fetch when filters change
  useEffect(() => {
    setPage(1);
    setDeals([]);
    fetchDeals(true);
  }, [category, access, search, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load more
  const loadMore = () => {
    setPage((p) => p + 1);
  };

  useEffect(() => {
    if (page > 1) fetchDeals(false);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent-500 opacity-[0.04] blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-24 pb-16">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-display font-700 text-slate-100">
            Explore <span className="text-gradient">Deals</span>
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            {total} deal{total !== 1 ? 's' : ''} available
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mb-6"
        >
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
              width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2"
            >
              <circle cx="8" cy="8" r="5" />
              <path d="M12 12l3 3" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search deals by name or description…"
              className="w-full bg-slate-900 border border-white/[0.08] rounded-xl pl-11 pr-4 py-3 text-slate-100 text-sm placeholder-slate-600 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all duration-200"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM5.354 5.354a.5.5 0 01.707 0L8 7.293l1.939-1.939a.5.5 0 11.707.707L8.707 8l1.939 1.939a.5.5 0 01-.707.707L8 8.707 6.061 10.646a.5.5 0 01-.707-.707L7.293 8 5.354 6.061a.5.5 0 010-.707z" />
                </svg>
              </button>
            )}
          </div>
        </motion.div>

        {/* Filters Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className="flex flex-col sm:flex-row gap-3 mb-8"
        >
          {/* Category pills */}
          <div className="flex flex-wrap gap-2 flex-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-body font-500 transition-all duration-200 ${
                  category === cat.value
                    ? 'bg-accent-500 text-slate-950 shadow-glow-accent-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-100 border border-white/[0.06] hover:border-white/[0.12]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Access + Sort */}
          <div className="flex gap-2">
            <select
              value={access}
              onChange={(e) => setAccess(e.target.value as AccessLevel | '')}
              className="bg-slate-900 border border-white/[0.08] rounded-lg px-3 py-1.5 text-slate-300 text-xs focus:outline-none focus:border-accent-500 transition-colors cursor-pointer"
            >
              {ACCESS_FILTERS.map((f) => (
                <option key={f.value} value={f.value} className="bg-slate-900 text-slate-200">
                  {f.label}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="bg-slate-900 border border-white/[0.08] rounded-lg px-3 py-1.5 text-slate-300 text-xs focus:outline-none focus:border-accent-500 transition-colors cursor-pointer"
            >
              <option value="newest" className="bg-slate-900 text-slate-200">Newest</option>
              <option value="savings_desc" className="bg-slate-900 text-slate-200">Highest Savings</option>
              <option value="savings_asc" className="bg-slate-900 text-slate-200">Lowest Savings</option>
            </select>
          </div>
        </motion.div>

        {/* Deals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {loading && deals.length === 0 ? (
              Array.from({ length: 6 }).map((_, i) => (
                <motion.div
                  key={`skel-${i}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.06 }}
                >
                  <SkeletonCard />
                </motion.div>
              ))
            ) : (
              deals.map((deal, i) => (
                <motion.div
                  key={deal._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.06, 0.3) }}
                >
                  <DealCard deal={deal} />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {!loading && deals.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-slate-500 text-base">No deals match your filters.</p>
            <p className="text-slate-600 text-sm mt-1">Try adjusting your search or category.</p>
          </motion.div>
        )}

        {/* Load More */}
        {hasMore && !loading && (
          <div className="text-center mt-8">
            <button
              onClick={loadMore}
              className="btn-secondary"
            >
              Load more deals
            </button>
          </div>
        )}

        {/* Loading indicator for subsequent pages */}
        {loading && deals.length > 0 && (
          <div className="flex justify-center mt-6">
            <svg className="animate-spin w-5 h-5 text-accent-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
