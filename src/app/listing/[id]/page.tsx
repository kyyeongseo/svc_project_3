'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Listing } from '@/types';
import { supabase } from '@/lib/supabase';
import { getUserKey } from '@/lib/userKey';
import { mapListing } from '@/lib/mapListing';
import ImageGallery from '@/components/listing/ImageGallery';
import InspectionModal from '@/components/listing/InspectionModal';
import InspectionBadge from '@/components/ui/InspectionBadge';

function formatPrice(p: number) { return p.toLocaleString() + '원'; }
function formatMileage(m: number) { return m.toLocaleString() + 'km'; }
function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return '오늘';
  if (days < 7) return `${days}일 전`;
  if (days < 30) return `${Math.floor(days / 7)}주 전`;
  return `${Math.floor(days / 30)}개월 전`;
}

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [showInspection, setShowInspection] = useState(false);
  const [expandDesc, setExpandDesc] = useState(false);
  const [expandInfo, setExpandInfo] = useState(true);

  // 매물 fetch
  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) {
        console.error('[listing fetch error]', JSON.stringify(error, null, 2));
        setNotFound(true);
      } else {
        // likes 테이블에서 찜 수 카운트 (likes_count 컬럼 없음)
        const { count: likeCount } = await supabase
          .from('likes')
          .select('*', { count: 'exact', head: true })
          .eq('listing_id', id);
        setListing(mapListing(data, likeCount ?? 0));
      }
      setLoading(false);
    }
    load();
  }, [id]);

  // 찜 여부 확인
  useEffect(() => {
    const key = getUserKey();
    if (!key) return;
    supabase
      .from('likes')
      .select('id')
      .eq('listing_id', id)
      .eq('user_key', key)
      .maybeSingle()
      .then(({ data }) => { if (data) setLiked(true); });
  }, [id]);

  async function toggleLike() {
    if (!listing || likePending) return;
    const key = getUserKey();
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikePending(true);

    if (nextLiked) {
      const { error } = await supabase.from('likes').insert({ listing_id: id, user_key: key });
      if (!error) {
        setListing({ ...listing, likes: listing.likes + 1 });
      } else {
        console.error('[like insert error]', JSON.stringify(error, null, 2));
        setLiked(false);
      }
    } else {
      const { error } = await supabase.from('likes').delete().eq('listing_id', id).eq('user_key', key);
      if (!error) {
        setListing({ ...listing, likes: Math.max(0, listing.likes - 1) });
      } else {
        console.error('[like delete error]', JSON.stringify(error, null, 2));
        setLiked(true);
      }
    }
    setLikePending(false);
  }

  // 로딩
  if (loading) {
    return (
      <div className="flex flex-col min-h-screen" style={{ maxWidth: 480, margin: '0 auto' }}>
        <div className="animate-pulse">
          <div className="bg-gray-200" style={{ aspectRatio: '4/3' }} />
          <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-6 bg-gray-200 rounded w-3/4" />
            <div className="h-8 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3" style={{ maxWidth: 480, margin: '0 auto' }}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#dde3ea" strokeWidth="1.2">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <p className="text-gray-400 text-sm">매물을 찾을 수 없어요</p>
        <button onClick={() => router.push('/')} className="text-sm font-medium" style={{ color: '#3498db' }}>
          홈으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28" style={{ background: '#f5f7fa', maxWidth: 480, margin: '0 auto' }}>
      {/* 상단 플로팅 버튼 */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-4" style={{ maxWidth: 480, margin: '0 auto' }}>
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.35)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>
        <button className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.35)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
        </button>
      </div>

      {/* 이미지 갤러리 */}
      <ImageGallery images={listing.images.length ? listing.images : ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80']} title={listing.title} />

      <div className="bg-white">
        {/* 검수 배너 */}
        {listing.inspected && listing.inspection && (
          <button
            onClick={() => setShowInspection(true)}
            className="w-full flex items-center justify-between px-4 py-3 transition-all active:opacity-80"
            style={{ background: '#f0faf4', borderBottom: '1px solid #e8f5e9' }}
          >
            <div className="flex items-center gap-2">
              <InspectionBadge size="lg" />
              <span className="text-sm text-gray-600">상세 검수 내역 보기</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#27ae60" strokeWidth="2.5">
              <polyline points="9,18 15,12 9,6" />
            </svg>
          </button>
        )}

        {/* 제목 & 가격 */}
        <div className="px-4 pt-4 pb-3">
          <p className="text-xs text-gray-400 mb-1">{listing.category} · {listing.manufacturer}</p>
          <h1 className="text-lg font-bold leading-snug" style={{ color: '#2c3e50' }}>{listing.title}</h1>
          <p className="mt-2 text-2xl font-black" style={{ color: '#2c3e50' }}>{formatPrice(listing.price)}</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
            {[
              { icon: '📅', label: `${listing.year}년식` },
              { icon: '🛣', label: formatMileage(listing.mileage) },
              { icon: '⚙️', label: `${listing.displacement}cc` },
              { icon: '🎨', label: listing.color },
            ].map((item) => (
              <span key={item.label} className="text-xs text-gray-500">{item.icon} {item.label}</span>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7f8c8d" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {listing.location}
            </div>
            <span>·</span>
            <span>{timeAgo(listing.createdAt)}</span>
            <span>·</span>
            <span>조회 {listing.views}</span>
          </div>
        </div>

        <div className="h-2" style={{ background: '#f5f7fa' }} />

        {/* 판매자 */}
        <div className="px-4 py-4 flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
            <Image src={listing.seller.profileImage || 'https://i.pravatar.cc/100'} alt={listing.seller.nickname} fill className="object-cover" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm" style={{ color: '#2c3e50' }}>{listing.seller.nickname}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill={i < Math.round(listing.seller.trustScore) ? '#f39c12' : '#ddd'}>
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                ))}
              </div>
              <span className="text-xs text-gray-400">{listing.seller.trustScore.toFixed(1)} · 판매 {listing.seller.salesCount}건</span>
            </div>
          </div>
          <button className="text-xs font-medium px-3 py-2 rounded-lg border" style={{ borderColor: '#dde3ea', color: '#7f8c8d' }}>
            판매자 정보
          </button>
        </div>

        <div className="h-2" style={{ background: '#f5f7fa' }} />

        {/* 차량 정보 */}
        <div className="px-4 py-4">
          <button onClick={() => setExpandInfo(!expandInfo)} className="w-full flex items-center justify-between mb-3">
            <h2 className="text-base font-bold" style={{ color: '#2c3e50' }}>차량 정보</h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7f8c8d" strokeWidth="2"
              style={{ transform: expandInfo ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
              <polyline points="6,9 12,15 18,9" />
            </svg>
          </button>
          {expandInfo && (
            <div className="rounded-xl overflow-hidden border" style={{ borderColor: '#ecf0f1' }}>
              {[
                { label: '제조사', value: listing.manufacturer },
                { label: '모델', value: listing.model },
                { label: '배기량', value: `${listing.displacement}cc` },
                { label: '연식', value: `${listing.year}년` },
                { label: '주행거리', value: formatMileage(listing.mileage) },
                { label: '색상', value: listing.color },
                { label: '사고이력', value: listing.accident ? '있음' : '없음', highlight: listing.accident },
                { label: '정비이력', value: listing.maintenance },
              ].map(({ label, value, highlight }, i) => (
                <div key={label} className="flex items-center px-4 py-3"
                  style={{ background: i % 2 === 0 ? '#fff' : '#fafbfc', borderTop: i > 0 ? '1px solid #f0f0f0' : 'none' }}>
                  <span className="text-sm text-gray-400 w-24 flex-shrink-0">{label}</span>
                  <span className="text-sm font-medium" style={{ color: highlight ? '#e74c3c' : '#2c3e50' }}>{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 옵션 */}
        {listing.options.length > 0 && (
          <>
            <div className="h-px mx-4" style={{ background: '#f0f0f0' }} />
            <div className="px-4 py-4">
              <h2 className="text-base font-bold mb-3" style={{ color: '#2c3e50' }}>옵션</h2>
              <div className="flex flex-wrap gap-2">
                {listing.options.map((opt) => (
                  <span key={opt} className="text-xs px-3 py-1.5 rounded-full font-medium" style={{ background: '#eaf4fb', color: '#3498db' }}>
                    {opt}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="h-2" style={{ background: '#f5f7fa' }} />

        {/* 설명 */}
        <div className="px-4 py-4">
          <h2 className="text-base font-bold mb-3" style={{ color: '#2c3e50' }}>상세 설명</h2>
          <p className="text-sm leading-relaxed text-gray-600"
            style={{
              display: '-webkit-box', WebkitLineClamp: expandDesc ? 'unset' : 3,
              WebkitBoxOrient: 'vertical', overflow: expandDesc ? 'visible' : 'hidden',
            } as React.CSSProperties}>
            {listing.description}
          </p>
          {listing.description.length > 80 && (
            <button onClick={() => setExpandDesc(!expandDesc)} className="mt-2 text-xs font-medium" style={{ color: '#3498db' }}>
              {expandDesc ? '접기' : '더 보기'}
            </button>
          )}
        </div>
      </div>

      {/* 하단 액션 바 */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center gap-3 px-4 py-3 bg-white border-t"
        style={{ maxWidth: 480, margin: '0 auto', borderColor: '#ecf0f1', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <button
          onClick={toggleLike}
          disabled={likePending}
          className="w-12 h-12 flex-shrink-0 rounded-xl border flex items-center justify-center transition-all active:scale-95"
          style={{ borderColor: liked ? '#e74c3c' : '#ecf0f1' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24"
            fill={liked ? '#e74c3c' : 'none'}
            stroke={liked ? '#e74c3c' : '#7f8c8d'}
            strokeWidth="2" style={{ transition: 'all 0.15s ease' }}>
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
        </button>
        <button className="flex-1 h-12 rounded-xl text-white font-bold text-sm transition-all active:opacity-80" style={{ background: '#3498db' }}>
          채팅하기
        </button>
        <button className="w-12 h-12 flex-shrink-0 rounded-xl border flex items-center justify-center transition-all active:opacity-70" style={{ borderColor: '#ecf0f1' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2c3e50" strokeWidth="2">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.1 19.79 19.79 0 01.08 1.54 2 2 0 012.07 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.18 7.37a16 16 0 006.45 6.45l1.73-1.07a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
          </svg>
        </button>
      </div>

      {/* 검수 모달 */}
      {showInspection && listing.inspection && (
        <InspectionModal inspection={listing.inspection} onClose={() => setShowInspection(false)} />
      )}
    </div>
  );
}
