'use client';

import { useState } from 'react';

const filters = ['가격대', '연식', '주행거리', '배기량', '검수인증'];

export default function FilterBar() {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  function toggleFilter(f: string) {
    setActiveFilters((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );
  }

  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-2 scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
      {filters.map((f) => {
        const isActive = activeFilters.includes(f);
        return (
          <button
            key={f}
            onClick={() => toggleFilter(f)}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-medium transition-all active:opacity-70"
            style={{
              borderColor: isActive ? '#3498db' : '#dde3ea',
              background: isActive ? '#eaf4fb' : '#fff',
              color: isActive ? '#3498db' : '#7f8c8d',
              minHeight: 32,
            }}
          >
            {f === '검수인증' && (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            )}
            {f}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6,9 12,15 18,9" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
