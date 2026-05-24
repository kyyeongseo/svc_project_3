'use client';

import { Category } from '@/types';

const categories: Category[] = ['전체', '스쿠터', '스포츠', '투어링', '클래식', '전기바이크'];

interface Props {
  active: Category;
  onChange: (cat: Category) => void;
}

export default function CategoryTabs({ active, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-2 scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
      {categories.map((cat) => {
        const isActive = cat === active;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all active:opacity-70"
            style={{
              background: isActive ? '#3498db' : '#ecf0f1',
              color: isActive ? '#ffffff' : '#7f8c8d',
              minHeight: 36,
            }}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
