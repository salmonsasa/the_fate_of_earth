import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Award,
  Bell,
  ExternalLink,
  Home,
  Newspaper,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  GUARDIAN_TITLES,
  PROPHECY_MODULES,
  ProphecyModule,
  SDG_METADATA,
  SdgCode,
  TABLE_BACKDROP_IMAGE,
  TarotCard,
} from '../data/tarotData';
import { buildMobileWidgetUrl } from '../hooks/useMobileStorage';
import { BossStickerGallery } from './BossStickerGallery';
import { TarotCardView } from './TarotCardView';

interface EndingStageProps {
  victory: boolean;
  card: TarotCard;
  sdg: SdgCode;
  customProphecyModule?: ProphecyModule | null;
  shards: number;
  remainingHp: number;
  solvedStelesCount: number;
  newlyUnlockedAchievementIds: string[];
  weeklyPushEnabled: boolean;
  onEnableWeeklyPush: (sdgs: SdgCode[]) => void;
  onOpenAchievementsAndNews: (tab?: 'news' | 'achievements' | 'widget') => void;
  onRetryProphecy: () => void;
  onBackToTitle: () => void;
}

export const EndingStage: React.FC<EndingStageProps> = ({
  victory,
  card,
  sdg,
  customProphecyModule,
  shards,
  remainingHp,
  solvedStelesCount,
  newlyUnlockedAchievementIds,
  weeklyPushEnabled,
  onEnableWeeklyPush,
  onOpenAchievementsAndNews,
  onRetryProphecy,
  onBackToTitle,
}) => {
  const [backdropFailed, setBackdropFailed] = React.useState(false);
  const meta = SDG_METADATA[sdg];
  const mod = customProphecyModule ?? PROPHECY_MODULES[sdg];
  const guardianTitle = GUARDIAN_TITLES[sdg];

  const qrUrl = React.useMemo(
    () =>
      buildMobileWidgetUrl({
        sdg,
        victory,
        titleZh: victory ? guardianTitle.titleZh : `${meta.titleZh}試煉紀錄`,
        shards,
        hp: remainingHp,
        achievements: newlyUnlockedAchievementIds,
      }),
    [
      guardianTitle.titleZh,
      meta.titleZh,
      newlyUnlockedAchievementIds,
      remainingHp,
      sdg,
      shards,
      victory,
    ]
  );

  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    newlyUnlockedAchievementIds.includes(a.id)
  );

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-y-auto bg-[#0b1614] text-[#f3eee3]">
      {!backdropFailed && (
        <img
          src={TABLE_BACKDROP_IMAGE}
          alt="地球的命運結局背景"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-20"
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 ${
          victory
            ? 'bg-[radial-gradient(circle_at_50%_28%,rgba(28,58,46,0.72)_0%,rgba(10,19,17,0.95)_75%)]'
            : 'bg-[radial-gradient(circle_at_50%_28%,rgba(58,24,24,0.72)_0%,rgba(12,10,12,0.96)_75%)]'
        }`}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-5 py-10 sm:px-8">
        {/* Outcome Header */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full border ${
              victory
                ? 'border-[#d4a853] bg-[#d4a853]/20 text-[#f2d07d]'
                : 'border-[#d95b5b]/60 bg-[#d95b5b]/15 text-[#f08080]'
            }`}
          >
            {victory ? <Award className="h-8 w-8" /> : <ShieldAlert className="h-8 w-8" />}
          </div>

          <p
            className={`mt-3 text-xs tracking-[0.22em] ${
              victory ? 'text-[#d4a853]' : 'text-[#f08080]'
            }`}
          >
            {victory
              ? `成功擊敗 ${mod.demonKingName} · 好結局達成`
              : `血量耗盡 · 壞結局（${mod.demonKingName} 仍盤踞大地）`}
          </p>

          <h1 className="mt-2 font-display text-4xl font-bold text-[#f7f2e7] sm:text-5xl">
            {victory ? guardianTitle.titleZh : '命運之秤暫時傾頹'}
          </h1>
          <p className="mt-1 text-sm text-[#cbb992]">
            {victory ? guardianTitle.titleEn : `SDG ${meta.number} ${meta.titleZh} · 預言試煉挫敗`}
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#e6dfd1] sm:text-base">
            {victory
              ? guardianTitle.summary
              : `你在 3D 命運戰場共淨化了 ${solvedStelesCount}/5 座立碑，但仍被災厄吞噬了最後的生命值。別氣餒，重溫典籍後隨時可以再度向大魔王發起挑戰！`}
          </p>
          {victory && (
            <p className="mt-2 max-w-xl text-xs italic text-[#cbb992]">
              「{guardianTitle.blessing}」
            </p>
          )}
        </div>

        {/* Summary Metrics & Tarot Card */}
        <section className="mt-7 grid w-full items-center gap-6 rounded-2xl border border-[#d4a853]/30 bg-[#122420]/95 p-6 md:grid-cols-[auto_1fr]">
          <div className="flex justify-center">
            <TarotCardView card={card} isFlipped size="sm" />
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#0b1614] p-3">
                <div className="text-[11px] text-[#b5ae9f]">命運碎片</div>
                <div className="mt-1 font-mono-num text-xl font-bold text-[#d4a853]">
                  {shards} / 10
                </div>
              </div>
              <div className="rounded-xl bg-[#0b1614] p-3">
                <div className="text-[11px] text-[#b5ae9f]">立碑淨化</div>
                <div className="mt-1 font-mono-num text-xl font-bold text-[#f7f2e7]">
                  {solvedStelesCount} / 5
                </div>
              </div>
              <div className="rounded-xl bg-[#0b1614] p-3">
                <div className="text-[11px] text-[#b5ae9f]">剩餘血量</div>
                <div
                  className={`mt-1 font-mono-num text-xl font-bold ${
                    remainingHp > 0 ? 'text-[#6ca664]' : 'text-[#f08080]'
                  }`}
                >
                  {remainingHp} HP
                </div>
              </div>
            </div>

            {/* Unlocked Achievements */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#d4a853]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>本局解鎖成就</span>
              </div>
              {unlockedAchievements.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {unlockedAchievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="rounded-lg border border-[#d4a853]/45 bg-[#1a332d] px-3 py-1.5 text-xs text-[#f7e2a8]"
                    >
                      <span className="font-semibold">{ach.titleZh}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-[#9c988b]">
                  本次未新增魔王撃破成就，再接再厲！
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Victory Exclusive Reward: 20 Downloadable Boss Daily-Use Stickers */}
        {victory && <BossStickerGallery defeatedSdg={sdg} />}

        {/* Mandatory QR Code Section (Shown regardless of Victory or Defeat) */}
        <section className="mt-6 grid w-full items-center gap-6 rounded-2xl border border-[#d4a853]/45 bg-[#152823] p-6 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center justify-center rounded-xl bg-white p-3.5 shadow-lg">
            <QRCodeSVG
              value={qrUrl}
              size={148}
              level="M"
              bgColor="#ffffff"
              fgColor="#0b1614"
            />
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#d4a853]">
              <Smartphone className="h-4 w-4" />
              <span>手機下載成就與桌面小工具</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#f7f2e7]">
              掃描 QR Code 將守護成就與每週永續小工具存入手機
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#d7cfc0] sm:text-sm">
              使用手機相機掃描左側 QR Code，即可直接開啟專屬手機桌面小工具（PWA Widget）、保存本次成就徽章，並每週接收來自環境資訊中心「SDG {meta.number} {meta.titleZh}」的相關新聞推播。
            </p>
            {mod.sourceNewsUrl && (
              <p className="mt-1.5 text-xs text-[#f2d07d]">
                本次新聞預言來源：
                <a
                  href={mod.sourceNewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 inline-flex items-center gap-1 underline hover:text-white"
                >
                  {mod.sourceNewsTitle || '前往環境資訊中心原新聞'}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {!weeklyPushEnabled ? (
                <button
                  type="button"
                  onClick={() => onEnableWeeklyPush([sdg])}
                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#111a17] hover:bg-[#e2b969]"
                >
                  <Bell className="h-3.5 w-3.5" />
                  立即訂閱每週 SDG {meta.number} 新聞推播
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAchievementsAndNews('news')}
                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#6ca664]/60 bg-[#1d3a28] px-4 py-2 text-xs font-semibold text-[#c5ebc0]"
                >
                  <Newspaper className="h-3.5 w-3.5" />
                  查看本週刷新議題新聞
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenAchievementsAndNews('widget')}
                className="min-h-[42px] rounded-xl border border-[#f3eee3]/20 px-4 py-2 text-xs font-medium text-[#e9e1d2] hover:bg-[#1e3731]"
              >
                在目前裝置開啟桌面小工具預覽
              </button>
            </div>
          </div>
        </section>

        {/* Flowchart Ending Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          {!victory && (
            <button
              type="button"
              onClick={onRetryProphecy}
              className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[#d4a853] px-7 py-3 text-sm font-semibold text-[#111a17] hover:bg-[#e2b969]"
            >
              <RotateCcw className="h-4 w-4" />
              重新挑戰命運預言
            </button>
          )}
          <button
            type="button"
            onClick={onBackToTitle}
            className={`flex min-h-[48px] items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold ${
              victory
                ? 'bg-[#d4a853] text-[#111a17] hover:bg-[#e2b969]'
                : 'border border-[#f3eee3]/25 bg-[#152723] text-[#f2e8d4] hover:bg-[#1e3731]'
            }`}
          >
            <Home className="h-4 w-4" />
            回到主畫面
          </button>
          <button
            type="button"
            onClick={() => onOpenAchievementsAndNews('achievements')}
            className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[#d4a853]/35 bg-[#152723] px-5 py-3 text-sm font-medium text-[#f2e8d4] hover:border-[#d4a853]/70"
          >
            <Award className="h-4 w-4 text-[#d4a853]" />
            檢視所有成就與每週新聞
          </button>
        </div>
      </main>
    </div>
  );
};
