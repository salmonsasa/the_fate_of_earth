import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Award,
  Bell,
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Send,
  Smartphone,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  GUARDIAN_TITLES,
  SDG_METADATA,
  SdgCode,
  TAROT_DECK,
  WEEKLY_SDG_NEWS,
  WeeklyNewsItem,
} from '../data/tarotData';
import {
  MobileStorageState,
  buildMobileWidgetUrl,
  getCurrentWeekLabel,
  getWeeklyRecommendedNews,
} from '../hooks/useMobileStorage';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface MobileHubModalProps {
  isOpen: boolean;
  initialTab?: 'news' | 'achievements' | 'widget';
  onClose: () => void;
  storage: MobileStorageState;
  notificationPermission: NotificationPermission | 'unsupported';
  isRefreshingNews: boolean;
  newsError: string | null;
  generatingNewsId: string | null;
  prophecyGenError: string | null;
  cachedProphecyUrls?: string[];
  onClearNewsError: () => void;
  onClearProphecyGenError: () => void;
  onToggleSdgSubscription: (sdg: SdgCode) => void;
  onSetWeeklyPushDay: (day: number) => void;
  onSetWeeklyPushTime: (time: string) => void;
  onEnableWeeklyPush: () => void;
  onDisableWeeklyPush: () => void;
  onDispatchNewsNotification: (item?: WeeklyNewsItem) => void;
  onRefreshWeeklyNews: () => void;
  onPrefetchNews?: (urls: string[]) => void;
  onGenerateProphecyFromNews: (item: WeeklyNewsItem) => void;
  onToggleSavedNews: (newsId: string) => void;
  onMarkNewsRead: (newsId: string) => void;
}

const ALL_SDGS: SdgCode[] = ['SDG7', 'SDG13', 'SDG14', 'SDG15'];

const WEEKDAY_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 1, label: '週一' },
  { value: 2, label: '週二' },
  { value: 3, label: '週三' },
  { value: 4, label: '週四' },
  { value: 5, label: '週五' },
  { value: 6, label: '週六' },
  { value: 0, label: '週日' },
];

export const MobileHubModal: React.FC<MobileHubModalProps> = ({
  isOpen,
  initialTab = 'news',
  onClose,
  storage,
  notificationPermission,
  isRefreshingNews,
  newsError,
  generatingNewsId,
  prophecyGenError,
  cachedProphecyUrls = [],
  onClearNewsError,
  onClearProphecyGenError,
  onToggleSdgSubscription,
  onSetWeeklyPushDay,
  onSetWeeklyPushTime,
  onEnableWeeklyPush,
  onDisableWeeklyPush,
  onDispatchNewsNotification,
  onRefreshWeeklyNews,
  onPrefetchNews,
  onGenerateProphecyFromNews,
  onToggleSavedNews,
  onMarkNewsRead,
}) => {
  const [activeTab, setActiveTab] = useState<'news' | 'achievements' | 'widget'>(initialTab);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  React.useEffect(() => {
    if (isOpen) setActiveTab(initialTab);
  }, [isOpen, initialTab]);

  const recommendedNews = getWeeklyRecommendedNews(
    storage.weeklyNewsItems,
    storage.subscribedSdgs,
    storage.newsSeedOffset
  );
  const displayNews =
    recommendedNews.length > 0 ? recommendedNews : WEEKLY_SDG_NEWS.slice(0, 4);

  const topNewsUrlsKey = displayNews
    .slice(0, 3)
    .map((d) => d.url)
    .join('|');

  React.useEffect(() => {
    if (!isOpen || activeTab !== 'news' || !onPrefetchNews || displayNews.length === 0) return;
    onPrefetchNews(displayNews.slice(0, 3).map((d) => d.url));
  }, [isOpen, activeTab, topNewsUrlsKey, onPrefetchNews]);

  if (!isOpen) return null;

  const weekLabel = storage.weeklyNewsMeta?.weekLabel || getCurrentWeekLabel();

  const widgetShareUrl = buildMobileWidgetUrl({
    shards: storage.bestShards,
    achievements: storage.unlockedAchievementIds,
    titleZh:
      storage.unlockedTitleIds.length > 0
        ? Object.values(GUARDIAN_TITLES).find((t) =>
            storage.unlockedTitleIds.includes(t.id)
          )?.titleZh
        : '地球的命運守護者',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="成就殿堂、每週永續新聞與手機桌面小工具"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#d4a853]/35 bg-[#11221e] text-[#f3eee3] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f3eee3]/10 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f7f2e7]">
              成就與每週永續新聞中心
            </h2>
            <p className="mt-0.5 text-xs text-[#b5ae9f]">
              環境資訊中心（e-info.org.tw）每週新聞 RAG 檢索 · AI 新聞命運預言生成 · 每週推播
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#f3eee3]/15 text-[#d7cfc0] hover:bg-[#1a332d] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-[#f3eee3]/10 bg-[#0e1c19] px-5 py-2.5 sm:px-6">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('news')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'news'
                  ? 'bg-[#d4a853] text-[#111a17]'
                  : 'text-[#cfc7b8] hover:bg-[#19302a] hover:text-white'
              }`}
            >
              每週永續新聞（RAG）
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('achievements')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'achievements'
                  ? 'bg-[#d4a853] text-[#111a17]'
                  : 'text-[#cfc7b8] hover:bg-[#19302a] hover:text-white'
              }`}
            >
              成就殿堂與塔羅圖鑑
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('widget')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'widget'
                  ? 'bg-[#d4a853] text-[#111a17]'
                  : 'text-[#cfc7b8] hover:bg-[#19302a] hover:text-white'
              }`}
            >
              手機小工具、每週推播與 QR Code
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* TAB 1: WEEKLY RAG NEWS FROM E-INFO.ORG.TW + AI PROPHECY GENERATOR */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f3eee3]/10 pb-4">
                <div className="space-y-1 text-xs text-[#cfc7b8]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>週期：{weekLabel}</span>
                    <span aria-hidden="true">·</span>
                    <a
                      href="https://www.e-info.org.tw/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#f2d07d] hover:underline"
                    >
                      <span>新聞來源：環境資訊中心</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    {storage.weeklyNewsMeta?.ragEngine && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#8fc896]">
                          已透過 RAG 檢索 {storage.weeklyNewsMeta.totalScanned ?? displayNews.length} 篇即時報導
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-[11px] text-[#a49c8e]">
                    訂閱主題：{storage.subscribedSdgs.map((s) => `SDG ${SDG_METADATA[s].number}`).join(' / ')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isRefreshingNews}
                    onClick={onRefreshWeeklyNews}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#d4a853]/55 bg-[#162b26] px-3.5 py-1.5 text-xs font-medium text-[#f2e8d4] transition-colors hover:border-[#d4a853] hover:bg-[#1f3b34] disabled:opacity-60"
                  >
                    {isRefreshingNews ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d4a853]" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5 text-[#d4a853]" />
                    )}
                    <span>{isRefreshingNews ? 'RAG 檢索更新中…' : '刷新本週新聞（RAG）'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDispatchNewsNotification(displayNews[0])}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#d4a853]/50 bg-[#1a332d] px-3.5 py-1.5 text-xs font-medium text-[#f2d07d] hover:bg-[#23433b]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    推播本週頭條
                  </button>
                </div>
              </div>

              {(newsError || prophecyGenError) && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-[#e54848]/60 bg-[#361818] p-3.5 text-xs text-[#fddbdb]">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f08080]" />
                    <span>{prophecyGenError || newsError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClearNewsError();
                      onClearProphecyGenError();
                    }}
                    aria-label="關閉錯誤提示"
                    className="rounded p-0.5 text-[#f08080] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {!storage.weeklyNewsMeta && !isRefreshingNews && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d4a853]/30 bg-[#152823] px-4 py-3 text-xs text-[#e6dac3]">
                  <span>
                    點擊右上方「刷新本週新聞（RAG）」，即可從環境資訊中心抓取本週最新新聞並使用 RAG 生成專屬命運預言關卡。
                  </span>
                </div>
              )}

              {displayNews.map((item) => {
                const meta = SDG_METADATA[item.sdg];
                const isSaved = storage.savedNewsIds.includes(item.id);
                const isRead = storage.readNewsIds.includes(item.id);
                const isCachedProphecy = cachedProphecyUrls.includes(item.url);
                const isGeneratingThis = generatingNewsId === item.id;
                const isAnyGenerating = generatingNewsId !== null;

                return (
                  <article
                    key={item.id}
                    onClick={() => onMarkNewsRead(item.id)}
                    className="rounded-xl border border-[#f3eee3]/12 bg-[#162b26] p-4 transition-colors hover:border-[#d4a853]/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#b5ae9f]">
                        <span style={{ color: meta.accentHex }} className="font-semibold">
                          SDG {meta.number} {meta.titleZh}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{isRead ? '已閱讀' : item.dateLabel}</span>
                        {typeof item.ragScore === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num text-[#8fc896]">
                              RAG 相關度 {item.ragScore}%
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSavedNews(item.id);
                        }}
                        className="flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[#d4a853] hover:bg-[#203c35] whitespace-nowrap shrink-0"
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="h-4 w-4" />
                            已收藏
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" />
                            收藏
                          </>
                        )}
                      </button>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#f7f2e7]">
                      {item.headline}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#d7cfc0]">
                      {item.summary}
                    </p>

                    <div className="mt-3 rounded-lg bg-[#0e1c19]/85 px-3.5 py-2.5 text-xs text-[#e6dac3]">
                      <span className="font-semibold text-[#d4a853]">本週永續行動：</span>
                      {item.weeklyAction}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2.5">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMarkNewsRead(item.id);
                        }}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#f3eee3]/20 bg-[#10201c] px-3.5 py-1.5 text-xs font-medium text-[#f2e8d4] transition-colors hover:border-[#d4a853]/60 hover:text-[#f2d07d] whitespace-nowrap shrink-0"
                      >
                        <span>查看原新聞</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        disabled={isAnyGenerating}
                        onClick={(e) => {
                          e.stopPropagation();
                          onGenerateProphecyFromNews(item);
                        }}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#d4a853] px-4 py-1.5 text-xs font-semibold text-[#111a17] transition-colors hover:bg-[#e2b969] disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {isGeneratingThis ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>AI 讀取新聞並建構預言中…</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            <Swords className="h-3.5 w-3.5" />
                            <span>
                              {isCachedProphecy
                                ? '立即進入 AI 命運預言（已快取）'
                                : 'AI 生成命運預言遊戲'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* TAB 2: ACHIEVEMENTS & TITLES & CODEX */}
          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#f3eee3]/12 bg-[#162b26] p-4">
                  <div className="text-xs text-[#b5ae9f]">通關魔王數</div>
                  <div className="mt-1 font-mono-num text-2xl font-semibold text-[#6ca664]">
                    {storage.completedSdgs.length} / 4
                  </div>
                </div>
                <div className="rounded-xl border border-[#f3eee3]/12 bg-[#162b26] p-4">
                  <div className="text-xs text-[#b5ae9f]">已解鎖成就</div>
                  <div className="mt-1 font-mono-num text-2xl font-semibold text-[#d4a853]">
                    {storage.unlockedAchievementIds.length} / {ACHIEVEMENTS.length}
                  </div>
                </div>
                <div className="rounded-xl border border-[#f3eee3]/12 bg-[#162b26] p-4">
                  <div className="text-xs text-[#b5ae9f]">最高命運碎片</div>
                  <div className="mt-1 font-mono-num text-2xl font-semibold text-[#f7f2e7]">
                    {storage.bestShards} / 10
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-[#f7f2e7]">
                  <Award className="h-4 w-4 text-[#d4a853]" />
                  永續成就徽章
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ACHIEVEMENTS.map((ach) => {
                    const unlocked = storage.unlockedAchievementIds.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`rounded-xl border p-3.5 ${
                          unlocked
                            ? 'border-[#d4a853]/55 bg-[#19302a]'
                            : 'border-[#f3eee3]/10 bg-[#0e1c19]/75 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#f7f2e7]">{ach.titleZh}</span>
                          <span className="font-mono-num text-[#d4a853]">
                            {unlocked ? '已解鎖' : ach.badgeCode}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#cfc7b8]">
                          {ach.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-lg font-semibold text-[#f7f2e7]">
                  四大守護者稱號與塔羅牌圖鑑
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TAROT_DECK.map((card) => {
                    const meta = SDG_METADATA[card.sdg];
                    const titleObj = GUARDIAN_TITLES[card.sdg];
                    const hasTitle = storage.unlockedTitleIds.includes(titleObj.id);
                    const hasCard = storage.unlockedCardIds.includes(card.id);
                    return (
                      <div
                        key={card.id}
                        className={`rounded-xl border p-4 ${
                          hasTitle
                            ? 'border-[#d4a853]/50 bg-[#172e28]'
                            : 'border-[#f3eee3]/12 bg-[#0e1c19]/80'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#f2e8d4]">
                            {card.arcanaNumber} · {card.nameZh}
                          </span>
                          <span style={{ color: meta.accentHex }}>SDG {meta.number}</span>
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[#d4a853]">
                          {hasTitle ? `稱號：${titleObj.titleZh}` : '稱號尚未解鎖（須擊敗該主題魔王）'}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#b5ae9f]">
                          {hasCard ? card.uprightMeaning : '尚未於抽牌環節抽到此塔羅牌。'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WIDGET + QR CODE + WEEKLY PUSH */}
          {activeTab === 'widget' && (
            <div className="space-y-6">
              {/* Mobile Widget Live Card Preview + QR Code */}
              <section className="grid items-center gap-6 rounded-xl border border-[#d4a853]/35 bg-[#162b26] p-5 sm:grid-cols-[auto_1fr]">
                <div className="flex flex-col items-center rounded-xl bg-white p-3">
                  <QRCodeSVG value={widgetShareUrl} size={132} level="M" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#d4a853]">
                    <Smartphone className="h-4 w-4" />
                    <span>掃描 QR Code 下載成就與手機桌面小工具</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#f7f2e7]">
                    隨身攜帶你的永續小工具（PWA）
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#d7cfc0]">
                    安裝後可直接在手機桌面查看已解鎖成就、每週刷新的環境資訊中心 SDG 新聞頭條與 AI 生成預言戰場。
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2.5">
                    {isInstalled ? (
                      <span className="text-xs font-medium text-[#6ca664]">
                        ✓ 已安裝為手機獨立應用程式
                      </span>
                    ) : isInstallable ? (
                      <button
                        type="button"
                        onClick={() => install()}
                        className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#111a17] hover:bg-[#e2b969]"
                      >
                        <Download className="h-4 w-4" />
                        安裝到手機桌面
                      </button>
                    ) : isIOS ? (
                      <p className="text-xs text-[#f2d07d]">
                        iPhone 請用 Safari 點擊「分享 → 加入主畫面」即可安裝小工具。
                      </p>
                    ) : (
                      <p className="text-xs text-[#b5ae9f]">
                        可使用瀏覽器選單「加到主畫面 / 安裝應用程式」或手機掃描左側 QR Code。
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Weekly Push Notification Settings */}
              <section className="rounded-xl border border-[#f3eee3]/12 bg-[#162b26] p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Bell className="mt-0.5 h-5 w-5 shrink-0 text-[#d4a853]" />
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#f7f2e7]">
                        每週永續議題新聞推播排程
                      </h3>
                      <p className="mt-0.5 text-xs text-[#b5ae9f]">
                        權限：
                        {notificationPermission === 'granted'
                          ? '已授權系統通知（點擊推播可直接開啟環境資訊中心原新聞）'
                          : notificationPermission === 'denied'
                          ? '已封鎖系統通知（將以站內週報橫幅提示）'
                          : '點擊右側按鈕即可請求通知授權並啟用每週推播'}
                      </p>
                    </div>
                  </div>

                  {storage.weeklyPushEnabled ? (
                    <button
                      type="button"
                      onClick={onDisableWeeklyPush}
                      className="min-h-[40px] rounded-lg border border-[#f3eee3]/20 px-4 py-2 text-xs text-[#e9e1d2] hover:bg-[#1f3a33]"
                    >
                      暫停每週推播
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onEnableWeeklyPush}
                      className="min-h-[42px] rounded-xl bg-[#d4a853] px-5 py-2 text-xs font-semibold text-[#111a17] hover:bg-[#e2b969]"
                    >
                      開啟每週推播
                    </button>
                  )}
                </div>

                <div className="mt-4 border-t border-[#f3eee3]/10 pt-4">
                  <label className="block text-xs text-[#cfc7b8]">每週推播日與時段</label>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {WEEKDAY_OPTIONS.map((wd) => (
                      <button
                        key={wd.value}
                        type="button"
                        onClick={() => onSetWeeklyPushDay(wd.value)}
                        className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs ${
                          storage.weeklyPushDay === wd.value
                            ? 'bg-[#d4a853] font-semibold text-[#111a17]'
                            : 'border border-[#f3eee3]/15 bg-[#0e1c19] text-[#d7cfc0]'
                        }`}
                      >
                        {wd.label}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {['08:30', '12:30', '20:00'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onSetWeeklyPushTime(preset)}
                        className={`min-h-[36px] rounded-lg px-3 py-1 font-mono-num text-xs ${
                          storage.weeklyPushTime === preset
                            ? 'bg-[#d4a853] text-[#111a17]'
                            : 'border border-[#f3eee3]/15 bg-[#0e1c19] text-[#d7cfc0]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                    <input
                      type="time"
                      value={storage.weeklyPushTime}
                      onChange={(e) => onSetWeeklyPushTime(e.target.value)}
                      aria-label="自訂每週推播時間"
                      className="min-h-[36px] rounded-lg border border-[#f3eee3]/15 bg-[#0e1c19] px-3 py-1 font-mono-num text-xs text-[#f3eee3]"
                    />
                  </div>
                </div>

                <div className="mt-4 border-t border-[#f3eee3]/10 pt-4">
                  <p className="text-xs text-[#cfc7b8]">推播關注主題（可複選）</p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ALL_SDGS.map((code) => {
                      const meta = SDG_METADATA[code];
                      const active = storage.subscribedSdgs.includes(code);
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onToggleSdgSubscription(code)}
                          className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs ${
                            active
                              ? 'border-[#d4a853]/65 bg-[#1c362f] text-[#f7f2e7]'
                              : 'border-[#f3eee3]/12 bg-[#0e1c19] text-[#9b9589]'
                          }`}
                        >
                          <span>
                            SDG {meta.number} · {meta.titleZh}
                          </span>
                          {active && <Check className="h-4 w-4 text-[#d4a853]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
