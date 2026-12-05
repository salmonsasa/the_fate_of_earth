import React, { useState } from 'react';
import { Award, Download, Music, Newspaper, Volume2, VolumeX } from 'lucide-react';
import { TABLE_BACKDROP_IMAGE } from '../data/tarotData';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface TitleScreenProps {
  onStartChallenge: () => void;
  onOpenAchievementsAndNews: (tab?: 'news' | 'achievements' | 'widget') => void;
  isMuted: boolean;
  onToggleMute: () => void;
  unlockedAchievementsCount: number;
  totalAchievementsCount: number;
  completedSdgsCount: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartChallenge,
  onOpenAchievementsAndNews,
  isMuted,
  onToggleMute,
  unlockedAchievementsCount,
  totalAchievementsCount,
  completedSdgsCount,
}) => {
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0b1614] text-[#f3eee3]">
      {!backdropFailed && (
        <img
          src={TABLE_BACKDROP_IMAGE}
          alt="地球的命運占卜桌背景"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-36"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(16,38,33,0.48)_0%,rgba(11,22,20,0.88)_68%,rgba(8,16,14,0.98)_100%)]"
      />

      {/* Minimal Game Top Controls */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3 text-xs text-[#cbb992]">
          <span className="font-mono-num">SDGs 7 · 13 · 14 · 15</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">已守護 {completedSdgsCount}/4 主題</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            成就 {unlockedAchievementsCount}/{totalAchievementsCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={() => install()}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#d4a853]/45 bg-[#152723]/85 px-3 py-1.5 text-xs font-medium text-[#f2d07d] transition-colors hover:bg-[#1e3731] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              安裝手機小工具
            </button>
          )}
          {!isInstalled && isIOS && (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#d4a853]/45 bg-[#152723]/85 px-3 py-1.5 text-xs font-medium text-[#f2d07d] transition-colors hover:bg-[#1e3731] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              加入手機桌面
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? '開啟遊戲主音樂與音效' : '靜音'}
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#f3eee3]/15 bg-[#152723]/85 px-3 py-1.5 text-xs text-[#e9e1d2] transition-colors hover:border-[#d4a853]/45 hover:text-white whitespace-nowrap shrink-0"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#d4a853]" />}
            <span className="hidden sm:inline">{isMuted ? '靜音中' : '主音樂播放'}</span>
          </button>
        </div>
      </div>

      {/* Center Hero Title Lockup: "地球的命運" */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-8 text-center">
        <svg viewBox="0 0 200 84" className="mb-4 h-18 w-44 text-[#d4a853]" aria-hidden="true">
          <circle cx="100" cy="42" r="28" fill="none" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
          <circle cx="100" cy="42" r="20" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" />
          <path d="M16 42 L62 42 M138 42 L184 42" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
          <path d="M100 10 L105 37 L132 42 L105 47 L100 74 L95 47 L68 42 L95 37 Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="100" cy="42" r="4" fill="currentColor" />
        </svg>

        <p className="mb-2 text-xs tracking-[0.24em] text-[#d4a853]">
          聯合國 SDGs × 塔羅神諭 × 3D 預言試煉
        </p>
        <h1 className="font-display text-balance text-5xl font-bold tracking-wider text-[#f7f2e7] sm:text-7xl">
          地球的命運
        </h1>
        <p className="mt-4 max-w-lg text-pretty text-sm leading-relaxed text-[#d7cfc0] sm:text-base">
          抽取塔羅牌進入潔淨能源、氣候行動、海洋或陸域生態試煉，集齊五枚永續命運碎片並踏入 3D 預言戰場撃敗災厄大魔王。
        </p>

        {/* Two Primary Choices from Flowchart */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onStartChallenge}
            className="min-h-[50px] rounded-xl bg-[#d4a853] px-8 py-3 text-base font-semibold text-[#111a17] shadow-[0_10px_30px_rgba(212,168,83,0.3)] transition-transform duration-150 hover:scale-[1.02] hover:bg-[#e2b969] active:scale-[0.99] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e2a8]"
          >
            進入挑戰命運
          </button>

          <button
            type="button"
            onClick={() => onOpenAchievementsAndNews('news')}
            className="flex min-h-[50px] items-center gap-2 rounded-xl border border-[#d4a853]/40 bg-[#152723]/88 px-6 py-3 text-sm font-medium text-[#f2e8d4] transition-colors duration-150 hover:border-[#d4a853]/75 hover:bg-[#1b312c] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a853]"
          >
            <Award className="h-4 w-4 text-[#d4a853]" />
            <Newspaper className="h-4 w-4 text-[#d4a853]" />
            檢視成就與每週新聞
          </button>
        </div>

        <p className="mt-7 flex items-center justify-center gap-2 text-xs text-[#9c988b]">
          <Music className="h-3.5 w-3.5 text-[#d4a853]/70" />
          <span>Enter 開始挑戰 · WASD 3D 移動 · Space 攻擊魔王 · E 開啟立碑 · M 靜音</span>
        </p>
      </main>

      {/* Quiet Four-Theme Legend */}
      <div className="relative z-10 border-t border-[#f3eee3]/10 bg-[#0c1916]/80 px-6 py-3.5 text-center text-xs text-[#b5ae9f]">
        <span>SDG 7 可負擔的潔淨能源</span>
        <span className="mx-2.5 text-[#d4a853]/60" aria-hidden="true">·</span>
        <span>SDG 13 氣候行動</span>
        <span className="mx-2.5 text-[#d4a853]/60" aria-hidden="true">·</span>
        <span>SDG 14 保育海洋生態</span>
        <span className="mx-2.5 text-[#d4a853]/60" aria-hidden="true">·</span>
        <span>SDG 15 保育陸域生態</span>
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#d4a853]/40 bg-[#132420] p-6 text-left shadow-2xl">
            <h2 className="font-display text-xl font-semibold text-[#f7f2e7]">
              將「地球的命運」加入手機桌面
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d7cfc0]">
              1. 點擊 Safari 下方或右上方的 <strong>分享（Share）</strong> 按鈕。
              <br />
              2. 向下滑動並選擇 <strong>加入主畫面（Add to Home Screen）</strong>。
              <br />
              3. 即可作為手機桌面小工具與遊戲使用，並接收每週推播新聞。
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#d4a853] py-2.5 text-sm font-semibold text-[#111a17] hover:bg-[#e2b969]"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
