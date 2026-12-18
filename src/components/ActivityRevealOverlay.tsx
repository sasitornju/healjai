import React, { useEffect } from 'react';
import type { CardMotif } from '../data/kindnessData';
import {
  EncouragementJarSvg,
  ManifestTarotThumbSvg,
  QuoteMotifIllustration,
  SeamSiCupSvg,
} from './Illustrations';

export type RevealActivityType = 'jar' | 'card' | 'seamsi' | 'manifest';

export interface ActivityRevealPayload {
  type: RevealActivityType;
  cardMotif?: CardMotif;
  cardNumber?: 1 | 2 | 3 | 4 | 5 | 6;
}

interface ActivityRevealOverlayProps {
  activity: ActivityRevealPayload | null;
  isExiting?: boolean;
  onSkip: () => void;
}

interface ThemeMeta {
  badge: string;
  title: string;
  subtitle: string;
  rayColor: string;
  sparklePrimary: string;
  sparkleSecondary: string;
  haloBorder: string;
  medallionBg: string;
  badgeBg: string;
}

const THEME_BY_TYPE: Record<RevealActivityType, ThemeMeta> = {
  jar: {
    badge: 'ฟีเจอร์ที่ 1 · โหลกำลังใจ',
    title: 'โหลสุ่มข้อความส่งใจ',
    subtitle: 'กำลังเปิดโหลเก็บเกี่ยวข้อความอบอุ่นหัวใจให้คุณ...',
    rayColor: '#FBBF24',
    sparklePrimary: '#FDE047',
    sparkleSecondary: '#FDBA74',
    haloBorder: 'border-amber-300/75',
    medallionBg: 'from-[#FFF8EE] via-[#FFE9CD] to-[#FFD8A8]',
    badgeBg: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
  },
  card: {
    badge: 'ฟีเจอร์ที่ 2 · ไพ่คำคมชวนคิด',
    title: 'เปิดไพ่คำคมแรงบันดาลใจ',
    subtitle: 'แสงแห่งแรงบันดาลใจกำลังส่องประกายบนหน้าไพ่...',
    rayColor: '#C4B5FD',
    sparklePrimary: '#FDE047',
    sparkleSecondary: '#DDD6FE',
    haloBorder: 'border-violet-300/75',
    medallionBg: 'from-[#4C1D95] via-[#3B1578] to-[#2E1065]',
    badgeBg: 'bg-violet-400/20 text-violet-100 border-violet-300/40',
  },
  seamsi: {
    badge: 'ฟีเจอร์ที่ 3 · เซียมซีใจฟู',
    title: 'เซียมซีคำคมใจฟู',
    subtitle: 'กำลังเขย่ากระบอกเซียมซีรับพลังบวกและคำอวยพร...',
    rayColor: '#6EE7B7',
    sparklePrimary: '#FDE047',
    sparkleSecondary: '#A7F3D0',
    haloBorder: 'border-emerald-300/75',
    medallionBg: 'from-[#ECFDF5] via-[#D1FAE5] to-[#A7F3D0]',
    badgeBg: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40',
  },
  manifest: {
    badge: 'ฟีเจอร์ที่ 4 · Manifest ประจำวัน',
    title: 'ตั้งเจตนา & ไพ่ทาโรต์ประจำวัน',
    subtitle: 'กำลังจุดประกายความตั้งใจดีและเตรียมไพ่ทาโรต์ของคุณ...',
    rayColor: '#FDA4AF',
    sparklePrimary: '#FDE047',
    sparkleSecondary: '#FECDD3',
    haloBorder: 'border-rose-300/75',
    medallionBg: 'from-[#FFF5F3] via-[#FFE2DC] to-[#FECACA]',
    badgeBg: 'bg-rose-400/20 text-rose-100 border-rose-300/40',
  },
};

const FOUR_POINT_STAR = 'M0 -18 L4.6 -4.6 L18 0 L4.6 4.6 L0 18 L-4.6 4.6 L-18 0 L-4.6 -4.6 Z';

const INNER_SPARKLE_POINTS: Array<{ x: number; y: number; scale: number; gold: boolean }> = [
  { x: 500, y: 155, scale: 1.15, gold: true },
  { x: 645, y: 205, scale: 0.9, gold: false },
  { x: 695, y: 350, scale: 1.2, gold: true },
  { x: 640, y: 495, scale: 0.95, gold: false },
  { x: 500, y: 545, scale: 1.15, gold: true },
  { x: 355, y: 495, scale: 0.9, gold: false },
  { x: 305, y: 350, scale: 1.2, gold: true },
  { x: 360, y: 205, scale: 0.95, gold: false },
];

const OUTER_SPARKLE_POINTS: Array<{ x: number; y: number; scale: number; gold: boolean }> = [
  { x: 210, y: 135, scale: 1.1, gold: true },
  { x: 380, y: 90, scale: 0.85, gold: false },
  { x: 635, y: 95, scale: 1.0, gold: true },
  { x: 805, y: 145, scale: 1.2, gold: false },
  { x: 865, y: 315, scale: 0.95, gold: true },
  { x: 815, y: 525, scale: 1.15, gold: false },
  { x: 640, y: 605, scale: 0.9, gold: true },
  { x: 365, y: 605, scale: 1.05, gold: false },
  { x: 185, y: 530, scale: 1.2, gold: true },
  { x: 135, y: 330, scale: 0.95, gold: false },
  { x: 115, y: 215, scale: 0.75, gold: true },
  { x: 885, y: 225, scale: 0.8, gold: true },
];

export const ActivityRevealOverlay: React.FC<ActivityRevealOverlayProps> = ({
  activity,
  isExiting = false,
  onSkip,
}) => {
  useEffect(() => {
    if (!activity || isExiting) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSkip();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activity, isExiting, onSkip]);

  if (!activity) return null;

  const theme = THEME_BY_TYPE[activity.type];

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center p-6 overflow-hidden bg-[#1B130F]/72 backdrop-blur-[4px] select-none ${
        isExiting
          ? 'z-[60] pointer-events-none animate-overlay-fade-out'
          : 'z-50 cursor-pointer animate-overlay-fade-in'
      }`}
      role="status"
      aria-live="polite"
      aria-label={theme.title}
      onClick={isExiting ? undefined : onSkip}
    >
      {/* Fullscreen Radiating Sparkle Field */}
      <svg
        viewBox="0 0 1000 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Radial burst ring 1 */}
        <g className="animate-star-burst-ring">
          {INNER_SPARKLE_POINTS.map((pt, idx) => (
            <g
              key={`in-${idx}`}
              transform={`translate(${pt.x}, ${pt.y}) scale(${pt.scale})`}
            >
              <path
                d={FOUR_POINT_STAR}
                fill={pt.gold ? theme.sparklePrimary : theme.sparkleSecondary}
                opacity="0.95"
              />
              <circle cx="20" cy="-14" r="3" fill="#FFFFFF" opacity="0.85" />
            </g>
          ))}
        </g>

        {/* Radial burst ring 2 */}
        <g className="animate-star-burst-outer">
          {OUTER_SPARKLE_POINTS.map((pt, idx) => (
            <g
              key={`out-${idx}`}
              transform={`translate(${pt.x}, ${pt.y}) scale(${pt.scale})`}
            >
              <path
                d={FOUR_POINT_STAR}
                fill={pt.gold ? theme.sparklePrimary : theme.sparkleSecondary}
                opacity="0.9"
              />
            </g>
          ))}
        </g>

        {/* Ambient screen-wide twinkling stars */}
        {[
          { x: 95, y: 110, s: 0.75, fast: true },
          { x: 265, y: 185, s: 0.6, fast: false },
          { x: 745, y: 165, s: 0.8, fast: true },
          { x: 910, y: 115, s: 0.65, fast: false },
          { x: 145, y: 445, s: 0.7, fast: false },
          { x: 260, y: 560, s: 0.85, fast: true },
          { x: 760, y: 545, s: 0.75, fast: false },
          { x: 905, y: 455, s: 0.7, fast: true },
          { x: 470, y: 105, s: 0.65, fast: true },
          { x: 540, y: 615, s: 0.75, fast: false },
        ].map((star, idx) => (
          <g
            key={`tw-${idx}`}
            transform={`translate(${star.x}, ${star.y}) scale(${star.s})`}
          >
            <path
              d={FOUR_POINT_STAR}
              fill={idx % 2 === 0 ? '#FEF08A' : theme.sparkleSecondary}
              className={star.fast ? 'animate-sparkle-fast' : 'animate-sparkle-slow'}
            />
          </g>
        ))}
      </svg>

      {/* Center Sunburst Rays */}
      <svg
        viewBox="0 0 400 400"
        className="absolute w-[560px] h-[560px] sm:w-[760px] sm:h-[760px] pointer-events-none animate-sunburst-spin"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="reveal-aura-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
            <stop offset="45%" stopColor={theme.rayColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={theme.rayColor} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="195" fill="url(#reveal-aura-grad)" />
        {Array.from({ length: 16 }).map((_, idx) => {
          const deg = idx * 22.5;
          return (
            <polygon
              key={deg}
              transform={`rotate(${deg} 200 200)`}
              points="200,200 189,14 211,14"
              fill={idx % 2 === 0 ? '#FEF08A' : theme.rayColor}
              opacity={idx % 2 === 0 ? 0.34 : 0.2}
            />
          );
        })}
      </svg>

      {/* Expanding Luminous Halo Rings */}
      <div
        className={`absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border-2 ${theme.haloBorder} pointer-events-none animate-halo-ring`}
        aria-hidden="true"
      />
      <div
        className={`absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border ${theme.haloBorder} pointer-events-none animate-halo-ring-delayed`}
        aria-hidden="true"
      />

      {/* Hero Showcase Stage */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md animate-hero-icon-pop">
        <div
          className={`relative w-48 h-48 sm:w-56 sm:h-56 rounded-[2.5rem] bg-gradient-to-br ${theme.medallionBg} border-2 border-white/80 shadow-[0_0_70px_rgba(253,224,71,0.5)] flex items-center justify-center p-4`}
        >
          {/* Corner Mini Sparkle Accents */}
          <svg
            viewBox="0 0 24 24"
            className="w-7 h-7 absolute -top-3 -right-3 text-yellow-200 animate-sparkle-fast"
            aria-hidden="true"
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="currentColor"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 absolute -bottom-2 -left-2 text-amber-100 animate-sparkle-slow"
            aria-hidden="true"
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="currentColor"
            />
          </svg>

          {activity.type === 'jar' && (
            <div className="scale-110 sm:scale-125">
              <EncouragementJarSvg isAnimating />
            </div>
          )}

          {activity.type === 'card' && (
            <div className="w-32 h-40 sm:w-36 sm:h-44 rounded-2xl bg-gradient-to-b from-[#5B21B6] to-[#2E1065] border-2 border-[#F5D782] p-2.5 flex flex-col items-center justify-center gap-2 shadow-xl">
              <div className="w-full h-full rounded-xl border border-[#F5D782]/45 flex flex-col items-center justify-center gap-2">
                <QuoteMotifIllustration motif={activity.cardMotif ?? 'sakura'} size="lg" />
                {activity.cardNumber && (
                  <span className="text-[11px] font-bold text-[#FDE68A] tracking-wide">
                    ไพ่ใบที่ {activity.cardNumber}
                  </span>
                )}
              </div>
            </div>
          )}

          {activity.type === 'seamsi' && (
            <div className="scale-110 sm:scale-125">
              <SeamSiCupSvg isAnimating />
            </div>
          )}

          {activity.type === 'manifest' && (
            <div className="scale-110 sm:scale-125">
              <ManifestTarotThumbSvg />
            </div>
          )}
        </div>

        <span
          className={`mt-6 px-3.5 py-1 rounded-xl border text-xs font-semibold tracking-wide ${theme.badgeBg}`}
        >
          {theme.badge}
        </span>

        <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-white drop-shadow-md">
          {theme.title}
        </h3>
        <p className="mt-1.5 text-sm text-white/85 drop-shadow-xs">
          {theme.subtitle}
        </p>
      </div>
    </div>
  );
};
