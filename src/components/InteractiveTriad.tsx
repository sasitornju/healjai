import React from 'react';
import { Sparkles, BookOpen, Compass, Sun } from 'lucide-react';
import {
  EncouragementJarSvg,
  ManifestTarotThumbSvg,
  QuoteMotifIllustration,
  SeamSiCupSvg,
} from './Illustrations';
import type { CardMotif, DailyManifestCard } from '../data/kindnessData';

interface InteractiveTriadProps {
  jarCount: number;
  cardCount: number;
  seamsiCount: number;
  manifestCount: number;
  latestManifest: DailyManifestCard | null;
  isJarShaking: boolean;
  isSeamSiShaking: boolean;
  launchingType?: 'jar' | 'card' | 'seamsi' | 'manifest' | null;
  onDrawJar: () => void;
  onDrawCard: (cardIndex?: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onDrawSeamSi: () => void;
  onOpenManifest: () => void;
}

export const InteractiveTriad: React.FC<InteractiveTriadProps> = ({
  jarCount,
  cardCount,
  seamsiCount,
  manifestCount,
  latestManifest,
  isJarShaking,
  isSeamSiShaking,
  launchingType = null,
  onDrawJar,
  onDrawCard,
  onDrawSeamSi,
  onOpenManifest,
}) => {
  const previewCards: Array<{ idx: 1 | 2 | 3 | 4 | 5 | 6; label: string; motif: CardMotif }> = [
    { idx: 1, label: 'ใบที่ 1', motif: 'sakura' },
    { idx: 2, label: 'ใบที่ 2', motif: 'leaf' },
    { idx: 3, label: 'ใบที่ 3', motif: 'dove' },
    { idx: 4, label: 'ใบที่ 4', motif: 'sun' },
    { idx: 5, label: 'ใบที่ 5', motif: 'lantern' },
    { idx: 6, label: 'ใบที่ 6', motif: 'cloud' },
  ];

  return (
    <section id="activities" aria-labelledby="activities-heading" className="w-full max-w-[1320px] mx-auto px-4 sm:px-6">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-amber-800/80 tracking-wide">พื้นที่เติมพลังใจประจำวัน</p>
          <h2 id="activities-heading" className="text-2xl sm:text-3xl font-bold text-[#2A231E] tracking-tight">
            เลือกกิจกรรมที่อยากเติมใจวันนี้
          </h2>
        </div>
        <p className="text-sm text-[#6B5E54]">
          ครบ 4 กิจกรรมเพื่อความอ่อนโยนและกำลังใจเชิงบวก
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {/* Card 1: โหลสุ่มข้อความ */}
        <article
          className={`group relative flex flex-col justify-between rounded-3xl bg-[#FFF6EC] border border-[#FAD6AF] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            launchingType === 'jar' ? 'animate-card-ignite ring-2 ring-amber-400/80 shadow-lg' : ''
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#9A4215] mb-4">
              <span className="truncate">ฟีเจอร์ที่ 1 · โหลกำลังใจ</span>
              <span className="tabular-nums text-[#7C5A46] shrink-0">สุ่มรวม {jarCount.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onDrawJar}
              aria-label="กดที่โหลเพื่อหยิบข้อความจากโหลกำลังใจ"
              className="w-full py-2 flex items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412] cursor-pointer"
            >
              <EncouragementJarSvg isAnimating={isJarShaking} />
            </button>

            <h3 className="mt-4 text-xl font-bold text-[#2A231E] text-center">
              โหลสุ่มข้อความ
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#57493F] text-center">
              หยิบข้อความให้กำลังใจ คำชื่นชม และคำขอบคุณที่อบอุ่นหัวใจขึ้นมา 1 ชิ้น
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#F4DEC4]">
            <button
              type="button"
              onClick={onDrawJar}
              disabled={isJarShaking}
              className="w-full min-h-[46px] px-4 py-3 rounded-2xl bg-[#9E340E] hover:bg-[#842909] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-75 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isJarShaking ? 'กำลังหยิบข้อความ...' : 'หยิบข้อความจากโหล'}</span>
            </button>
          </div>
        </article>

        {/* Card 2: เปิดไพ่คำคม (6 ใบ) */}
        <article
          className={`group relative flex flex-col justify-between rounded-3xl bg-[#F7F3FF] border border-[#DFD2FC] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            launchingType === 'card' ? 'animate-card-ignite ring-2 ring-violet-400/80 shadow-lg' : ''
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#5B21B6] mb-4">
              <span className="truncate">ฟีเจอร์ที่ 2 · ไพ่คำคมชวนคิด</span>
              <span className="tabular-nums text-[#6B5D84] shrink-0">เปิดรวม {cardCount.toLocaleString()}</span>
            </div>

            <div className="py-1 grid grid-cols-3 gap-2 max-w-[244px] mx-auto">
              {previewCards.map((c) => (
                <button
                  key={c.idx}
                  type="button"
                  onClick={() => onDrawCard(c.idx)}
                  aria-label={`เปิดไพ่คำคม${c.label}`}
                  className="relative aspect-[3/3.4] rounded-xl bg-gradient-to-b from-[#4C1D95] to-[#2E1065] border-[1.5px] border-[#D9A73E] p-1 flex flex-col items-center justify-center transition-transform duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B21B6] cursor-pointer"
                >
                  <div className="w-full h-full rounded-lg border border-[#F3D078]/35 flex flex-col items-center justify-center gap-1 px-1">
                    <QuoteMotifIllustration motif={c.motif} size="sm" />
                    <span className="text-[10.5px] font-medium text-[#F5D782] whitespace-nowrap">
                      {c.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <h3 className="mt-4 text-xl font-bold text-[#2A231E] text-center">
              เปิดไพ่คำคม
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#524963] text-center">
              เลือกไพ่ทั้ง 6 ใบด้านบนหรือกดปุ่มเพื่อรับมุมมองชวนคิดและแรงบันดาลใจ
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E6DCFB]">
            <button
              type="button"
              onClick={() => onDrawCard()}
              className="w-full min-h-[46px] px-4 py-3 rounded-2xl bg-[#54229E] hover:bg-[#431982] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>เปิดไพ่คำคมแรงบันดาลใจ</span>
            </button>
          </div>
        </article>

        {/* Card 3: เซียมซีคำคม ("เซียมซีใจฟู") */}
        <article
          className={`group relative flex flex-col justify-between rounded-3xl bg-[#EFFCF5] border border-[#BEEFD4] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            launchingType === 'seamsi' ? 'animate-card-ignite ring-2 ring-emerald-400/80 shadow-lg' : ''
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#065F46] mb-4">
              <span className="truncate">ฟีเจอร์ที่ 3 · เซียมซีใจฟู</span>
              <span className="tabular-nums text-[#476E60] shrink-0">เสี่ยงทาย {seamsiCount.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onDrawSeamSi}
              aria-label="กดที่กระบอกเซียมซีเพื่อเขย่าเซียมซีใจฟู"
              className="w-full py-2 flex items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] cursor-pointer"
            >
              <SeamSiCupSvg isAnimating={isSeamSiShaking} />
            </button>

            <h3 className="mt-4 text-xl font-bold text-[#2A231E] text-center">
              เซียมซีคำคม (“เซียมซีใจฟู”)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#425B51] text-center">
              เขย่ากระบอกเซียมซีรับใบคำคมสร้างกำลังใจ ทุกหมายเลขเป็นพลังบวกและให้ความหวัง ไม่มีคำเตือนเชิงลบ
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#D3F3E2]">
            <button
              type="button"
              onClick={onDrawSeamSi}
              disabled={isSeamSiShaking}
              className="w-full min-h-[46px] px-4 py-3 rounded-2xl bg-[#0B5D42] hover:bg-[#084933] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-75 whitespace-nowrap"
            >
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSeamSiShaking ? 'กำลังเขย่าเซียมซี...' : 'เขย่าเซียมซีใจฟู'}</span>
            </button>
          </div>
        </article>

        {/* Card 4: Manifest ประจำวัน & ไพ่ทาโรต์ของตัวเอง */}
        <article
          className={`group relative flex flex-col justify-between rounded-3xl bg-[#FFF4F2] border border-[#F8C8C0] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            launchingType === 'manifest' ? 'animate-card-ignite ring-2 ring-rose-400/80 shadow-lg' : ''
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#B83B28] mb-4">
              <span className="truncate">ฟีเจอร์ที่ 4 · Manifest ประจำวัน</span>
              <span className="tabular-nums text-[#8F5C54] shrink-0">สร้างแล้ว {manifestCount.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onOpenManifest}
              aria-label="เปิดฟีเจอร์ตั้งเจตนาและสร้างไพ่ทาโรต์ประจำวัน"
              className="w-full py-2 flex items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B28] cursor-pointer"
            >
              <ManifestTarotThumbSvg />
            </button>

            <h3 className="mt-4 text-xl font-bold text-[#2A231E] text-center">
              ตั้งเจตนา &amp; ไพ่ทาโรต์ประจำวัน
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5E4946] text-center">
              เลือกหมวดที่สนใจ คำยืนยัน ก้าวเล็กๆ และดีไซน์ไพ่ เพื่อสร้างไพ่ทาโรต์ประจำวันของตัวเอง
            </p>
            {latestManifest && (
              <p className="mt-2 text-xs font-medium text-[#B83B28] text-center truncate">
                ล่าสุด: {latestManifest.tarotTitle}
              </p>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#F6D8D3]">
            <button
              type="button"
              onClick={onOpenManifest}
              className="w-full min-h-[46px] px-4 py-3 rounded-2xl bg-[#C94A38] hover:bg-[#AA3929] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap"
            >
              <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{latestManifest ? 'ตั้งเจตนา / ดูไพ่ทาโรต์' : 'ตั้งเจตนาสร้างไพ่ทาโรต์'}</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
