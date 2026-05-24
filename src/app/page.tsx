'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Category, Listing } from '@/types';
import { supabase } from '@/lib/supabase';
import { mapListing } from '@/lib/mapListing';
import ListingCard from '@/components/home/ListingCard';
import CategoryTabs from '@/components/home/CategoryTabs';
import FilterBar from '@/components/home/FilterBar';
import SkeletonCard from '@/components/ui/SkeletonCard';
import BottomNav from '@/components/layout/BottomNav';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category>('전체');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  async function fetchListings() {
    setLoading(true);
    setError(false);

    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[fetchListings error]', JSON.stringify(error, null, 2));
      setError(true);
      setLoading(false);
      return;
    }

    const rows = data ?? [];

    // likes 테이블에서 각 매물의 찜 수 집계
    let likeCountMap: Record<string, number> = {};
    if (rows.length > 0) {
      const ids = rows.map((r) => r.id);
      const { data: likeRows } = await supabase
        .from('likes')
        .select('listing_id')
        .in('listing_id', ids);
      for (const l of likeRows ?? []) {
        likeCountMap[l.listing_id] = (likeCountMap[l.listing_id] ?? 0) + 1;
      }
    }

    setListings(rows.map((r) => mapListing(r, likeCountMap[r.id] ?? 0)));
    setLoading(false);
  }

  useEffect(() => { fetchListings(); }, []);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 4); }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filtered = activeCategory === '전체'
    ? listings
    : listings.filter((l) => l.category === activeCategory);

  return (
    <div className="min-h-screen pb-20" style={{ background: '#f5f7fa', maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white transition-shadow"
        style={{ boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,0.10)' : 'none' }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-1.5">
            <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="16" fill="#2c3e50" />
              <path d="M8 20 Q16 10 24 20" stroke="#3498db" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <circle cx="16" cy="13" r="3.5" fill="#e74c3c" />
              <path d="M10 22 h12" stroke="#ecf0f1" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="font-black text-xl tracking-tight" style={{ color: '#2c3e50' }}>바팅</span>
            <span className="text-xs font-bold px-1.5 py-0.5 rounded" style={{ background: '#3498db', color: '#fff', letterSpacing: '0.05em' }}>
              BATING
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/search" className="w-10 h-10 flex items-center justify-center rounded-full transition-all active:bg-gray-100">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2c3e50" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </Link>
            <button className="relative w-10 h-10 flex items-center justify-center rounded-full transition-all active:bg-gray-100">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2c3e50" strokeWidth="2">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full border border-white" style={{ background: '#e74c3c' }} />
            </button>
          </div>
        </div>
        <CategoryTabs active={activeCategory} onChange={setActiveCategory} />
        <FilterBar />
      </header>

      {/* Feed */}
      <main className="px-4 pt-3 pb-6">
        {!loading && !error && (
          <p className="text-xs text-gray-400 mb-3">
            총 <span className="font-semibold" style={{ color: '#2c3e50' }}>{filtered.length}대</span> 매물
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#dde3ea" strokeWidth="1.2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><circle cx="12" cy="16" r="1" fill="#dde3ea" />
            </svg>
            <p className="text-sm">데이터를 불러오지 못했어요</p>
            <button
              onClick={fetchListings}
              className="text-xs font-medium px-4 py-2 rounded-full"
              style={{ background: '#3498db', color: '#fff' }}
            >
              다시 시도
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : filtered.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
        </div>

        {!loading && !error && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#dde3ea" strokeWidth="1.2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p className="text-sm">
              {listings.length === 0 ? '아직 등록된 매물이 없어요' : '해당 카테고리 매물이 없어요'}
            </p>
            {listings.length === 0 && (
              <Link
                href="/sell"
                className="mt-1 text-xs font-medium px-4 py-2 rounded-full"
                style={{ background: '#3498db', color: '#fff' }}
              >
                첫 매물 등록하기
              </Link>
            )}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
