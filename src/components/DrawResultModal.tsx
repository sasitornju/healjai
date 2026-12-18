import React, { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, X } from 'lucide-react';
import type { JarMessage, QuoteCard, SeamSiSlip } from '../data/kindnessData';
import { QuoteMotifIllustration } from './Illustrations';

export type ActiveDrawResult =
  | { type: 'jar'; item: JarMessage }
  | { type: 'card'; item: QuoteCard }
  | { type: 'seamsi'; item: SeamSiSlip };

interface DrawResultModalProps {
  result: ActiveDrawResult | null;
  onClose: () => void;
  onDrawAgain: (type: 'jar' | 'card' | 'seamsi') => void;
}

export const DrawResultModal: React.FC<DrawResultModalProps> = ({
  result,
  onClose,
  onDrawAgain,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!result) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [result, onClose]);

  if (!result) return null;

  const buildTextToCopy = (): string => {
    if (result.type === 'jar') {
      return `${result.item.message}\n— ${result.item.sender} (จากโหลกำลังใจ)`;
    }
    if (result.type === 'card') {
      return `${result.item.title}\n${result.item.quote}\nชวนคิดต่อ: ${result.item.reflection}`;
    }
    return `เซียมซีใจฟู ใบที่ ${result.item.number}: ${result.item.title}\n${result.item.poem.join('\n')}\nคำอธิบาย: ${result.item.meaning}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildTextToCopy());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const drawKey =
    result.type === 'seamsi' ? `seamsi-${result.item.number}` : `${result.type}-${result.item.id}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="draw-result-title"
      onClick={onClose}
    >
      <div
        key={drawKey}
        className="relative w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-[#E9DFD3] shadow-2xl overflow-hidden animate-modal-unveil"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Continuous lingering celebratory sparkles */}
        <svg
          viewBox="0 0 400 320"
          className="pointer-events-none absolute inset-0 w-full h-full z-20"
          aria-hidden="true"
        >
          {[
            { x: 34, y: 34, s: 0.9, delayed: false },
            { x: 356, y: 40, s: 0.85, delayed: true },
            { x: 26, y: 155, s: 0.7, delayed: true },
            { x: 372, y: 168, s: 0.75, delayed: false },
            { x: 48, y: 268, s: 0.8, delayed: false },
            { x: 348, y: 260, s: 0.85, delayed: true },
          ].map((sp, idx) => (
            <g key={idx} transform={`translate(${sp.x}, ${sp.y}) scale(${sp.s})`}>
              <path
                d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z"
                fill="#FBBF24"
                className={sp.delayed ? 'animate-lingering-sparkle-delay' : 'animate-lingering-sparkle'}
              />
            </g>
          ))}
        </svg>

        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
          className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 text-[#2A231E] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {result.type === 'jar' && (
          <div className="p-6 sm:p-8 bg-gradient-to-b from-[#FFF6EC] to-[#FFFDF9]">
            <p className="text-xs font-semibold text-[#9E340E]">
              โหลสุ่มข้อความ · {result.item.category}
              {result.item.isUserCreated ? ' · ข้อความจากชุมชน' : ''}
            </p>
            <h3 id="draw-result-title" className="mt-2 text-xl sm:text-2xl font-bold text-[#2A231E] leading-snug">
              “{result.item.message}”
            </h3>
            <p className="mt-4 text-sm sm:text-base text-[#57493F] leading-relaxed">
              {result.item.subtext}
            </p>
            <p className="mt-5 text-xs font-medium text-[#8B6B56]">— {result.item.sender}</p>
          </div>
        )}

        {result.type === 'card' && (
          <div>
            <div className="px-6 py-7 bg-gradient-to-b from-[#4C1D95] to-[#2E1065] text-center border-b-2 border-[#D9A73E]">
              <p className="text-xs font-medium text-[#F5D782]/90">
                ไพ่คำคมชวนคิด · ใบที่ {result.item.cardIndex}
              </p>
              <div className="my-4 flex justify-center">
                <QuoteMotifIllustration motif={result.item.motif} size="lg" />
              </div>
              <h3 id="draw-result-title" className="text-xl sm:text-2xl font-bold text-white">
                {result.item.title}
              </h3>
            </div>
            <div className="p-6 sm:p-7 bg-[#FFFDF9]">
              <p className="text-base sm:text-lg font-medium text-[#2E1065] leading-relaxed">
                {result.item.quote}
              </p>
              <div className="mt-4 pt-4 border-t border-[#ECE6F6]">
                <p className="text-xs font-semibold text-[#54229E]">ชวนคิดต่อในใจ</p>
                <p className="mt-1 text-sm text-[#524963] leading-relaxed">{result.item.reflection}</p>
              </div>
            </div>
          </div>
        )}

        {result.type === 'seamsi' && (
          <div>
            <div className="px-6 py-6 bg-[#EFFCF5] border-b border-[#BEEFD4]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#065F46]">
                <span className="tabular-nums">เซียมซีใจฟู ใบที่ {result.item.number}</span>
                <span aria-hidden="true">·</span>
                <span>{result.item.blessingLevel}</span>
              </div>
              <h3 id="draw-result-title" className="mt-1.5 text-xl sm:text-2xl font-bold text-[#064E3B]">
                {result.item.title}
              </h3>
            </div>
            <div className="p-6 sm:p-7 bg-[#FFFDF9] space-y-4">
              <div className="rounded-2xl bg-[#F6FBF8] border border-[#D3F3E2] p-4 text-center space-y-1">
                {result.item.poem.map((line, i) => (
                  <p key={i} className="text-sm sm:text-base font-medium text-[#114232]">
                    {line}
                  </p>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#065F46]">ความหมายกำลังใจ</p>
                <p className="mt-1 text-sm text-[#3F564D] leading-relaxed">{result.item.meaning}</p>
              </div>
              <div className="pt-3 border-t border-[#E6F2EC]">
                <p className="text-xs font-semibold text-[#0B5D42]">เรื่องดีๆ ที่ทำได้วันนี้</p>
                <p className="mt-1 text-sm text-[#3F564D]">{result.item.dailyKindness}</p>
              </div>
            </div>
          </div>
        )}

        {/* Action footer */}
        <div className="px-6 py-4 bg-[#F9F5EE] border-t border-[#EBE2D5] flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#DDD2C3] hover:bg-[#F3ECE1] text-xs font-semibold text-[#2A231E] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อความ'}</span>
          </button>

          <button
            type="button"
            onClick={() => onDrawAgain(result.type)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2A231E] hover:bg-[#40352E] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>
              {result.type === 'jar'
                ? 'หยิบอีกครั้ง'
                : result.type === 'card'
                ? 'เปิดใบใหม่'
                : 'เขย่าอีกครั้ง'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
