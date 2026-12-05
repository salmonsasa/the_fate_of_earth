import React, { useEffect, useState } from 'react';
import { CARD_BACK_IMAGE, SDG_METADATA, TarotCard } from '../data/tarotData';

interface TarotCardViewProps {
  card: TarotCard;
  isFlipped: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  interactive?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-28 sm:w-32 aspect-[3/4]',
  md: 'w-52 sm:w-60 aspect-[3/4]',
  lg: 'w-60 sm:w-72 aspect-[3/4]',
};

const FoolCardIllustration: React.FC = () => (
  <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[10px] border border-[#8e6d32]/65 bg-gradient-to-b from-[#f6edd6] via-[#eadab7] to-[#dec79b] text-[#2c2113]">
    <svg
      viewBox="0 0 240 310"
      className="h-full w-full"
      role="img"
      aria-label="0 · 愚者（The Fool）塔羅牌"
    >
      <defs>
        <radialGradient id="foolSunGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4be" />
          <stop offset="55%" stopColor="#eab74e" />
          <stop offset="100%" stopColor="#d18b2e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="foolSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8efd6" />
          <stop offset="65%" stopColor="#e8d6ad" />
          <stop offset="100%" stopColor="#d7bd8a" />
        </linearGradient>
      </defs>

      {/* Parchment sky */}
      <rect x="6" y="6" width="228" height="298" rx="8" fill="url(#foolSkyGrad)" />
      {/* Double ornate frame */}
      <rect
        x="10"
        y="10"
        width="220"
        height="290"
        rx="6"
        fill="none"
        stroke="#8c682b"
        strokeWidth="1.8"
      />
      <rect
        x="15"
        y="15"
        width="210"
        height="280"
        rx="4"
        fill="none"
        stroke="#8c682b"
        strokeWidth="0.7"
        strokeDasharray="3 3"
      />

      {/* Roman Numeral Top */}
      <text
        x="120"
        y="34"
        textAnchor="middle"
        fill="#6b4e1e"
        fontSize="14"
        fontWeight="700"
        letterSpacing="3"
      >
        0
      </text>

      {/* Rising Sun in upper right */}
      <circle cx="188" cy="60" r="34" fill="url(#foolSunGrad)" />
      <circle cx="188" cy="60" r="15" fill="#f7d36f" stroke="#9e6d21" strokeWidth="1.2" />
      <g stroke="#b8842d" strokeWidth="1.2" opacity="0.85">
        <line x1="188" y1="36" x2="188" y2="26" />
        <line x1="188" y1="84" x2="188" y2="94" />
        <line x1="164" y1="60" x2="154" y2="60" />
        <line x1="212" y1="60" x2="222" y2="60" />
        <line x1="171" y1="43" x2="164" y2="36" />
        <line x1="205" y1="77" x2="212" y2="84" />
        <line x1="171" y1="77" x2="164" y2="84" />
        <line x1="205" y1="43" x2="212" y2="36" />
      </g>

      {/* Distant mountain peaks */}
      <path
        d="M15 215 L52 156 L84 188 L118 142 L152 195 L180 175 L225 220 L225 256 L15 256 Z"
        fill="#d1b88a"
        stroke="#7b5c2c"
        strokeWidth="1.2"
      />
      <path d="M118 142 L106 164 L118 160 L128 166 Z" fill="#f9f2e2" opacity="0.85" />

      {/* Precipice Cliff */}
      <path
        d="M15 205 L95 212 L134 226 L142 252 L116 268 L15 268 Z"
        fill="#8a6c44"
        stroke="#46331b"
        strokeWidth="1.6"
      />
      <path
        d="M15 222 L92 227 L118 242 M42 246 L96 250"
        fill="none"
        stroke="#523b20"
        strokeWidth="1"
        opacity="0.7"
      />

      {/* Traveler Silhouette (The Fool) */}
      {/* Cloak & tunic */}
      <path
        d="M84 152 L104 148 L112 198 L98 205 L82 200 Z"
        fill="#234840"
        stroke="#1b140c"
        strokeWidth="1.4"
      />
      {/* Flowing red/gold cape */}
      <path
        d="M85 152 Q64 166 56 186 Q76 184 86 176 Z"
        fill="#a34034"
        stroke="#3b1d12"
        strokeWidth="1.2"
      />
      {/* Legs mid-stride near cliff edge */}
      <path
        d="M90 198 L85 216 M102 198 L116 218"
        stroke="#2b1e12"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Head & feathered cap */}
      <circle cx="96" cy="136" r="10.5" fill="#f3dfc1" stroke="#3b2814" strokeWidth="1.3" />
      <path
        d="M84 134 Q96 121 108 131 L101 124 Q88 122 84 134 Z"
        fill="#c99335"
        stroke="#3b2814"
        strokeWidth="1.1"
      />
      <path d="M84 132 Q72 118 68 122" fill="none" stroke="#9e362a" strokeWidth="2.2" />

      {/* Staff & boundle over shoulder */}
      <line x1="64" y1="150" x2="122" y2="124" stroke="#4e351a" strokeWidth="2.4" />
      <circle cx="64" cy="154" r="8" fill="#8b6236" stroke="#3b2612" strokeWidth="1.2" />

      {/* White rose in left hand */}
      <line x1="106" y1="168" x2="123" y2="160" stroke="#3b5e36" strokeWidth="1.5" />
      <circle cx="125" cy="158" r="5" fill="#fffdf7" stroke="#7d6847" strokeWidth="1" />

      {/* Small loyal companion dog at heels */}
      <path
        d="M54 202 Q62 195 70 201 L73 212 L68 212 L66 206 L58 206 L56 212 L51 212 Z"
        fill="#f7f2e4"
        stroke="#4f3b21"
        strokeWidth="1.2"
      />

      {/* Footer Ribbon */}
      <rect x="15" y="256" width="210" height="39" rx="3" fill="#172420" />
      <text
        x="120"
        y="273"
        textAnchor="middle"
        fill="#f6efe0"
        fontSize="13.5"
        fontWeight="700"
        letterSpacing="1.5"
      >
        0 · 愚者
      </text>
      <text
        x="120"
        y="287"
        textAnchor="middle"
        fill="#d4a853"
        fontSize="8.5"
        letterSpacing="1.6"
      >
        THE FOOL · 命運迷霧牌
      </text>
    </svg>
  </div>
);

export const TarotCardView: React.FC<TarotCardViewProps> = ({
  card,
  isFlipped,
  size = 'lg',
  onClick,
  interactive = false,
  className = '',
}) => {
  const [backImgFailed, setBackImgFailed] = useState(false);
  const [frontImgFailed, setFrontImgFailed] = useState(false);
  const sdgMeta = SDG_METADATA[card.sdg];

  useEffect(() => {
    setFrontImgFailed(false);
  }, [card.id]);

  return (
    <div
      onClick={interactive ? onClick : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      aria-label={interactive ? `選擇塔羅牌：${card.nameZh}` : `${card.nameZh} 塔羅牌`}
      className={`perspective-1200 select-none ${SIZE_CLASSES[size]} ${
        interactive
          ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1614]'
          : ''
      } ${className}`}
    >
      <div
        className={`preserve-3d relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Card Back */}
        <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[14px] border border-[#d4a853]/45 bg-[#10211d] shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
          {!backImgFailed ? (
            <img
              src={CARD_BACK_IMAGE}
              alt="地球的命運塔羅牌背"
              referrerPolicy="no-referrer"
              onError={() => setBackImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#132924] to-[#0a1613] p-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d4a853]/60">
                <span className="font-display text-2xl text-[#d4a853]">✦</span>
              </div>
              <span className="mt-3 font-display text-xs tracking-widest text-[#d4a853]/80">
                FATE OF THE EARTH
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 rounded-[14px] ring-1 ring-inset ring-[#f2d07d]/20" />
        </div>

        {/* Card Front */}
        <div className="backface-hidden rotate-y-180 absolute inset-0 overflow-hidden rounded-[14px] border border-[#d4a853]/65 bg-[#f2ead8] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          {card.svgMotif === 'fool' ? (
            <FoolCardIllustration />
          ) : card.imagePath && !frontImgFailed ? (
            <div className="relative h-full w-full overflow-hidden rounded-[10px]">
              <img
                src={card.imagePath}
                alt={`${card.nameZh}（${sdgMeta.titleZh}）`}
                referrerPolicy="no-referrer"
                onError={() => setFrontImgFailed(true)}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1614]/92 via-[#0b1614]/50 to-transparent px-3 pb-2.5 pt-8 text-center">
                <div className="font-display text-sm font-semibold tracking-wide text-[#f6efe0]">
                  {card.arcanaNumber} · {card.nameZh}
                </div>
                <div className="text-[11px] text-[#e7d6ad]">
                  SDG {sdgMeta.number} · {sdgMeta.titleZh}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-[10px] border border-[#8e6d32]/40 bg-[#f5eedc] p-4 text-center text-[#221c12]">
              <div className="font-display text-xl font-bold">
                {card.arcanaNumber} · {card.nameZh}
              </div>
              <div className="mt-2 text-xs text-[#5b4726]">
                SDG {sdgMeta.number} · {sdgMeta.titleZh}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
