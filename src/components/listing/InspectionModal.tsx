'use client';

import { useEffect } from 'react';
import { Inspection } from '@/types';

interface Props {
  inspection: Inspection;
  onClose: () => void;
}

const checkItems = [
  { key: 'engine', label: '엔진 / 변속기' },
  { key: 'brake', label: '브레이크 시스템' },
  { key: 'tire', label: '타이어 상태' },
  { key: 'frame', label: '프레임 / 차체' },
  { key: 'electric', label: '전기 계통' },
  { key: 'exterior', label: '외관 / 도장' },
  { key: 'accident', label: '사고 이력 확인' },
] as const;

export default function InspectionModal({ inspection, onClose }: Props) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-2xl bg-white overflow-auto"
        style={{ maxWidth: 480, maxHeight: '88vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        <div className="px-5 pb-8">
          {/* Header */}
          <div className="flex items-center justify-between py-3">
            <h2 className="text-lg font-bold" style={{ color: '#2c3e50' }}>검수 인증서</h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Inspection info */}
          <div className="flex items-center justify-between p-3 rounded-xl mb-4" style={{ background: '#f0faf4' }}>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-bold" style={{ color: '#27ae60' }}>✓ 검수 완료</span>
              </div>
              <p className="text-xs text-gray-500">검수 기관: {inspection.garage}</p>
              <p className="text-xs text-gray-500">검수 일자: {inspection.date}</p>
            </div>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: '#27ae60' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            </div>
          </div>

          {/* Checklist */}
          <h3 className="text-sm font-bold mb-3" style={{ color: '#2c3e50' }}>항목별 점검 결과</h3>
          <div className="space-y-2 mb-4">
            {checkItems.map(({ key, label }) => {
              const passed = key === 'accident'
                ? !(inspection.items[key])
                : inspection.items[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: '#f8f9fa' }}
                >
                  <span className="text-sm text-gray-700">{label}</span>
                  <div
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{
                      background: passed ? '#eaf7ef' : '#fdecea',
                      color: passed ? '#27ae60' : '#e74c3c',
                    }}
                  >
                    {passed ? (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#27ae60" strokeWidth="3">
                          <polyline points="20,6 9,17 4,12" />
                        </svg>
                        양호
                      </>
                    ) : (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#e74c3c" strokeWidth="3">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                        주의
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comment */}
          {inspection.comment && (
            <div className="mb-4">
              <h3 className="text-sm font-bold mb-2" style={{ color: '#2c3e50' }}>검수 코멘트</h3>
              <p className="text-sm text-gray-600 leading-relaxed p-3 rounded-lg bg-gray-50">
                {inspection.comment}
              </p>
            </div>
          )}

          {/* Download */}
          <a
            href={inspection.pdfUrl}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border text-sm font-medium transition-all active:opacity-70"
            style={{ borderColor: '#3498db', color: '#3498db' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7,10 12,15 17,10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            검수 인증서 PDF 다운로드
          </a>
        </div>
      </div>
    </div>
  );
}
