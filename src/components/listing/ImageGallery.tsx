'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Props {
  images: string[];
  title: string;
}

export default function ImageGallery({ images, title }: Props) {
  const [current, setCurrent] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);

  function handleTouchStart(e: React.TouchEvent) {
    setStartX(e.touches[0].clientX);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (startX === null) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) setCurrent((p) => Math.min(p + 1, images.length - 1));
      else setCurrent((p) => Math.max(p - 1, 0));
    }
    setStartX(null);
  }

  return (
    <div className="relative bg-gray-100" style={{ aspectRatio: '4/3' }}>
      <div
        className="relative w-full h-full overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {images.map((src, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${(i - current) * 100}%)` }}
          >
            <Image
              src={src}
              alt={`${title} ${i + 1}`}
              fill
              className="object-cover"
              sizes="(max-width: 480px) 100vw, 480px"
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {/* Arrows (desktop) */}
      {current > 0 && (
        <button
          onClick={() => setCurrent((p) => p - 1)}
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>
      )}
      {current < images.length - 1 && (
        <button
          onClick={() => setCurrent((p) => p + 1)}
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polyline points="9,18 15,12 9,6" />
          </svg>
        </button>
      )}

      {/* Indicator dots */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="rounded-full transition-all"
              style={{
                width: i === current ? 20 : 6,
                height: 6,
                background: i === current ? '#fff' : 'rgba(255,255,255,0.5)',
              }}
            />
          ))}
        </div>
      )}

      {/* Counter */}
      <div
        className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-white text-xs"
        style={{ background: 'rgba(0,0,0,0.45)' }}
      >
        {current + 1} / {images.length}
      </div>
    </div>
  );
}
