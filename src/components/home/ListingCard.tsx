'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Listing } from '@/types';
import InspectionBadge from '@/components/ui/InspectionBadge';
import { supabase } from '@/lib/supabase';
import { getUserKey } from '@/lib/userKey';

function formatPrice(price: number) {
  return (price / 10000).toFixed(0) + '만원';
}
function formatMileage(m: number) {
  return m.toLocaleString() + 'km';
}

const FALLBACK_PLACEHOLDER = '/bike-placeholder.svg';

function getValidSrc(images: string[]): string | null {
  const src = images.find((s) => typeof s === 'string' && s.trim() !== '');
  return src ?? null;
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(listing.likes);
  const [imgError, setImgError] = useState(false);
  const [pending, setPending] = useState(false);

  const imgSrc = getValidSrc(listing.images);

  // 내 찜 여부 초기 확인
  useEffect(() => {
    const key = getUserKey();
    if (!key) return;
    supabase
      .from('likes')
      .select('id')
      .eq('listing_id', listing.id)
      .eq('user_key', key)
      .maybeSingle()
      .then(({ data }) => { if (data) setLiked(true); });
  }, [listing.id]);

  async function handleLike(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (pending) return;

    const key = getUserKey();
    const nextLiked = !liked;
    // Optimistic UI
    setLiked(nextLiked);
    setLikeCount((c) => (nextLiked ? c + 1 : Math.max(0, c - 1)));
    setPending(true);

    if (nextLiked) {
      const { error } = await supabase.from('likes').insert({ listing_id: listing.id, user_key: key });
      if (error) {
        console.error('[like insert error]', JSON.stringify(error, null, 2));
        setLiked(false);
        setLikeCount((c) => Math.max(0, c - 1));
      }
    } else {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('listing_id', listing.id)
        .eq('user_key', key);
      if (error) {
        console.error('[like delete error]', JSON.stringify(error, null, 2));
        setLiked(true);
        setLikeCount((c) => c + 1);
      }
    }
    setPending(false);
  }

  return (
    <Link href={`/listing/${listing.id}`} className="block">
      <div
        className="bg-white rounded-xl overflow-hidden transition-all active:opacity-80"
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
      >
        {/* Image */}
        <div className="relative bg-gray-100" style={{ aspectRatio: '4/3' }}>
          {imgSrc && !imgError ? (
            <Image
              src={imgSrc}
              alt={listing.title}
              fill
              className="object-cover"
              sizes="(max-width: 480px) 50vw, 240px"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 gap-1">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21,15 16,10 5,21" />
              </svg>
              <span style={{ fontSize: 10, color: '#bbb' }}>사진 없음</span>
            </div>
          )}
          {listing.inspected && (
            <div className="absolute top-2 left-2">
              <InspectionBadge size="sm" />
            </div>
          )}
          <button
            onClick={handleLike}
            className="absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-90"
            style={{ background: 'rgba(255,255,255,0.85)' }}
          >
            <svg
              width="18" height="18" viewBox="0 0 24 24"
              fill={liked ? '#e74c3c' : 'none'}
              stroke={liked ? '#e74c3c' : '#7f8c8d'}
              strokeWidth="2"
              style={{ transition: 'all 0.15s ease' }}
            >
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
          </button>
        </div>

        {/* Info */}
        <div className="p-3">
          <p className="text-sm font-medium text-gray-800 truncate">{listing.title}</p>
          <p className="mt-0.5 font-bold text-base" style={{ color: '#2c3e50' }}>
            {formatPrice(listing.price)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {listing.year}년 &middot; {formatMileage(listing.mileage)} &middot; {listing.displacement}cc
          </p>
          <div className="mt-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7f8c8d" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {listing.location}
            </div>
            <div className="flex items-center gap-0.5 text-xs text-gray-400">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
              {likeCount}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
