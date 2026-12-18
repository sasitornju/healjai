import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Palette, PencilLine, Shuffle, Sparkles, X } from 'lucide-react';
import {
  MANIFEST_CATEGORIES,
  MANIFEST_STEPS,
  TAROT_DESIGN_STYLES,
  type DailyManifestCard,
  type TarotArchetypeId,
  type TarotDesignStyleId,
} from '../data/kindnessData';
import { TarotArchetypeSvg } from './Illustrations';

interface ManifestModalProps {
  isOpen: boolean;
  latestCard: DailyManifestCard | null;
  onClose: () => void;
  onCardCreated: (card: DailyManifestCard) => void;
}

interface PickedStepsState {
  cat: boolean;
  aff: boolean;
  step: boolean;
  style: boolean;
}

const EMPTY_PICKED: PickedStepsState = {
  cat: false,
  aff: false,
  step: false,
  style: false,
};

export const ManifestModal: React.FC<ManifestModalProps> = ({
  isOpen,
  latestCard,
  onClose,
  onCardCreated,
}) => {
  const [selectedCatId, setSelectedCatId] = useState<TarotArchetypeId>(
    latestCard?.categoryId ?? 'work'
  );
  const [selectedAffIndex, setSelectedAffIndex] = useState<number>(0);
  const [selectedStep, setSelectedStep] = useState<string>(
    latestCard?.smallStep ?? MANIFEST_STEPS[4]
  );
  const [selectedStyleId, setSelectedStyleId] = useState<TarotDesignStyleId>(
    latestCard?.designStyleId ?? 'midnight_gold'
  );
  const [pickedSteps, setPickedSteps] = useState<PickedStepsState>(EMPTY_PICKED);
  const [viewMode, setViewMode] = useState<'builder' | 'tarot'>('builder');
  const [generatedCard, setGeneratedCard] = useState<DailyManifestCard | null>(latestCard);
  const [revealKey, setRevealKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const autoRevealTimerRef = useRef<number | null>(null);
  const latestCardRef = useRef(latestCard);
  latestCardRef.current = latestCard;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const clearAutoTimer = useCallback(() => {
    if (autoRevealTimerRef.current !== null) {
      window.clearTimeout(autoRevealTimerRef.current);
      autoRevealTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      clearAutoTimer();
      return;
    }
    setCopied(false);
    setViewMode('builder');
    setPickedSteps(EMPTY_PICKED);
    const saved = latestCardRef.current;
    if (saved) {
      setSelectedCatId(saved.categoryId);
      setSelectedStep(saved.smallStep);
      setSelectedStyleId(saved.designStyleId ?? 'midnight_gold');
      setGeneratedCard(saved);
    }
  }, [isOpen, clearAutoTimer]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      clearAutoTimer();
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, clearAutoTimer]);

  if (!isOpen) return null;

  const activeCategory =
    MANIFEST_CATEGORIES.find((c) => c.id === selectedCatId) ?? MANIFEST_CATEGORIES[2];

  const commitCardCreation = (
    catId: TarotArchetypeId,
    affIndex: number,
    step: string,
    styleId: TarotDesignStyleId
  ) => {
    const category =
      MANIFEST_CATEGORIES.find((c) => c.id === catId) ?? MANIFEST_CATEGORIES[2];
    const safeAffIdx = affIndex < category.affirmations.length ? affIndex : 0;
    const newCard: DailyManifestCard = {
      id: `manifest-${Date.now()}`,
      categoryId: category.id,
      categoryLabel: category.label,
      designStyleId: styleId,
      tarotNumber: category.tarotNumber,
      tarotTitle: category.tarotTitle,
      tarotSubtitle: category.tarotSubtitle,
      affirmation: category.affirmations[safeAffIdx],
      smallStep: step,
      tarotBlessing: category.tarotBlessing,
      createdAt: new Date().toISOString(),
    };
    setGeneratedCard(newCard);
    onCardCreated(newCard);
    setRevealKey((k) => k + 1);
    setViewMode('tarot');
  };

  const checkAndAutoReveal = (
    nextPicked: PickedStepsState,
    catId: TarotArchetypeId,
    affIndex: number,
    step: string,
    styleId: TarotDesignStyleId
  ) => {
    if (nextPicked.cat && nextPicked.aff && nextPicked.step && nextPicked.style) {
      clearAutoTimer();
      autoRevealTimerRef.current = window.setTimeout(() => {
        autoRevealTimerRef.current = null;
        commitCardCreation(catId, affIndex, step, styleId);
      }, 220);
    }
  };

  const handleSelectCategory = (catId: TarotArchetypeId) => {
    const changedCategory = catId !== selectedCatId;
    const nextAffIndex = changedCategory ? 0 : selectedAffIndex;
    const nextPicked: PickedStepsState = {
      ...pickedSteps,
      cat: true,
      aff: changedCategory ? false : pickedSteps.aff,
    };
    setSelectedCatId(catId);
    if (changedCategory) {
      setSelectedAffIndex(0);
    }
    setPickedSteps(nextPicked);
    checkAndAutoReveal(nextPicked, catId, nextAffIndex, selectedStep, selectedStyleId);
  };

  const handleSelectAffirmation = (idx: number) => {
    const nextPicked: PickedStepsState = { ...pickedSteps, aff: true };
    setSelectedAffIndex(idx);
    setPickedSteps(nextPicked);
    checkAndAutoReveal(nextPicked, selectedCatId, idx, selectedStep, selectedStyleId);
  };

  const handleSelectStep = (step: string) => {
    const nextPicked: PickedStepsState = { ...pickedSteps, step: true };
    setSelectedStep(step);
    setPickedSteps(nextPicked);
    checkAndAutoReveal(nextPicked, selectedCatId, selectedAffIndex, step, selectedStyleId);
  };

  const handleSelectStyle = (styleId: TarotDesignStyleId) => {
    const nextPicked: PickedStepsState = { ...pickedSteps, style: true };
    setSelectedStyleId(styleId);
    setPickedSteps(nextPicked);
    checkAndAutoReveal(nextPicked, selectedCatId, selectedAffIndex, selectedStep, styleId);
  };

  const handleRandomizeAll = () => {
    clearAutoTimer();
    const randomCat = MANIFEST_CATEGORIES[Math.floor(Math.random() * MANIFEST_CATEGORIES.length)];
    const randomAff = Math.floor(Math.random() * randomCat.affirmations.length);
    const randomStep = MANIFEST_STEPS[Math.floor(Math.random() * MANIFEST_STEPS.length)];
    const randomStyle = TAROT_DESIGN_STYLES[Math.floor(Math.random() * TAROT_DESIGN_STYLES.length)];
    setSelectedCatId(randomCat.id);
    setSelectedAffIndex(randomAff);
    setSelectedStep(randomStep);
    setSelectedStyleId(randomStyle.id);
    setPickedSteps({ cat: true, aff: true, step: true, style: true });
    commitCardCreation(randomCat.id, randomAff, randomStep, randomStyle.id);
  };

  const handleCreateCard = () => {
    clearAutoTimer();
    commitCardCreation(selectedCatId, selectedAffIndex, selectedStep, selectedStyleId);
  };

  const handleSwitchCardStyle = (styleId: TarotDesignStyleId) => {
    setSelectedStyleId(styleId);
    if (generatedCard) {
      setGeneratedCard({ ...generatedCard, designStyleId: styleId });
      setRevealKey((k) => k + 1);
    }
  };

  const completedStepCount = [
    pickedSteps.cat,
    pickedSteps.aff,
    pickedSteps.step,
    pickedSteps.style,
  ].filter(Boolean).length;

  const currentStyle =
    TAROT_DESIGN_STYLES.find((s) => s.id === (generatedCard?.designStyleId ?? selectedStyleId)) ??
    TAROT_DESIGN_STYLES[0];

  const handleCopyTarot = async () => {
    if (!generatedCard) return;
    const text = `${generatedCard.tarotTitle} (${generatedCard.tarotSubtitle})\nดีไซน์: ${currentStyle.name}\nหมวด: ${generatedCard.categoryLabel}\nคำยืนยันวันนี้: “${generatedCard.affirmation}”\nก้าวเล็กๆ ที่ทำได้จริง: ${generatedCard.smallStep}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadPng = () => {
    if (!generatedCard) return;
    const style = currentStyle;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, 1080);
    grad.addColorStop(0, style.bgFrom);
    grad.addColorStop(0.5, style.bgVia);
    grad.addColorStop(1, style.bgTo);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 760, 1080);

    // Outer & Inner Tarot Frame
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, 704, 1024);
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, 672, 992);

    // Arch / Corner accents based on style
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(380, 300, 140, Math.PI, 0);
    ctx.stroke();

    // Header Roman Numeral & Subtitle
    ctx.fillStyle = style.accentColor;
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px serif';
    ctx.fillText(`— ${generatedCard.tarotNumber} —`, 380, 108);
    ctx.font = '600 18px sans-serif';
    ctx.fillText(generatedCard.tarotSubtitle, 380, 144);

    // Emblem Circle
    ctx.beginPath();
    ctx.arc(380, 290, 90, 0, Math.PI * 2);
    ctx.fillStyle = style.id === 'sakura_ivory' ? 'rgba(212, 123, 106, 0.12)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(380, 290, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#FBBF24';
    ctx.fill();

    // Title & Category
    ctx.fillStyle = style.textColor;
    ctx.font = 'bold 40px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    ctx.fillText(generatedCard.tarotTitle, 380, 455);

    ctx.fillStyle = style.accentColor;
    ctx.font = '600 22px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    ctx.fillText(`หมวด: ${generatedCard.categoryLabel}`, 380, 502);

    // Divider
    ctx.strokeStyle = style.borderColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(120, 540);
    ctx.lineTo(640, 540);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const wrapText = (text: string, x: number, startY: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(' ');
      let line = '';
      let y = startY;
      for (let i = 0; i < words.length; i++) {
        const testLine = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(testLine).width > maxWidth && line) {
          ctx.fillText(line, x, y);
          line = words[i];
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      if (line) ctx.fillText(line, x, y);
      return y;
    };

    ctx.fillStyle = style.textColor;
    ctx.font = 'bold 28px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    const afterAffY = wrapText(`“${generatedCard.affirmation}”`, 380, 610, 560, 42);

    const boxY = Math.max(afterAffY + 48, 720);
    ctx.fillStyle = style.id === 'sakura_ivory' ? 'rgba(212, 123, 106, 0.1)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(88, boxY, 584, 130);
    ctx.strokeStyle = style.borderColor;
    ctx.strokeRect(88, boxY, 584, 130);

    ctx.fillStyle = style.accentColor;
    ctx.font = '600 19px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    ctx.fillText('ก้าวเล็ก ๆ ที่ทำได้จริงวันนี้', 380, boxY + 44);

    ctx.fillStyle = style.textColor;
    ctx.font = 'bold 25px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    ctx.fillText(generatedCard.smallStep, 380, boxY + 90);

    const dateText = new Date(generatedCard.createdAt).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    ctx.fillStyle = style.subTextColor;
    ctx.font = '500 18px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    ctx.fillText(`ส่งใจ · ${style.name} · ${dateText}`, 380, 995);

    const link = document.createElement('a');
    link.download = `tarot-${generatedCard.categoryId}-${style.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Frame ornamentation per Tarot Design Style
  const renderFrameStyleDecoration = (styleId: TarotDesignStyleId, borderColor: string) => {
    switch (styleId) {
      case 'sakura_ivory':
        return (
          <div
            className="pointer-events-none absolute inset-3 rounded-xl border border-dashed opacity-70"
            style={{ borderColor }}
          />
        );
      case 'emerald_botanical':
        return (
          <div
            className="pointer-events-none absolute inset-4 rounded-t-[999px] rounded-b-xl border opacity-55"
            style={{ borderColor }}
          />
        );
      case 'terracotta_sun':
        return (
          <div
            className="pointer-events-none absolute inset-3 rounded-2xl border-2 opacity-60"
            style={{ borderColor }}
          />
        );
      case 'twilight_rose':
        return (
          <div
            className="pointer-events-none absolute inset-3.5 rounded-3xl border opacity-65"
            style={{ borderColor }}
          />
        );
      default:
        return (
          <div
            className="pointer-events-none absolute inset-3 rounded-xl border opacity-45"
            style={{ borderColor }}
          />
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manifest-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-[#FFFDFB] border border-[#F5DDD2] shadow-2xl overflow-hidden animate-modal-unveil max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างตั้งเจตนา"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#2A231E] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
        >
          <X className="w-5 h-5" />
        </button>

        {viewMode === 'builder' ? (
          <div className="p-6 sm:p-8 overflow-y-auto text-center space-y-5">
            <div>
              <h3 id="manifest-modal-title" className="text-2xl font-bold text-[#2A231E]">
                ตั้งเจตนาให้ตัวเอง
              </h3>
              <p className="mt-1 text-sm text-[#6B5E54]">
                เลือกให้ครบทั้ง 4 หัวข้อ แล้วระบบจะเปิดไพ่ทาโรต์ประจำวันของคุณให้ชมทันที
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B83B28] tabular-nums">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>เลือกแล้ว {completedStepCount} / 4 หัวข้อ</span>
              </p>
            </div>

            {/* Step 1: Category */}
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-[#2A231E]">
                1) เลือกหมวดที่สนใจ
                {pickedSteps.cat && <span className="ml-1.5 text-xs font-semibold text-emerald-700">✓</span>}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {MANIFEST_CATEGORIES.map((cat) => {
                  const active = pickedSteps.cat && cat.id === selectedCatId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FAD8D0] border-[#EE8E7C] text-[#7D2618] font-semibold scale-[1.02]'
                          : 'bg-[#FFF8F4] border-[#F0DDD5] text-[#4A3F37] hover:border-[#E5B8AC]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Affirmation */}
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-[#2A231E]">
                2) เลือกคำยืนยัน
                {pickedSteps.aff && <span className="ml-1.5 text-xs font-semibold text-emerald-700">✓</span>}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {activeCategory.affirmations.map((aff, idx) => {
                  const active = pickedSteps.aff && selectedAffIndex === idx;
                  return (
                    <button
                      key={aff}
                      type="button"
                      onClick={() => handleSelectAffirmation(idx)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer text-center ${
                        active
                          ? 'bg-[#FAD8D0] border-[#EE8E7C] text-[#7D2618] font-semibold scale-[1.02]'
                          : 'bg-[#FFF8F4] border-[#F0DDD5] text-[#4A3F37] hover:border-[#E5B8AC]'
                      }`}
                    >
                      {aff}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Small doable step */}
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-[#2A231E]">
                3) เลือกก้าวเล็ก ๆ ที่ทำได้จริง
                {pickedSteps.step && <span className="ml-1.5 text-xs font-semibold text-emerald-700">✓</span>}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {MANIFEST_STEPS.map((step) => {
                  const active = pickedSteps.step && step === selectedStep;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => handleSelectStep(step)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FAD8D0] border-[#EE8E7C] text-[#7D2618] font-semibold scale-[1.02]'
                          : 'bg-[#FFF8F4] border-[#F0DDD5] text-[#4A3F37] hover:border-[#E5B8AC]'
                      }`}
                    >
                      {step}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Tarot Design Theme */}
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-[#2A231E]">
                4) เลือกดีไซน์ไพ่ทาโรต์
                {pickedSteps.style && <span className="ml-1.5 text-xs font-semibold text-emerald-700">✓</span>}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {TAROT_DESIGN_STYLES.map((style) => {
                  const active = pickedSteps.style && style.id === selectedStyleId;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleSelectStyle(style.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2A231E] border-[#2A231E] text-white shadow-xs scale-[1.02]'
                          : 'bg-white border-[#E5D5C8] text-[#4A3F37] hover:border-[#C99B88]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full bg-gradient-to-br border ${style.swatchClass} shrink-0`}
                        aria-hidden="true"
                      />
                      <span>{style.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Secondary Actions */}
            <div className="pt-2 space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCreateCard}
                  className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[#F08677] hover:bg-[#DF7060] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>สร้างการ์ดของฉัน</span>
                </button>

                <button
                  type="button"
                  onClick={handleRandomizeAll}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FAF4EE] hover:bg-[#F2E6DA] border border-[#E6D5C5] text-[#4A3F37] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>สุ่มแบบใหม่</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          generatedCard && (
            <div className="overflow-y-auto">
              {/* Tarot Card Presentation with Dynamic Style & Lingering Sparkles */}
              <div
                key={revealKey}
                className="p-6 sm:p-8 text-center relative transition-colors duration-200 overflow-hidden"
                style={{
                  background: `linear-gradient(180deg, ${currentStyle.bgFrom} 0%, ${currentStyle.bgVia} 52%, ${currentStyle.bgTo} 100%)`,
                  color: currentStyle.textColor,
                }}
              >
                {/* Celebratory Lingering Sparkles */}
                <svg
                  viewBox="0 0 400 400"
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                  aria-hidden="true"
                >
                  {[
                    { x: 46, y: 42, s: 0.9, delayed: false },
                    { x: 354, y: 52, s: 1.0, delayed: true },
                    { x: 32, y: 205, s: 0.75, delayed: true },
                    { x: 368, y: 218, s: 0.85, delayed: false },
                    { x: 56, y: 348, s: 0.95, delayed: false },
                    { x: 344, y: 342, s: 0.8, delayed: true },
                  ].map((sp, i) => (
                    <g key={i} transform={`translate(${sp.x}, ${sp.y}) scale(${sp.s})`}>
                      <path
                        d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z"
                        fill="#FDE047"
                        className={sp.delayed ? 'animate-lingering-sparkle-delay' : 'animate-lingering-sparkle'}
                      />
                    </g>
                  ))}
                </svg>

                <div
                  className="max-w-md mx-auto rounded-2xl border-2 p-6 relative overflow-hidden animate-tarot-unveil"
                  style={{ borderColor: currentStyle.borderColor }}
                >
                  {renderFrameStyleDecoration(currentStyle.id, currentStyle.borderColor)}

                  <div className="relative z-10 space-y-4 py-2">
                    <div className="space-y-0.5">
                      <p
                        className="text-sm font-bold tracking-widest"
                        style={{ color: currentStyle.accentColor }}
                      >
                        — {generatedCard.tarotNumber} —
                      </p>
                      <p
                        className="text-[11px] font-semibold tracking-widest opacity-85"
                        style={{ color: currentStyle.accentColor }}
                      >
                        {generatedCard.tarotSubtitle}
                      </p>
                    </div>

                    <div className="py-1">
                      <TarotArchetypeSvg
                        archetype={generatedCard.categoryId}
                        designStyle={currentStyle.id}
                      />
                    </div>

                    <div>
                      <h3
                        id="manifest-modal-title"
                        className="text-xl sm:text-2xl font-bold"
                        style={{ color: currentStyle.textColor }}
                      >
                        {generatedCard.tarotTitle}
                      </h3>
                      <p
                        className="mt-1 text-xs font-semibold"
                        style={{ color: currentStyle.accentColor }}
                      >
                        หมวดเจตนา: {generatedCard.categoryLabel}
                      </p>
                    </div>

                    <div
                      className="pt-3 border-t space-y-3"
                      style={{ borderColor: `${currentStyle.borderColor}40` }}
                    >
                      <p
                        className="text-base sm:text-lg font-semibold leading-relaxed"
                        style={{ color: currentStyle.textColor }}
                      >
                        “{generatedCard.affirmation}”
                      </p>

                      <div
                        className="rounded-xl border px-4 py-3"
                        style={{
                          borderColor: `${currentStyle.borderColor}55`,
                          backgroundColor:
                            currentStyle.id === 'sakura_ivory'
                              ? 'rgba(212, 123, 106, 0.08)'
                              : 'rgba(255, 255, 255, 0.09)',
                        }}
                      >
                        <p
                          className="text-[11px] font-semibold"
                          style={{ color: currentStyle.accentColor }}
                        >
                          ก้าวเล็ก ๆ ที่ทำได้จริงวันนี้
                        </p>
                        <p
                          className="mt-1 text-sm font-semibold"
                          style={{ color: currentStyle.textColor }}
                        >
                          {generatedCard.smallStep}
                        </p>
                      </div>

                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: currentStyle.subTextColor }}
                      >
                        {generatedCard.tarotBlessing}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Theme Switcher directly beneath card */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 relative z-10">
                  <span
                    className="inline-flex items-center gap-1 text-xs font-medium mr-1"
                    style={{ color: currentStyle.subTextColor }}
                  >
                    <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                    เปลี่ยนดีไซน์ไพ่:
                  </span>
                  {TAROT_DESIGN_STYLES.map((style) => {
                    const active = style.id === currentStyle.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => handleSwitchCardStyle(style.id)}
                        title={style.name}
                        aria-label={`เปลี่ยนดีไซน์ไพ่เป็น ${style.name}`}
                        className={`w-6 h-6 rounded-full bg-gradient-to-br border-2 transition-transform cursor-pointer ${style.swatchClass} ${
                          active ? 'scale-125 ring-2 ring-white/80' : 'opacity-80 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Action Footer */}
              <div className="px-6 py-4 bg-[#FAF4EE] border-t border-[#EFE5DB] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DDD2C3] hover:bg-[#F3ECE1] text-xs font-semibold text-[#2A231E] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>ดาวน์โหลดไพ่ (PNG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyTarot}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DDD2C3] hover:bg-[#F3ECE1] text-xs font-semibold text-[#2A231E] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPickedSteps(EMPTY_PICKED);
                    setViewMode('builder');
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2A231E] hover:bg-[#40352E] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <PencilLine className="w-3.5 h-3.5" />
                  <span>ตั้งเจตนาใหม่</span>
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

