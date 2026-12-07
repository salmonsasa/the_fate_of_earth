import { useCallback, useEffect, useState } from 'react';
import { Award, Bell, ExternalLink, Sparkles, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  GUARDIAN_TITLES,
  ProphecyModule,
  SDG_METADATA,
  SdgCode,
  TAROT_DECK,
  TarotCard,
  WeeklyNewsItem,
} from './data/tarotData';
import { BossStickerGallery } from './components/BossStickerGallery';
import { DrawChallengeStage } from './components/DrawChallengeStage';
import { EndingStage } from './components/EndingStage';
import { MobileHubModal } from './components/MobileHubModal';
import { ProphecyArena3D } from './components/ProphecyArena3D';
import { ProphecyReadingStage } from './components/ProphecyReadingStage';
import { TitleScreen } from './components/TitleScreen';
import { getWeeklyRecommendedNews, useMobileStorage } from './hooks/useMobileStorage';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { BgmTrack, soundEngine } from './utils/sound';

type GameFlowState =
  | 'TITLE_MENU'
  | 'DRAW_CHALLENGE'
  | 'PROPHECY_READING'
  | 'PROPHECY_3D'
  | 'ENDING_VICTORY'
  | 'ENDING_DEFEAT';

export default function App() {
  const [flowState, setFlowState] = useState<GameFlowState>('TITLE_MENU');
  const [activeCard, setActiveCard] = useState<TarotCard>(TAROT_DECK[0]);
  const [customProphecyModule, setCustomProphecyModule] = useState<ProphecyModule | null>(null);
  const [earnedShards, setEarnedShards] = useState(0);
  const [finalHp, setFinalHp] = useState(100);
  const [solvedStelesCount, setSolvedStelesCount] = useState(0);
  const [sessionAchievements, setSessionAchievements] = useState<string[]>([]);
  const [isMuted, setIsMuted] = useState(false);

  const [hubOpen, setHubOpen] = useState(false);
  const [hubTab, setHubTab] = useState<'news' | 'achievements' | 'widget'>('news');
  const [widgetBannerDismissed, setWidgetBannerDismissed] = useState(false);

  // Detect if launched via QR Code Sticker Download URL (?stickers=1)
  const stickerQuery = (() => {
    if (typeof window === 'undefined') return null;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('stickers') !== '1') return null;
    const sdgParam = sp.get('sdg') as SdgCode | null;
    const validSdg: SdgCode =
      sdgParam && ['SDG7', 'SDG13', 'SDG14', 'SDG15'].includes(sdgParam) ? sdgParam : 'SDG7';
    return {
      sdg: validSdg,
      hasSpecificSdg: Boolean(sdgParam && ['SDG7', 'SDG13', 'SDG14', 'SDG15'].includes(sdgParam)),
    };
  })();
  const [showStickerMobilePage, setShowStickerMobilePage] = useState(Boolean(stickerQuery));

  // Detect if launched via QR Code Mobile Widget URL (?widget=1)
  const widgetQuery = (() => {
    if (typeof window === 'undefined') return null;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('widget') !== '1') return null;
    return {
      title: sp.get('title') || '地球的命運守護者',
      sdg: (sp.get('sdg') as SdgCode) || 'SDG7',
      result: sp.get('result') || 'victory',
      shards: sp.get('shards') || '5',
      hp: sp.get('hp') || '100',
      achCount: sp.get('ach') ? sp.get('ach')!.split(',').filter(Boolean).length : 0,
    };
  })();

  const isOnline = useOnlineStatus();
  const {
    state: storage,
    notificationPermission,
    inAppPushToast,
    isRefreshingNews,
    newsError,
    generatingNewsId,
    prophecyGenError,
    cachedProphecyUrls,
    clearNewsError,
    clearProphecyGenError,
    dismissPushToast,
    unlockAchievements,
    unlockCard,
    recordJourneyResult,
    toggleSdgSubscription,
    setWeeklyPushTime,
    setWeeklyPushDay,
    toggleSavedNews,
    markNewsRead,
    refreshWeeklyNewsFromRag,
    prefetchWeeklyArticles,
    generateProphecyFromNews,
    enableWeeklyPush,
    disableWeeklyPush,
    dispatchNewsNotification,
  } = useMobileStorage();

  // Sync the 4 distinct BGM tracks automatically with game flow
  useEffect(() => {
    let targetTrack: BgmTrack = 'main';
    if (flowState === 'TITLE_MENU' || flowState === 'DRAW_CHALLENGE') {
      targetTrack = 'main';
    } else if (flowState === 'PROPHECY_READING' || flowState === 'PROPHECY_3D') {
      targetTrack = 'prophecy';
    } else if (flowState === 'ENDING_VICTORY') {
      targetTrack = 'victory';
    } else if (flowState === 'ENDING_DEFEAT') {
      targetTrack = 'defeat';
    }
    soundEngine.playBgm(targetTrack);
  }, [flowState]);

  // Browser autoplay policy unlock on first pointer/keyboard interaction
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const openHub = useCallback((tab: 'news' | 'achievements' | 'widget' = 'news') => {
    setHubTab(tab);
    setHubOpen(true);
  }, []);

  // Global shortcuts on Title Screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape' && hubOpen) {
        setHubOpen(false);
        return;
      }
      if ((e.key === 'm' || e.key === 'M') && !hubOpen) {
        toggleMute();
        return;
      }
      if (flowState === 'TITLE_MENU' && !hubOpen && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        soundEngine.unlockAudio();
        setCustomProphecyModule(null);
        setFlowState('DRAW_CHALLENGE');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flowState, hubOpen, toggleMute]);

  const handleUnlockProphecy = (payload: {
    card: TarotCard;
    shards: number;
    unlockedAchievementIds: string[];
  }) => {
    setCustomProphecyModule(null);
    setActiveCard(payload.card);
    setEarnedShards(payload.shards);
    setSessionAchievements(payload.unlockedAchievementIds);
    unlockAchievements(payload.unlockedAchievementIds);
    setFlowState('PROPHECY_READING');
  };

  const handleLaunchAiNewsProphecy = async (item: WeeklyNewsItem) => {
    const generated = await generateProphecyFromNews(item);
    if (!generated) return;

    const matchingCard =
      TAROT_DECK.find((c) => c.sdg === generated.sdg) ?? TAROT_DECK[0];
    soundEngine.unlockAudio();
    soundEngine.playCardDraw();
    unlockCard(matchingCard.id);
    setActiveCard(matchingCard);
    setCustomProphecyModule(generated);
    setEarnedShards(5);
    setSessionAchievements([]);
    setHubOpen(false);
    setFlowState('PROPHECY_READING');
  };

  const handleBattleVictory = (remainingHp: number) => {
    const guardian = GUARDIAN_TITLES[activeCard.sdg];
    const bossAch = `boss-slayer-${activeCard.sdg}`;
    const newAchs = [...sessionAchievements, bossAch];
    if (remainingHp === 100) {
      newAchs.push('no-damage-hero');
    }
    const uniqueAchs = Array.from(new Set(newAchs));
    setFinalHp(remainingHp);
    setSolvedStelesCount(5);
    setSessionAchievements(uniqueAchs);

    recordJourneyResult({
      sdg: activeCard.sdg,
      cardId: activeCard.id,
      shards: earnedShards,
      victory: true,
      remainingHp,
      titleId: guardian.id,
      titleZh: guardian.titleZh,
      newlyUnlockedAchievements: uniqueAchs,
    });
    soundEngine.playAchievementUnlock();
    setFlowState('ENDING_VICTORY');
  };

  const handleBattleDefeat = (solvedCount: number) => {
    setFinalHp(0);
    setSolvedStelesCount(solvedCount);
    recordJourneyResult({
      sdg: activeCard.sdg,
      cardId: activeCard.id,
      shards: earnedShards,
      victory: false,
      remainingHp: 0,
      titleZh: '命運挑戰未竟',
      newlyUnlockedAchievements: sessionAchievements,
    });
    setFlowState('ENDING_DEFEAT');
  };

  const weeklyHeadlines = getWeeklyRecommendedNews(
    storage.weeklyNewsItems,
    storage.subscribedSdgs,
    storage.newsSeedOffset
  );

  if (showStickerMobilePage) {
    return (
      <main className="min-h-screen bg-[#0b1512] px-4 py-6 text-[#f3eee3]">
        <div className="mx-auto max-w-5xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4a853]/35 bg-[#122420] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-[#d4a853]" />
              <div>
                <h1 className="font-display text-lg font-bold text-[#f7f2e7]">
                  地球的命運 · 手機貼圖下載專區
                </h1>
                <p className="text-xs text-[#cfc7b8]">
                  已套用完全透明去背處理，歡迎保存至手機用於日常對話！
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  const url = new URL(window.location.href);
                  url.searchParams.delete('stickers');
                  url.searchParams.delete('sdg');
                  window.history.replaceState({}, '', url.toString());
                }
                setShowStickerMobilePage(false);
              }}
              className="rounded-xl border border-[#d4a853]/50 bg-[#1a342e] px-4 py-2 text-xs font-semibold text-[#f7e2a8] hover:bg-[#23453d]"
            >
              前往「地球的命運」遊戲首頁
            </button>
          </div>

          <BossStickerGallery
            defeatedSdg={stickerQuery?.sdg ?? 'SDG7'}
            initialFilter={stickerQuery?.hasSpecificSdg ? stickerQuery.sdg : 'ALL'}
            isStandaloneMobileView
          />
        </div>
      </main>
    );
  }

  return (
    <>
      {/* QR Code Mobile Desktop Widget Banner when opened via ?widget=1 */}
      {widgetQuery && !widgetBannerDismissed && (
        <div className="border-b border-[#d4a853]/40 bg-[#142a24] px-4 py-3 text-xs text-[#f3eee3]">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[#d4a853]" />
              <div>
                <span className="font-semibold text-[#f2d07d]">
                  手機桌面小工具已載入：{widgetQuery.title}
                </span>
                <span className="ml-2 text-[#cfc7b8]">
                  碎片 {widgetQuery.shards} · 剩餘血量 {widgetQuery.hp} HP · 本局成就 {widgetQuery.achCount} 項
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {weeklyHeadlines[0] && (
                <a
                  href={weeklyHeadlines[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-lg bg-[#d4a853] px-3 py-1.5 font-semibold text-[#111a17]"
                >
                  本週頭條新聞
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                onClick={() => openHub('widget')}
                className="rounded-lg border border-[#d4a853]/40 px-3 py-1.5 text-[#f2e8d4]"
              >
                開啟小工具中心
              </button>
              <button
                type="button"
                onClick={() => setWidgetBannerDismissed(true)}
                aria-label="關閉小工具橫幅"
                className="p-1 text-[#b5ae9f] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {flowState === 'TITLE_MENU' && (
        <TitleScreen
          onStartChallenge={() => {
            soundEngine.unlockAudio();
            soundEngine.playCardDraw();
            setCustomProphecyModule(null);
            setFlowState('DRAW_CHALLENGE');
          }}
          onOpenAchievementsAndNews={openHub}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          unlockedAchievementsCount={storage.unlockedAchievementIds.length}
          totalAchievementsCount={ACHIEVEMENTS.length}
          completedSdgsCount={storage.completedSdgs.length}
        />
      )}

      {flowState === 'DRAW_CHALLENGE' && (
        <DrawChallengeStage
          isMuted={isMuted}
          onToggleMute={toggleMute}
          onBackToTitle={() => setFlowState('TITLE_MENU')}
          onCardDrawn={(card) => unlockCard(card.id)}
          onUnlockProphecy={handleUnlockProphecy}
        />
      )}

      {flowState === 'PROPHECY_READING' && (
        <ProphecyReadingStage
          sdg={activeCard.sdg}
          shards={earnedShards}
          customProphecyModule={customProphecyModule}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          onEnter3DArena={() => setFlowState('PROPHECY_3D')}
        />
      )}

      {flowState === 'PROPHECY_3D' && (
        <ProphecyArena3D
          sdg={activeCard.sdg}
          customProphecyModule={customProphecyModule}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          onBattleVictory={handleBattleVictory}
          onBattleDefeat={handleBattleDefeat}
        />
      )}

      {(flowState === 'ENDING_VICTORY' || flowState === 'ENDING_DEFEAT') && (
        <EndingStage
          victory={flowState === 'ENDING_VICTORY'}
          card={activeCard}
          sdg={activeCard.sdg}
          customProphecyModule={customProphecyModule}
          shards={earnedShards}
          remainingHp={finalHp}
          solvedStelesCount={solvedStelesCount}
          newlyUnlockedAchievementIds={sessionAchievements}
          weeklyPushEnabled={storage.weeklyPushEnabled}
          onEnableWeeklyPush={enableWeeklyPush}
          onOpenAchievementsAndNews={openHub}
          onRetryProphecy={() => setFlowState('PROPHECY_READING')}
          onBackToTitle={() => {
            setCustomProphecyModule(null);
            setFlowState('TITLE_MENU');
          }}
        />
      )}

      {/* Achievements, Weekly News (RAG) & Mobile Widget Hub */}
      <MobileHubModal
        isOpen={hubOpen}
        initialTab={hubTab}
        onClose={() => setHubOpen(false)}
        storage={storage}
        notificationPermission={notificationPermission}
        isRefreshingNews={isRefreshingNews}
        newsError={newsError}
        generatingNewsId={generatingNewsId}
        prophecyGenError={prophecyGenError}
        cachedProphecyUrls={cachedProphecyUrls}
        onClearNewsError={clearNewsError}
        onClearProphecyGenError={clearProphecyGenError}
        onToggleSdgSubscription={toggleSdgSubscription}
        onSetWeeklyPushDay={setWeeklyPushDay}
        onSetWeeklyPushTime={setWeeklyPushTime}
        onEnableWeeklyPush={() => enableWeeklyPush()}
        onDisableWeeklyPush={disableWeeklyPush}
        onDispatchNewsNotification={dispatchNewsNotification}
        onRefreshWeeklyNews={refreshWeeklyNewsFromRag}
        onPrefetchNews={prefetchWeeklyArticles}
        onGenerateProphecyFromNews={handleLaunchAiNewsProphecy}
        onToggleSavedNews={toggleSavedNews}
        onMarkNewsRead={markNewsRead}
      />

      {/* In-App Weekly News Push Toast with Direct Clickable Link */}
      {inAppPushToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#d4a853]/55 bg-[#122621] p-4 text-[#f3eee3] shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#d4a853]">
              <Bell className="h-3.5 w-3.5" />
              <span>
                每週推播 · SDG {SDG_METADATA[inAppPushToast.sdg].number}{' '}
                {SDG_METADATA[inAppPushToast.sdg].titleZh}
              </span>
            </div>
            <button
              type="button"
              onClick={dismissPushToast}
              aria-label="關閉推播通知"
              className="rounded p-1 text-[#b5ae9f] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-sm font-semibold leading-snug text-[#f7f2e7]">
            {inAppPushToast.headline}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#cfc7b8]">
            {inAppPushToast.pushBody}
          </p>
          <div className="mt-3 flex items-center justify-end gap-3">
            <a
              href={inAppPushToast.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markNewsRead(inAppPushToast.id)}
              className="flex items-center gap-1 text-xs font-semibold text-[#f2d07d] hover:underline"
            >
              開啟新聞連結
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => {
                markNewsRead(inAppPushToast.id);
                dismissPushToast();
                openHub('news');
              }}
              className="flex items-center gap-1 text-xs font-medium text-[#cfc7b8] hover:text-white"
            >
              <Award className="h-3 w-3" />
              週報中心
            </button>
          </div>
        </div>
      )}

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg border border-[#d4a853]/40 bg-[#152723] px-3 py-1.5 text-xs text-[#e9d8af] shadow-lg">
          離線模式 · 已使用手機快取資料運行
        </div>
      )}
    </>
  );
}
