import React from 'react';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PROPHECY_CONCEPT_IMAGE,
  PROPHECY_MODULES,
  ProphecyModule,
  SDG_METADATA,
  SdgCode,
} from '../data/tarotData';

interface ProphecyReadingStageProps {
  sdg: SdgCode;
  shards: number;
  customProphecyModule?: ProphecyModule | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onEnter3DArena: () => void;
}

export const ProphecyReadingStage: React.FC<ProphecyReadingStageProps> = ({
  sdg,
  shards,
  customProphecyModule,
  isMuted,
  onToggleMute,
  onEnter3DArena,
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const mod = customProphecyModule ?? PROPHECY_MODULES[sdg];
  const meta = SDG_METADATA[sdg];

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-y-auto bg-[#0b1614] text-[#f3eee3]">
      {!imgFailed && (
        <img
          src={PROPHECY_CONCEPT_IMAGE}
          alt="命運預言殿堂"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-20"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(24,38,34,0.72)_0%,rgba(10,19,17,0.94)_75%)]"
      />

      <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="text-xs text-[#cbb992]">
          <span className="font-semibold text-[#d4a853]">
            {mod.isAiProphecy ? 'AI 新聞命運預言階段' : '命運預言階段'}
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span style={{ color: meta.accentHex }}>
            SDG {meta.number} {meta.titleZh}
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-mono-num">已集齊碎片 {shards}/10</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? '開啟預言音樂' : '靜音'}
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#f3eee3]/15 bg-[#10201c]/90 text-[#e9e1d2] hover:border-[#d4a853]/50"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-5 pb-12 pt-2 sm:px-8">
        {/* Source News Attribution Bar for AI RAG Prophecy */}
        {mod.isAiProphecy && mod.sourceNewsUrl && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d4a853]/40 bg-[#152924]/95 px-4 py-3 text-xs text-[#e6dfd1]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-[#d4a853]" />
              <span>
                由 AI 透過 RAG 檢索新聞{' '}
                {typeof mod.retrievedChunksCount === 'number'
                  ? `（精選 ${mod.retrievedChunksCount} 個原文段落）`
                  : ''}
                動態建構：{mod.sourceNewsTitle || mod.articleTitle}
              </span>
            </div>
            <a
              href={mod.sourceNewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 font-semibold text-[#f2d07d] hover:underline whitespace-nowrap shrink-0"
            >
              <span>查看環境資訊中心原新聞</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {/* Article Panel */}
        <article className="rounded-2xl border border-[#d4a853]/35 bg-[#11211d]/95 p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-[#d4a853]">
            <BookOpen className="h-4 w-4" />
            <span>
              {mod.isAiProphecy
                ? '戰前必讀 · AI 新聞神諭典籍（來源：e-info.org.tw）'
                : '戰前必讀 · 主題神諭典籍'}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#f7f2e7] sm:text-4xl">
            {mod.articleTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#cfc7b8]">{mod.articleSubtitle}</p>

          <div className="mt-6 space-y-5 border-t border-[#f3eee3]/10 pt-5">
            {mod.articleSections.map((sec, idx) => (
              <section key={idx} className="rounded-xl bg-[#0b1614]/80 p-4 sm:p-5">
                <h2 className="font-display text-lg font-semibold text-[#f2d07d]">
                  {sec.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#e6dfd1] sm:text-base">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </article>

        {/* Boss Briefing & 3D Rules */}
        <section className="mt-6 grid gap-4 rounded-2xl border border-[#d4a853]/30 bg-[#152521]/95 p-6 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f08080]">
              <ShieldAlert className="h-4 w-4" />
              <span>鎮守魔王：{mod.demonKingName}</span>
            </div>
            <p className="mt-1.5 text-xs text-[#b5ae9f]">{mod.demonKingTitle}</p>
            <p className="mt-2 text-sm italic text-[#f2e8d4]">{mod.demonKingTaunt}</p>
          </div>

          <div className="space-y-1.5 text-xs leading-relaxed text-[#d7cfc0]">
            <div className="flex items-center gap-1.5 font-semibold text-[#d4a853]">
              <Swords className="h-4 w-4" />
              <span>3D 命運戰場規則</span>
            </div>
            <p>• 玩家共有 <strong>100 滴血</strong>，走近五座「命運立碑」按 <strong>W</strong> 開啟（可用 <strong>1~4</strong> 作答、<strong>E</strong> 關閉並前往下一座），答對全部 5 題即擊敗魔王。</p>
            <p>• 按 <strong>Space / 攻擊魔王</strong> 揮出光刃，除了近距離擊中大魔王可獲得<strong>立碑提示</strong>，也能<strong>抵擋並震散大魔王的攻擊</strong>。</p>
            <p>• 答錯立碑題目或被魔王攻擊命中時<strong>扣除 20 滴血</strong>，答錯的題目不會消失可再挑戰。</p>
            <p>• 戰場左右兩側設有<strong>古老書櫃</strong>，戰鬥中靠近隨時可重新翻閱本篇典籍。</p>
          </div>
        </section>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={onEnter3DArena}
            className="flex min-h-[52px] items-center gap-2.5 rounded-xl bg-[#d4a853] px-8 py-3 text-base font-semibold text-[#111a17] shadow-[0_10px_30px_rgba(212,168,83,0.3)] transition-transform hover:scale-[1.02] hover:bg-[#e2b969]"
          >
            我已讀完典籍 · 踏入 3D 命運戰場
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </main>
    </div>
  );
};
