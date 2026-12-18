import React from 'react';
import type {
  CardMotif,
  MonthIconType,
  TarotArchetypeId,
  TarotDesignStyleId,
} from '../data/kindnessData';

export const EncouragementJarSvg: React.FC<{ isAnimating?: boolean }> = ({ isAnimating }) => (
  <svg
    viewBox="0 0 180 180"
    className={`w-36 h-36 mx-auto transition-transform duration-200 ${isAnimating ? 'animate-jar-wiggle' : 'group-hover:scale-[1.03]'}`}
    aria-hidden="true"
  >
    {/* Jar Lid / Cork */}
    <rect x="64" y="16" width="52" height="14" rx="5" fill="#D97706" stroke="#9A3412" strokeWidth="2.5" />
    <rect x="52" y="27" width="76" height="13" rx="6" fill="#EA580C" stroke="#9A3412" strokeWidth="2.5" />

    {/* Glass Jar Body */}
    <path
      d="M42 54 C42 44, 52 40, 62 40 L118 40 C128 40, 138 44, 138 54 L138 144 C138 158, 128 164, 114 164 L66 164 C52 164, 42 158, 42 144 Z"
      fill="#FFFDF9"
      stroke="#C2410C"
      strokeWidth="3"
    />
    {/* Subtle glass reflection */}
    <path d="M51 58 L51 142" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" opacity="0.45" />

    {/* Jar Label */}
    <rect x="62" y="54" width="56" height="22" rx="6" fill="#FFF7ED" stroke="#C2410C" strokeWidth="1.8" />
    <text
      x="90"
      y="69"
      textAnchor="middle"
      fill="#9A3412"
      fontSize="10.5"
      fontWeight="600"
      fontFamily="IBM Plex Sans Thai, Noto Sans Thai, sans-serif"
    >
      ส่งใจให้คุณ
    </text>

    {/* Token 1: Sparkles (Purple) */}
    <circle cx="62" cy="100" r="14" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="2" />
    <path
      d="M62 91 L64.2 97.8 L71 100 L64.2 102.2 L62 109 L59.8 102.2 L53 100 L59.8 97.8 Z"
      fill="#F59E0B"
    />

    {/* Token 2: Tulip (Mint) */}
    <circle cx="90" cy="106" r="15" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
    <path d="M90 107 L90 115" stroke="#047857" strokeWidth="2" strokeLinecap="round" />
    <path
      d="M84 99 C84 105, 87 108, 90 108 C93 108, 96 105, 96 99 L93 101 L90 97 L87 101 Z"
      fill="#EC4899"
    />

    {/* Token 3: Smiley (Amber/Peach) */}
    <circle cx="118" cy="100" r="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
    <circle cx="114" cy="98" r="1.5" fill="#92400E" />
    <circle cx="122" cy="98" r="1.5" fill="#92400E" />
    <path d="M113.5 103 C115.5 106, 120.5 106, 122.5 103" fill="none" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />

    {/* Token 4: Star (Gold) */}
    <circle cx="72" cy="136" r="15" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
    <path
      d="M72 126 L74.7 132.2 L81.4 132.8 L76.3 137.2 L77.8 143.8 L72 140.3 L66.2 143.8 L67.7 137.2 L62.6 132.8 L69.3 132.2 Z"
      fill="#EAB308"
      stroke="#A16207"
      strokeWidth="1"
    />

    {/* Token 5: Heart (Pink) */}
    <circle cx="106" cy="136" r="15" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2" />
    <path
      d="M106 144 C106 144, 97 138.5, 97 132.8 C97 130, 99.2 128, 101.8 128 C103.6 128, 105.1 129, 106 130.5 C106.9 129, 108.4 128, 110.2 128 C112.8 128, 115 130, 115 132.8 C115 138.5, 106 144, 106 144 Z"
      fill="#E11D48"
    />
  </svg>
);

export const SeamSiCupSvg: React.FC<{ isAnimating?: boolean }> = ({ isAnimating }) => (
  <svg
    viewBox="0 0 180 180"
    className={`w-36 h-36 mx-auto transition-transform duration-200 ${isAnimating ? 'animate-gentle-shake' : 'group-hover:scale-[1.03]'}`}
    aria-hidden="true"
  >
    {/* Fortune Sticks */}
    <g transform="rotate(-11 78 65)">
      <rect x="70" y="14" width="11" height="65" rx="4" fill="#A7F3D0" stroke="#065F46" strokeWidth="2.2" />
      <rect x="70" y="14" width="11" height="10" rx="3" fill="#059669" />
    </g>
    <g transform="rotate(2 90 65)">
      <rect x="85" y="10" width="11" height="68" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="2.2" />
      <rect x="85" y="10" width="11" height="10" rx="3" fill="#DC2626" />
    </g>
    <g transform="rotate(13 102 65)">
      <rect x="100" y="16" width="11" height="62" rx="4" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="2.2" />
      <rect x="100" y="16" width="11" height="10" rx="3" fill="#7C3AED" />
    </g>

    {/* Bamboo Cup Rim */}
    <rect x="52" y="54" width="76" height="12" rx="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />

    {/* Bamboo Cup Body */}
    <path
      d="M56 66 L124 66 L118 158 C117.6 162, 114.5 164, 110 164 L70 164 C65.5 164, 62.4 162, 62 158 Z"
      fill="#D97706"
      stroke="#78350F"
      strokeWidth="2.5"
    />
    {/* Bamboo horizontal grooves */}
    <line x1="59" y1="84" x2="121" y2="84" stroke="#92400E" strokeWidth="2" opacity="0.6" />
    <line x1="62" y1="142" x2="118" y2="142" stroke="#92400E" strokeWidth="2" opacity="0.6" />

    {/* Center Label */}
    <rect x="65" y="92" width="50" height="38" rx="6" fill="#ECFDF5" stroke="#065F46" strokeWidth="2" />
    <text
      x="90"
      y="108"
      textAnchor="middle"
      fill="#065F46"
      fontSize="10.5"
      fontWeight="700"
      fontFamily="IBM Plex Sans Thai, Noto Sans Thai, sans-serif"
    >
      เซียมซี
    </text>
    <text
      x="90"
      y="123"
      textAnchor="middle"
      fill="#047857"
      fontSize="10"
      fontWeight="600"
      fontFamily="IBM Plex Sans Thai, Noto Sans Thai, sans-serif"
    >
      ใจฟู 100%
    </text>
  </svg>
);

export const QuoteMotifIllustration: React.FC<{ motif: CardMotif; size?: 'sm' | 'lg' }> = ({
  motif,
  size = 'lg',
}) => {
  const cls = size === 'sm' ? 'w-8 h-8' : 'w-24 h-24';

  switch (motif) {
    case 'sakura':
      return (
        <svg viewBox="0 0 96 96" className={cls} aria-hidden="true">
          <g transform="translate(48,48)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                d="M0 -6 C10 -14, 15 -30, 5 -36 L0 -31 L-5 -36 C-15 -30, -10 -14, 0 -6 Z"
                fill="#F472B6"
                stroke="#FBCFE8"
                strokeWidth="1.5"
              />
            ))}
            <circle cx="0" cy="0" r="6" fill="#FDE047" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 10}
                cy={Math.sin((deg * Math.PI) / 180) * 10}
                r="1.8"
                fill="#FEF08A"
              />
            ))}
          </g>
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 96 96" className={cls} aria-hidden="true">
          <path d="M22 76 C36 62, 54 44, 74 20" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M40 58 C24 54, 18 40, 28 32 C38 24, 48 38, 40 58 Z" fill="#84CC16" stroke="#D9F99D" strokeWidth="1.5" />
          <path d="M54 42 C52 24, 64 16, 72 24 C80 32, 68 46, 54 42 Z" fill="#4ADE80" stroke="#BBF7D0" strokeWidth="1.5" />
          <path d="M46 52 C62 56, 72 48, 66 38 C60 28, 48 38, 46 52 Z" fill="#65A30D" stroke="#D9F99D" strokeWidth="1.5" />
        </svg>
      );
    case 'dove':
      return (
        <svg viewBox="0 0 96 96" className={cls} aria-hidden="true">
          <path
            d="M24 58 C34 56, 44 46, 48 34 C54 24, 66 26, 68 35 C72 36, 78 34, 80 37 C75 41, 70 43, 68 47 C66 58, 54 68, 36 66 L22 70 L28 62 Z"
            fill="#F8FAFC"
            stroke="#E2E8F0"
            strokeWidth="1.8"
          />
          <path d="M36 48 C26 36, 20 26, 30 22 C40 20, 48 34, 46 44" fill="#E2E8F0" opacity="0.9" />
          <circle cx="66" cy="34" r="1.8" fill="#475569" />
          <path d="M74 44 C78 46, 82 50, 84 54" stroke="#86EFAC" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="80" cy="49" r="3" fill="#4ADE80" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 96 96" className={cls} aria-hidden="true">
          <circle cx="48" cy="48" r="20" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="2.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1={48 + Math.cos((deg * Math.PI) / 180) * 26}
              y1={48 + Math.sin((deg * Math.PI) / 180) * 26}
              x2={48 + Math.cos((deg * Math.PI) / 180) * 35}
              y2={48 + Math.sin((deg * Math.PI) / 180) * 35}
              stroke="#FDE047"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 96 96" className={cls} aria-hidden="true">
          <line x1="48" y1="12" x2="48" y2="24" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="34" y="24" width="28" height="6" rx="2" fill="#B45309" />
          <rect x="28" y="30" width="40" height="36" rx="16" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
          <ellipse cx="48" cy="48" rx="10" ry="15" fill="#FEF08A" opacity="0.85" />
          <rect x="36" y="66" width="24" height="5" rx="2" fill="#B45309" />
          <line x1="48" y1="71" x2="48" y2="83" stroke="#F87171" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 96 96" className={cls} aria-hidden="true">
          <circle cx="62" cy="36" r="13" fill="#FDE047" opacity="0.9" />
          <path
            d="M26 64 L68 64 C74 64, 78 59, 78 53 C78 47, 73 42, 67 42 C65 34, 58 28, 49 28 C39 28, 31 35, 30 44 C23 45, 18 50, 18 56 C18 61, 22 64, 26 64 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="2"
          />
        </svg>
      );
  }
};

export const MonthIconSvg: React.FC<{ icon: MonthIconType }> = ({ icon }) => {
  switch (icon) {
    case 'calendar':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="16" width="56" height="50" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M12 28 C12 20, 18 16, 24 16 L56 16 C62 16, 68 20, 68 28 L68 32 L12 32 Z" fill="#3B82F6" />
          <rect x="24" y="11" width="6" height="10" rx="3" fill="#1D4ED8" />
          <rect x="50" y="11" width="6" height="10" rx="3" fill="#1D4ED8" />
          {[0, 1, 2, 3].map((col) =>
            [0, 1, 2].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={20 + col * 11}
                y={38 + row * 8}
                width="7"
                height="5"
                rx="1.5"
                fill={col === 3 && row === 1 ? '#2563EB' : '#CBD5E1'}
              />
            ))
          )}
        </svg>
      );
    case 'sprout':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path d="M20 62 C20 52, 60 52, 60 62 Z" fill="#8D6E63" />
          <path d="M40 55 L40 34" stroke="#65A30D" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 38 C26 38, 18 28, 22 20 C32 20, 40 28, 40 38 Z" fill="#A3E635" />
          <path d="M40 34 C54 34, 62 24, 58 16 C48 16, 40 24, 40 34 Z" fill="#84CC16" />
        </svg>
      );
    case 'books':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="18" y="16" width="34" height="36" rx="4" fill="#22C55E" />
          <rect x="21" y="16" width="6" height="36" rx="2" fill="#15803D" />
          <rect x="28" y="24" width="34" height="36" rx="4" fill="#EF4444" />
          <rect x="31" y="24" width="6" height="36" rx="2" fill="#B91C1C" />
          <rect x="22" y="34" width="36" height="32" rx="4" fill="#38BDF8" />
          <rect x="25" y="34" width="6" height="32" rx="2" fill="#0284C7" />
          <line x1="35" y1="45" x2="52" y2="45" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="35" y1="52" x2="48" y2="52" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'runner':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <circle cx="44" cy="18" r="6.5" fill="#FBBF24" />
          <path d="M40 26 L48 26 L46 42 L36 42 Z" fill="#FB7185" />
          <path d="M42 29 L55 34 L58 28" fill="none" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M39 29 L28 36 L25 43" fill="none" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 42 L54 54 L49 64" fill="none" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 42 L30 54 L20 56" fill="none" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path d="M30 28 C30 16, 50 16, 50 28" fill="none" stroke="#0D9488" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="18" y="28" width="44" height="38" rx="8" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
          <path
            d="M40 54 C40 54, 31 48.5, 31 43 C31 40, 33.2 38, 35.8 38 C37.6 38, 39.1 39, 40 40.5 C40.9 39, 42.4 38, 44.2 38 C46.8 38, 49 40, 49 43 C49 48.5, 40 54, 40 54 Z"
            fill="#14B8A6"
          />
        </svg>
      );
    case 'gift':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="16" y="32" width="48" height="34" rx="6" fill="#FB923C" />
          <rect x="14" y="24" width="52" height="12" rx="4" fill="#F97316" />
          <rect x="36" y="24" width="8" height="42" fill="#FEF08A" />
          <path d="M40 24 C32 14, 24 18, 28 24 Z" fill="#FDE047" />
          <path d="M40 24 C48 14, 56 18, 52 24 Z" fill="#FDE047" />
        </svg>
      );
  }
};

export const ManifestTarotThumbSvg: React.FC = () => (
  <svg
    viewBox="0 0 180 180"
    className="w-36 h-36 mx-auto transition-transform duration-200 group-hover:scale-[1.03]"
    aria-hidden="true"
  >
    {/* Left Tarot Card: Midnight Gold */}
    <g transform="rotate(-14 70 105)">
      <rect x="28" y="34" width="66" height="106" rx="10" fill="#2E1065" stroke="#E6B85C" strokeWidth="2" />
      <rect x="34" y="40" width="54" height="94" rx="7" fill="none" stroke="#F5D782" strokeWidth="1" opacity="0.55" />
      <path d="M61 66 C53 68, 49 76, 52 84 C55 91, 63 94, 70 90 C62 92, 56 86, 56 78 C56 72, 58 68, 61 66 Z" fill="#FDE047" />
    </g>

    {/* Right Tarot Card: Emerald Botanical */}
    <g transform="rotate(14 110 105)">
      <rect x="86" y="34" width="66" height="106" rx="10" fill="#0F3D32" stroke="#D6B96E" strokeWidth="2" />
      <rect x="92" y="40" width="54" height="94" rx="7" fill="none" stroke="#A7F3D0" strokeWidth="1" opacity="0.5" />
      <circle cx="119" cy="76" r="10" fill="#34D399" opacity="0.85" />
      <circle cx="119" cy="76" r="4" fill="#FEF08A" />
    </g>

    {/* Center Main Tarot Card: Sakura Ivory / Sun */}
    <rect x="50" y="20" width="80" height="132" rx="13" fill="#FFFDF9" stroke="#C85340" strokeWidth="2.8" />
    <rect x="56" y="26" width="68" height="120" rx="9" fill="#FFF6F4" stroke="#E5988B" strokeWidth="1.5" strokeDasharray="3 2" />

    <circle cx="90" cy="70" r="17" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <line
        key={deg}
        x1={90 + Math.cos((deg * Math.PI) / 180) * 21}
        y1={70 + Math.sin((deg * Math.PI) / 180) * 21}
        x2={90 + Math.cos((deg * Math.PI) / 180) * 26}
        y2={70 + Math.sin((deg * Math.PI) / 180) * 26}
        stroke="#EA580C"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ))}
    <circle cx="90" cy="70" r="6.5" fill="#FB923C" />

    <rect x="63" y="112" width="54" height="21" rx="6" fill="#FCE5E0" stroke="#C85340" strokeWidth="1.5" />
    <text
      x="90"
      y="126"
      textAnchor="middle"
      fill="#9A3412"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="IBM Plex Sans Thai, Noto Sans Thai, sans-serif"
    >
      MANIFEST
    </text>
  </svg>
);

export const TarotArchetypeSvg: React.FC<{
  archetype: TarotArchetypeId;
  designStyle?: TarotDesignStyleId;
}> = ({ archetype, designStyle = 'midnight_gold' }) => {
  const isLightTheme = designStyle === 'sakura_ivory';
  const strokeMain = isLightTheme ? '#B54B3B' : '#FEF3C7';
  const starAccent = isLightTheme ? '#D97706' : '#FDE68A';

  switch (archetype) {
    case 'confidence':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <circle cx="60" cy="60" r="24" fill="#FBBF24" stroke={strokeMain} strokeWidth="2.5" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1={60 + Math.cos((deg * Math.PI) / 180) * 30}
              y1={60 + Math.sin((deg * Math.PI) / 180) * 30}
              x2={60 + Math.cos((deg * Math.PI) / 180) * (deg % 60 === 0 ? 44 : 38)}
              y2={60 + Math.sin((deg * Math.PI) / 180) * (deg % 60 === 0 ? 44 : 38)}
              stroke={starAccent}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          ))}
          <circle cx="60" cy="60" r="11" fill="#EA580C" />
        </svg>
      );
    case 'growth':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <path d="M26 94 C36 86, 84 86, 94 94 Z" fill="#B45309" opacity="0.75" />
          <path d="M60 88 L60 44" stroke="#65A30D" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 66 C38 66, 28 50, 36 40 C48 36, 58 50, 60 66 Z" fill="#84CC16" stroke={strokeMain} strokeWidth="1.5" />
          <path d="M60 54 C82 54, 92 38, 84 28 C72 24, 62 38, 60 54 Z" fill="#22C55E" stroke={strokeMain} strokeWidth="1.5" />
          <circle cx="60" cy="30" r="6" fill="#FBBF24" />
        </svg>
      );
    case 'work':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <path
            d="M60 16 L67 48 L98 55 L67 62 L60 94 L53 62 L22 55 L53 48 Z"
            fill="#FBBF24"
            stroke={strokeMain}
            strokeWidth="2"
          />
          <circle cx="32" cy="28" r="3" fill={starAccent} />
          <circle cx="88" cy="28" r="3" fill={starAccent} />
          <circle cx="86" cy="84" r="2.5" fill={starAccent} />
          <circle cx="34" cy="84" r="2.5" fill={starAccent} />
        </svg>
      );
    case 'rest':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <path
            d="M72 26 C52 28, 38 44, 40 64 C42 82, 58 94, 78 92 C60 98, 36 88, 30 68 C24 46, 38 24, 60 22 C64 22, 68 23, 72 26 Z"
            fill="#FBBF24"
            stroke={strokeMain}
            strokeWidth="2"
          />
          <path d="M80 42 L82 47 L87 49 L82 51 L80 56 L78 51 L73 49 L78 47 Z" fill={starAccent} />
          <circle cx="68" cy="64" r="3" fill={starAccent} />
        </svg>
      );
    case 'relationship':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <circle cx="48" cy="58" r="22" fill="none" stroke={isLightTheme ? '#E11D48' : '#FBCFE8'} strokeWidth="3.5" />
          <circle cx="72" cy="58" r="22" fill="none" stroke={starAccent} strokeWidth="3.5" />
          <path
            d="M60 71 C60 71, 49 63, 49 56 C49 52.5, 52 50, 55 50 C57.2 50, 59 51.5, 60 53.3 C61 51.5, 62.8 50, 65 50 C68 50, 71 52.5, 71 56 C71 63, 60 71, 60 71 Z"
            fill="#F43F5E"
          />
        </svg>
      );
    case 'newstart':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <line x1="20" y1="78" x2="100" y2="78" stroke={starAccent} strokeWidth="3" strokeLinecap="round" />
          <path d="M36 78 A24 24 0 0 1 84 78 Z" fill="#FB923C" stroke={strokeMain} strokeWidth="2" />
          {[180, 210, 240, 270, 300, 330, 0].map((deg) => (
            <line
              key={deg}
              x1={60 + Math.cos((deg * Math.PI) / 180) * 30}
              y1={78 + Math.sin((deg * Math.PI) / 180) * 30}
              x2={60 + Math.cos((deg * Math.PI) / 180) * 40}
              y2={78 + Math.sin((deg * Math.PI) / 180) * 40}
              stroke={starAccent}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );
    case 'courage':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto" aria-hidden="true">
          <path d="M22 46 C42 46, 56 36, 76 36 C86 36, 92 42, 86 49 C80 54, 72 50, 74 44" fill="none" stroke={isLightTheme ? '#0284C7' : '#BAE6FD'} strokeWidth="4" strokeLinecap="round" />
          <path d="M18 64 C48 64, 66 56, 94 56 C102 56, 106 63, 98 69" fill="none" stroke={isLightTheme ? '#0EA5E9' : '#E0F2FE'} strokeWidth="4" strokeLinecap="round" />
          <path d="M30 80 C48 80, 62 74, 80 74 C88 74, 90 82, 82 86" fill="none" stroke={starAccent} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M56 30 L58 35 L63 37 L58 39 L56 44 L54 39 L49 37 L54 35 Z" fill="#FBBF24" />
        </svg>
      );
  }
};
