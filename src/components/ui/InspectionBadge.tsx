export default function InspectionBadge({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  if (size === 'lg') {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-semibold text-sm" style={{ background: '#27ae60' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
          <polyline points="20,6 9,17 4,12" />
        </svg>
        검수 완료
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-white font-medium" style={{ background: '#27ae60', fontSize: 11 }}>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5">
        <polyline points="20,6 9,17 4,12" />
      </svg>
      검수완료
    </div>
  );
}
