import { Listing } from '@/types';

// images 컬럼이 text 타입이라 값이 다양한 형태로 올 수 있음:
//   1. 이미 배열:          ["https://..."]         → 그대로 사용
//   2. JSON 직렬화 문자열: "[\"https://...\"]"     → JSON.parse 후 사용
//   3. 단순 URL 문자열:    "https://..."           → 배열로 감싸서 사용
//   4. null / undefined                            → 빈 배열
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseImages(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
      } catch {
        return [];
      }
    }
    return trimmed ? [trimmed] : [];
  }
  return [];
}

// DB row → Listing 타입 변환
// 실제 테이블 컬럼: id, title, price, images, year, mileage, displacement,
//                  location, category, manufacturer, inspected, description, created_at
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapListing(row: any, extraLikes = 0): Listing {
  return {
    id:           String(row.id),
    title:        row.title ?? '',
    price:        row.price ?? 0,
    images:       parseImages(row.images),
    year:         row.year ?? 0,
    mileage:      row.mileage ?? 0,
    displacement: row.displacement ?? 0,
    color:        row.color ?? '-',
    location:     row.location ?? '',
    category:     row.category ?? '',
    manufacturer: row.manufacturer ?? '',
    model:        row.model ?? row.manufacturer ?? '',
    inspected:    row.inspected ?? false,
    inspection:   row.inspection ?? undefined,
    accident:     row.accident ?? false,
    maintenance:  row.maintenance ?? '-',
    options:      Array.isArray(row.options) ? row.options : [],
    description:  row.description ?? '',
    seller:       row.seller ?? {
      id: 'anonymous',
      nickname: '판매자',
      profileImage: 'https://i.pravatar.cc/100',
      trustScore: 0,
      salesCount: 0,
    },
    createdAt:    row.created_at ?? new Date().toISOString(),
    views:        row.views ?? 0,
    likes:        extraLikes,
  };
}
