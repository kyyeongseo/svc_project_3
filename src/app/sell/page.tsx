'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getUserKey } from '@/lib/userKey';

const MANUFACTURERS = ['혼다', '야마하', '스즈키', '가와사키', '두카티', 'BMW', '할리데이비슨', 'KTM', '트라이엄프', '기타'];
const CATEGORIES = ['스쿠터', '스포츠', '투어링', '클래식', '전기바이크'];
const OPTIONS_LIST = ['ABS', '트랙션컨트롤', '퀵시프터', '크루즈컨트롤', '열선그립', '블루투스', 'USB 충전', '탑박스'];
const YEARS = Array.from({ length: 16 }, (_, i) => 2025 - i);

function formatNumberInput(v: string) {
  return v.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

interface FormState {
  title: string;
  manufacturer: string;
  model: string;
  price: string;
  year: string;
  mileage: string;
  displacement: string;
  color: string;
  category: string;
  location: string;
  accident: string;
  maintenance: string;
  options: string[];
  description: string;
  nickname: string;
}

const INITIAL: FormState = {
  title: '', manufacturer: '', model: '', price: '', year: '',
  mileage: '', displacement: '', color: '', category: '', location: '',
  accident: 'false', maintenance: '없음', options: [], description: '', nickname: '',
};

export default function SellPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const descRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function set(key: keyof FormState, value: string | string[]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleOption(opt: string) {
    setForm((f) => ({
      ...f,
      options: f.options.includes(opt) ? f.options.filter((o) => o !== opt) : [...f.options, opt],
    }));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const combined = [...imageFiles, ...files].slice(0, 5);
    setImageFiles(combined);

    const previews = combined.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);
  }

  function removeImage(index: number) {
    const nextFiles = imageFiles.filter((_, i) => i !== index);
    const nextPreviews = imagePreviews.filter((_, i) => i !== index);
    setImageFiles(nextFiles);
    setImagePreviews(nextPreviews);
  }

  async function uploadImages(): Promise<string[]> {
    const urls: string[] = [];
    for (const file of imageFiles) {
      const ext = file.name.split('.').pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('bike-images')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw new Error(`이미지 업로드 실패: ${upErr.message}`);
      const { data } = supabase.storage.from('bike-images').getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.manufacturer) return setError('제조사를 선택해주세요.');
    if (!form.model.trim()) return setError('모델명을 입력해주세요.');
    if (!form.price) return setError('가격을 입력해주세요.');
    if (!form.year) return setError('연식을 선택해주세요.');
    if (!form.category) return setError('카테고리를 선택해주세요.');
    if (!form.location.trim()) return setError('거래 지역을 입력해주세요.');

    setSubmitting(true);

    let images: string[] = [];
    try {
      images = await uploadImages();
    } catch (err) {
      setSubmitting(false);
      setError(err instanceof Error ? err.message : '이미지 업로드 중 오류가 발생했습니다.');
      return;
    }

    const autoTitle = form.title.trim() || `${form.manufacturer} ${form.model} ${form.year}년식`;

    const { error: dbError } = await supabase.from('listings').insert({
      title:        autoTitle,
      price:        parseInt(form.price.replace(/,/g, ''), 10),
      images:       images,
      year:         parseInt(form.year, 10),
      mileage:      parseInt(form.mileage.replace(/,/g, '') || '0', 10),
      displacement: parseInt(form.displacement.replace(/,/g, '') || '0', 10),
      location:     form.location,
      category:     form.category,
      manufacturer: form.manufacturer,
      inspected:    false,
      description:  form.description,
    });

    setSubmitting(false);
    if (dbError) {
      console.error('[Supabase INSERT error]', JSON.stringify(dbError, null, 2));
      setError(`오류: ${dbError.message || '알 수 없는 에러'} (code: ${dbError.code})`);
    } else {
      router.push('/');
    }
  }

  const descLen = form.description.length;

  return (
    <div className="min-h-screen pb-8" style={{ background: '#f5f7fa', maxWidth: 480, margin: '0 auto' }}>
      {/* 헤더 */}
      <header className="sticky top-0 z-40 bg-white border-b flex items-center px-4 py-3 gap-3" style={{ borderColor: '#ecf0f1' }}>
        <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center rounded-full active:bg-gray-100">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2c3e50" strokeWidth="2.5">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>
        <h1 className="text-base font-bold flex-1" style={{ color: '#2c3e50' }}>매물 등록</h1>
        <button
          form="sell-form"
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-lg text-sm font-bold transition-all active:opacity-70 disabled:opacity-50"
          style={{ background: '#3498db', color: '#fff' }}
        >
          {submitting ? '등록 중...' : '등록하기'}
        </button>
      </header>

      <form id="sell-form" onSubmit={handleSubmit} className="space-y-3 p-4">
        {/* 이미지 섹션 */}
        <section className="bg-white rounded-xl p-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 className="text-sm font-bold mb-3" style={{ color: '#2c3e50' }}>사진 (최대 5장)</h2>

          {/* 미리보기 */}
          {imagePreviews.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-3">
              {imagePreviews.map((src, i) => (
                <div key={i} className="relative" style={{ width: 80, height: 80 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`미리보기 ${i + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                    style={{ border: '2px solid #ecf0f1' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: '#e74c3c', lineHeight: 1 }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 업로드 버튼 */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          {imagePreviews.length < 5 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed w-full justify-center text-sm font-medium transition-colors"
              style={{ borderColor: '#3498db', color: '#3498db', background: '#f0f8ff' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21,15 16,10 5,21" />
              </svg>
              사진 선택하기 {imagePreviews.length > 0 && `(${imagePreviews.length}/5)`}
            </button>
          )}
          <p className="mt-2 text-xs" style={{ color: '#aaa' }}>JPG, PNG, WEBP 등 이미지 파일을 선택하세요.</p>
        </section>

        {/* 기본 정보 */}
        <section className="bg-white rounded-xl p-4 space-y-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 className="text-sm font-bold" style={{ color: '#2c3e50' }}>기본 정보</h2>

          {/* 제조사 */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">제조사 <span style={{ color: '#e74c3c' }}>*</span></label>
            <select
              value={form.manufacturer}
              onChange={(e) => set('manufacturer', e.target.value)}
              className="w-full text-sm rounded-lg border p-3 bg-white focus:outline-none appearance-none"
              style={{ borderColor: '#ecf0f1', color: form.manufacturer ? '#2c3e50' : '#aaa' }}
            >
              <option value="">선택하세요</option>
              {MANUFACTURERS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {/* 모델명 */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">모델명 <span style={{ color: '#e74c3c' }}>*</span></label>
            <input
              type="text" value={form.model}
              onChange={(e) => set('model', e.target.value)}
              placeholder="예) CB650R, MT-07"
              className="w-full text-sm rounded-lg border p-3 focus:outline-none"
              style={{ borderColor: '#ecf0f1' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
            />
          </div>

          {/* 제목 (선택) */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">제목 (미입력 시 자동 생성)</label>
            <input
              type="text" value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder={`${form.manufacturer || '혼다'} ${form.model || 'CB650R'} ${form.year || '2021'}년식`}
              className="w-full text-sm rounded-lg border p-3 focus:outline-none"
              style={{ borderColor: '#ecf0f1' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
            />
          </div>

          {/* 가격 */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">가격 (원) <span style={{ color: '#e74c3c' }}>*</span></label>
            <input
              type="text" inputMode="numeric" value={form.price}
              onChange={(e) => set('price', formatNumberInput(e.target.value))}
              placeholder="6,500,000"
              className="w-full text-sm rounded-lg border p-3 focus:outline-none"
              style={{ borderColor: '#ecf0f1' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
            />
            {form.price && (
              <p className="mt-1 text-xs" style={{ color: '#3498db' }}>
                = {(parseInt(form.price.replace(/,/g, ''), 10) / 10000).toFixed(0)}만원
              </p>
            )}
          </div>

          {/* 연식 / 주행거리 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">연식 <span style={{ color: '#e74c3c' }}>*</span></label>
              <select
                value={form.year}
                onChange={(e) => set('year', e.target.value)}
                className="w-full text-sm rounded-lg border p-3 bg-white focus:outline-none"
                style={{ borderColor: '#ecf0f1', color: form.year ? '#2c3e50' : '#aaa' }}
              >
                <option value="">선택</option>
                {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">주행거리 (km)</label>
              <input
                type="text" inputMode="numeric" value={form.mileage}
                onChange={(e) => set('mileage', formatNumberInput(e.target.value))}
                placeholder="12,000"
                className="w-full text-sm rounded-lg border p-3 focus:outline-none"
                style={{ borderColor: '#ecf0f1' }}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
                onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
              />
            </div>
          </div>

          {/* 배기량 / 색상 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">배기량 (cc)</label>
              <input
                type="text" inputMode="numeric" value={form.displacement}
                onChange={(e) => set('displacement', e.target.value.replace(/\D/g, ''))}
                placeholder="649"
                className="w-full text-sm rounded-lg border p-3 focus:outline-none"
                style={{ borderColor: '#ecf0f1' }}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
                onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">색상</label>
              <input
                type="text" value={form.color}
                onChange={(e) => set('color', e.target.value)}
                placeholder="매트 블랙"
                className="w-full text-sm rounded-lg border p-3 focus:outline-none"
                style={{ borderColor: '#ecf0f1' }}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
                onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
              />
            </div>
          </div>
        </section>

        {/* 거래 정보 */}
        <section className="bg-white rounded-xl p-4 space-y-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 className="text-sm font-bold" style={{ color: '#2c3e50' }}>거래 정보</h2>

          {/* 카테고리 */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">카테고리 <span style={{ color: '#e74c3c' }}>*</span></label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button" key={cat}
                  onClick={() => set('category', cat)}
                  className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: form.category === cat ? '#3498db' : '#f5f7fa',
                    color: form.category === cat ? '#fff' : '#7f8c8d',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 거래 지역 */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">거래 지역 <span style={{ color: '#e74c3c' }}>*</span></label>
            <input
              type="text" value={form.location}
              onChange={(e) => set('location', e.target.value)}
              placeholder="예) 서울 강남구"
              className="w-full text-sm rounded-lg border p-3 focus:outline-none"
              style={{ borderColor: '#ecf0f1' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
            />
          </div>
        </section>

        {/* 차량 상태 */}
        <section className="bg-white rounded-xl p-4 space-y-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 className="text-sm font-bold" style={{ color: '#2c3e50' }}>차량 상태</h2>

          {/* 사고이력 */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">사고 이력</label>
            <div className="flex gap-3">
              {[{ label: '없음', value: 'false' }, { label: '있음', value: 'true' }].map(({ label, value }) => (
                <button
                  type="button" key={value}
                  onClick={() => set('accident', value)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all"
                  style={{
                    borderColor: form.accident === value ? (value === 'true' ? '#e74c3c' : '#27ae60') : '#ecf0f1',
                    background: form.accident === value ? (value === 'true' ? '#fdecea' : '#eaf7ef') : '#fff',
                    color: form.accident === value ? (value === 'true' ? '#e74c3c' : '#27ae60') : '#7f8c8d',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 정비이력 */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">정비 이력</label>
            <div className="flex gap-2 flex-wrap">
              {['없음', '정기정비', '수리이력'].map((m) => (
                <button
                  type="button" key={m}
                  onClick={() => set('maintenance', m)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border transition-all"
                  style={{
                    borderColor: form.maintenance === m ? '#3498db' : '#ecf0f1',
                    background: form.maintenance === m ? '#eaf4fb' : '#fff',
                    color: form.maintenance === m ? '#3498db' : '#7f8c8d',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* 옵션 */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">옵션 (중복 선택 가능)</label>
            <div className="flex flex-wrap gap-2">
              {OPTIONS_LIST.map((opt) => (
                <button
                  type="button" key={opt}
                  onClick={() => toggleOption(opt)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
                  style={{
                    borderColor: form.options.includes(opt) ? '#3498db' : '#ecf0f1',
                    background: form.options.includes(opt) ? '#eaf4fb' : '#fff',
                    color: form.options.includes(opt) ? '#3498db' : '#7f8c8d',
                  }}
                >
                  {form.options.includes(opt) ? '✓ ' : ''}{opt}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 설명 */}
        <section className="bg-white rounded-xl p-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold" style={{ color: '#2c3e50' }}>상세 설명</h2>
            <span className="text-xs" style={{ color: descLen > 450 ? '#e74c3c' : '#aaa' }}>{descLen}/500</span>
          </div>
          <textarea
            ref={descRef}
            value={form.description}
            onChange={(e) => { if (e.target.value.length <= 500) set('description', e.target.value); }}
            placeholder="바이크 상태, 판매 이유, 특이사항 등을 자세히 적어주세요."
            rows={5}
            className="w-full text-sm rounded-lg border p-3 resize-none focus:outline-none"
            style={{ borderColor: '#ecf0f1', lineHeight: 1.7 }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
          />
        </section>

        {/* 판매자 닉네임 */}
        <section className="bg-white rounded-xl p-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 className="text-sm font-bold mb-3" style={{ color: '#2c3e50' }}>판매자 정보</h2>
          <input
            type="text" value={form.nickname}
            onChange={(e) => set('nickname', e.target.value)}
            placeholder="닉네임 (미입력 시 '바팅 판매자')"
            className="w-full text-sm rounded-lg border p-3 focus:outline-none"
            style={{ borderColor: '#ecf0f1' }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#3498db')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#ecf0f1')}
          />
        </section>

        {/* 에러 메시지 */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm" style={{ background: '#fdecea', color: '#e74c3c' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><circle cx="12" cy="16" r="1" fill="currentColor" />
            </svg>
            {error}
          </div>
        )}

        {/* 등록 버튼 */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full h-14 rounded-xl text-white font-bold text-base transition-all active:opacity-80 disabled:opacity-50"
          style={{ background: '#3498db' }}
        >
          {submitting ? '등록 중...' : '매물 등록하기'}
        </button>
      </form>
    </div>
  );
}
