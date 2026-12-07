import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ProphecyModule,
  SDG_METADATA,
  SdgCode,
  WEEKLY_SDG_NEWS,
  WeeklyNewsItem,
} from '../data/tarotData';

export interface JourneyRecord {
  id: string;
  playedAt: string;
  sdg: SdgCode;
  shards: number;
  victory: boolean;
  remainingHp: number;
  titleZh: string;
  achievementIds: string[];
}

export interface WeeklyNewsMeta {
  weekLabel: string;
  fetchedAt: string;
  totalScanned?: number;
  ragEngine?: string;
}

export interface MobileStorageState {
  bestShards: number;
  totalSessions: number;
  victoryCount: number;
  unlockedCardIds: string[];
  unlockedTitleIds: string[];
  unlockedAchievementIds: string[];
  completedSdgs: SdgCode[];
  history: JourneyRecord[];
  subscribedSdgs: SdgCode[];
  weeklyPushEnabled: boolean;
  weeklyPushDay: number; // 0 (Sunday) - 6 (Saturday), default 1 (Monday)
  weeklyPushTime: string;
  lastPushedWeek: string;
  lastNewsRefreshWeek: string;
  newsSeedOffset: number;
  savedNewsIds: string[];
  readNewsIds: string[];
  weeklyNewsItems: WeeklyNewsItem[];
  weeklyNewsMeta: WeeklyNewsMeta | null;
}

const STORAGE_KEY = 'earth_fate_sdg_tarot_v2';
const PROPHECY_CACHE_STORAGE_KEY = 'earth_fate_prophecy_cache_v1';
const MAX_CACHED_PROPHECIES = 10;

interface CachedProphecyEntry {
  url: string;
  cachedAt: number;
  module: ProphecyModule;
}

function loadProphecyCache(): Record<string, CachedProphecyEntry> {
  try {
    const raw = localStorage.getItem(PROPHECY_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CachedProphecyEntry>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProphecyCache(cache: Record<string, CachedProphecyEntry>) {
  try {
    const entries = Object.entries(cache)
      .sort((a, b) => b[1].cachedAt - a[1].cachedAt)
      .slice(0, MAX_CACHED_PROPHECIES);
    localStorage.setItem(PROPHECY_CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCurrentWeekKey(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getCurrentWeekLabel(date = new Date()): string {
  const key = getCurrentWeekKey(date);
  const [y, w] = key.split('-W');
  return `${y} 年第 ${Number(w)} 週`;
}

const DEFAULT_STATE: MobileStorageState = {
  bestShards: 0,
  totalSessions: 0,
  victoryCount: 0,
  unlockedCardIds: [],
  unlockedTitleIds: [],
  unlockedAchievementIds: [],
  completedSdgs: [],
  history: [],
  subscribedSdgs: ['SDG7', 'SDG13', 'SDG14', 'SDG15'],
  weeklyPushEnabled: false,
  weeklyPushDay: 1,
  weeklyPushTime: '09:00',
  lastPushedWeek: '',
  lastNewsRefreshWeek: getCurrentWeekKey(),
  newsSeedOffset: 0,
  savedNewsIds: [],
  readNewsIds: [],
  weeklyNewsItems: WEEKLY_SDG_NEWS,
  weeklyNewsMeta: null,
};

export function getWeeklyRecommendedNews(
  items: WeeklyNewsItem[],
  subscribedSdgs: SdgCode[],
  seedOffset = 0
): WeeklyNewsItem[] {
  const sourcePool = items.length > 0 ? items : WEEKLY_SDG_NEWS;
  const activeSdgs: SdgCode[] =
    subscribedSdgs.length > 0 ? subscribedSdgs : ['SDG7', 'SDG13', 'SDG14', 'SDG15'];
  const filtered = sourcePool.filter((item) => activeSdgs.includes(item.sdg));
  const pool = filtered.length > 0 ? filtered : sourcePool;
  if (pool.length <= 1) return pool;
  const weekNum = Number(getCurrentWeekKey().split('-W')[1] || 1) + seedOffset;
  const offset = ((weekNum % pool.length) + pool.length) % pool.length;
  return [...pool.slice(offset), ...pool.slice(0, offset)];
}

export function buildMobileWidgetUrl(params: {
  sdg?: SdgCode;
  victory?: boolean;
  titleZh?: string;
  shards?: number;
  hp?: number;
  achievements?: string[];
}): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('widget', '1');
  if (params.sdg) url.searchParams.set('sdg', params.sdg);
  if (typeof params.victory === 'boolean') url.searchParams.set('result', params.victory ? 'victory' : 'defeat');
  if (params.titleZh) url.searchParams.set('title', params.titleZh);
  if (typeof params.shards === 'number') url.searchParams.set('shards', String(params.shards));
  if (typeof params.hp === 'number') url.searchParams.set('hp', String(params.hp));
  if (params.achievements && params.achievements.length > 0) {
    url.searchParams.set('ach', params.achievements.join(','));
  }
  return url.toString();
}

export function buildStickerPackUrl(sdg?: SdgCode): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('stickers', '1');
  if (sdg) url.searchParams.set('sdg', sdg);
  return url.toString();
}

export function useMobileStorage() {
  const [state, setState] = useState<MobileStorageState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw) as Partial<MobileStorageState> & {
        dailyPushEnabled?: boolean;
        dailyPushTime?: string;
        lastPushedDate?: string;
        lastNewsRefreshDate?: string;
      };

      const currentWeek = getCurrentWeekKey();
      const loaded: MobileStorageState = {
        ...DEFAULT_STATE,
        ...parsed,
        weeklyPushEnabled:
          typeof parsed.weeklyPushEnabled === 'boolean'
            ? parsed.weeklyPushEnabled
            : Boolean(parsed.dailyPushEnabled),
        weeklyPushTime: parsed.weeklyPushTime || parsed.dailyPushTime || '09:00',
        weeklyPushDay: typeof parsed.weeklyPushDay === 'number' ? parsed.weeklyPushDay : 1,
        lastPushedWeek: parsed.lastPushedWeek || '',
        lastNewsRefreshWeek: parsed.lastNewsRefreshWeek || currentWeek,
        weeklyNewsItems:
          Array.isArray(parsed.weeklyNewsItems) && parsed.weeklyNewsItems.length > 0
            ? parsed.weeklyNewsItems.map((item) => ({
                ...item,
                weeklyAction:
                  item.weeklyAction ||
                  (item as unknown as { dailyAction?: string }).dailyAction ||
                  '閱讀環境資訊中心本週專題，實踐綠色生活行動。',
              }))
            : WEEKLY_SDG_NEWS,
        weeklyNewsMeta: parsed.weeklyNewsMeta ?? null,
      };
      return loaded;
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const [inAppPushToast, setInAppPushToast] = useState<WeeklyNewsItem | null>(null);
  const [isRefreshingNews, setIsRefreshingNews] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [generatingNewsId, setGeneratingNewsId] = useState<string | null>(null);
  const [prophecyGenError, setProphecyGenError] = useState<string | null>(null);
  const [cachedProphecies, setCachedProphecies] = useState<Record<string, CachedProphecyEntry>>(
    () => loadProphecyCache()
  );
  const prefetchedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const unlockAchievements = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setState((prev) => {
      const merged = Array.from(new Set([...prev.unlockedAchievementIds, ...ids]));
      return { ...prev, unlockedAchievementIds: merged };
    });
  }, []);

  const unlockCard = useCallback((cardId: string) => {
    setState((prev) => {
      if (prev.unlockedCardIds.includes(cardId)) return prev;
      return { ...prev, unlockedCardIds: [...prev.unlockedCardIds, cardId] };
    });
  }, []);

  const recordJourneyResult = useCallback(
    (payload: {
      sdg: SdgCode;
      cardId: string;
      shards: number;
      victory: boolean;
      remainingHp: number;
      titleId?: string;
      titleZh: string;
      newlyUnlockedAchievements: string[];
    }) => {
      setState((prev) => {
        const completedSdgs = payload.victory
          ? Array.from(new Set([...prev.completedSdgs, payload.sdg]))
          : prev.completedSdgs;

        const extraAllComplete =
          completedSdgs.length === 4 ? ['all-themes-guardian'] : [];

        const unlockedAchievementIds = Array.from(
          new Set([
            ...prev.unlockedAchievementIds,
            ...payload.newlyUnlockedAchievements,
            ...extraAllComplete,
          ])
        );

        const unlockedTitleIds = payload.titleId
          ? Array.from(new Set([...prev.unlockedTitleIds, payload.titleId]))
          : prev.unlockedTitleIds;

        const unlockedCardIds = Array.from(new Set([...prev.unlockedCardIds, payload.cardId]));

        const record: JourneyRecord = {
          id: `${Date.now()}`,
          playedAt: new Date().toISOString(),
          sdg: payload.sdg,
          shards: payload.shards,
          victory: payload.victory,
          remainingHp: payload.remainingHp,
          titleZh: payload.titleZh,
          achievementIds: unlockedAchievementIds,
        };

        return {
          ...prev,
          bestShards: Math.max(prev.bestShards, payload.shards),
          totalSessions: prev.totalSessions + 1,
          victoryCount: prev.victoryCount + (payload.victory ? 1 : 0),
          unlockedCardIds,
          unlockedTitleIds,
          unlockedAchievementIds,
          completedSdgs,
          history: [record, ...prev.history].slice(0, 15),
        };
      });
    },
    []
  );

  const toggleSdgSubscription = useCallback((sdg: SdgCode) => {
    setState((prev) => {
      const exists = prev.subscribedSdgs.includes(sdg);
      const next = exists
        ? prev.subscribedSdgs.filter((s) => s !== sdg)
        : [...prev.subscribedSdgs, sdg];
      return {
        ...prev,
        subscribedSdgs: next.length > 0 ? next : [sdg],
      };
    });
  }, []);

  const setWeeklyPushTime = useCallback((time: string) => {
    setState((prev) => ({ ...prev, weeklyPushTime: time }));
  }, []);

  const setWeeklyPushDay = useCallback((day: number) => {
    setState((prev) => ({ ...prev, weeklyPushDay: day }));
  }, []);

  const toggleSavedNews = useCallback((newsId: string) => {
    setState((prev) => {
      const exists = prev.savedNewsIds.includes(newsId);
      return {
        ...prev,
        savedNewsIds: exists
          ? prev.savedNewsIds.filter((id) => id !== newsId)
          : [newsId, ...prev.savedNewsIds],
      };
    });
  }, []);

  const markNewsRead = useCallback((newsId: string) => {
    setState((prev) => {
      if (prev.readNewsIds.includes(newsId)) return prev;
      return {
        ...prev,
        readNewsIds: [...prev.readNewsIds, newsId],
      };
    });
  }, []);

  const refreshWeeklyNewsFromRag = useCallback(async () => {
    setIsRefreshingNews(true);
    setNewsError(null);
    const nextOffset = state.newsSeedOffset + 1;
    try {
      const res = await fetch('/api/news/weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscribedSdgs: state.subscribedSdgs,
          seedOffset: nextOffset,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        weekLabel?: string;
        fetchedAt?: string;
        totalScanned?: number;
        ragEngine?: string;
        items?: WeeklyNewsItem[];
      };
      if (!res.ok) {
        throw new Error(data.error || `每週新聞 RAG 檢索失敗（HTTP ${res.status}）`);
      }
      if (!Array.isArray(data.items) || data.items.length === 0) {
        throw new Error('環境資訊中心未回傳符合條件的本週新聞。');
      }
      setState((prev) => ({
        ...prev,
        lastNewsRefreshWeek: getCurrentWeekKey(),
        newsSeedOffset: nextOffset,
        weeklyNewsItems: data.items!,
        weeklyNewsMeta: {
          weekLabel: data.weekLabel || getCurrentWeekLabel(),
          fetchedAt: data.fetchedAt || new Date().toISOString(),
          totalScanned: data.totalScanned,
          ragEngine: data.ragEngine,
        },
      }));
    } catch (err) {
      setNewsError(err instanceof Error ? err.message : '每週新聞 RAG 刷新失敗');
    } finally {
      setIsRefreshingNews(false);
    }
  }, [state.newsSeedOffset, state.subscribedSdgs]);

  const prefetchWeeklyArticles = useCallback(async (urls: string[]) => {
    const freshUrls = urls
      .filter((u) => typeof u === 'string' && u.startsWith('https://') && !prefetchedUrlsRef.current.has(u))
      .slice(0, 3);
    if (freshUrls.length === 0) return;
    freshUrls.forEach((u) => prefetchedUrlsRef.current.add(u));
    try {
      await fetch('/api/news/prefetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: freshUrls }),
      });
    } catch {
      // Non-blocking warm-up failure is safe to ignore
    }
  }, []);

  const generateProphecyFromNews = useCallback(
    async (item: WeeklyNewsItem): Promise<ProphecyModule | null> => {
      setProphecyGenError(null);
      const cachedHit = cachedProphecies[item.url];
      if (cachedHit?.module) {
        markNewsRead(item.id);
        return cachedHit.module;
      }

      setGeneratingNewsId(item.id);
      try {
        const res = await fetch('/api/news/generate-prophecy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: item.url,
            sdg: item.sdg,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          prophecyModule?: ProphecyModule;
        };
        if (!res.ok || !data.prophecyModule) {
          throw new Error(data.error || `AI 生成命運預言失敗（HTTP ${res.status}）`);
        }

        const mod = data.prophecyModule;
        setCachedProphecies((prev) => {
          const next = {
            ...prev,
            [item.url]: { url: item.url, cachedAt: Date.now(), module: mod },
          };
          saveProphecyCache(next);
          return next;
        });

        markNewsRead(item.id);
        return mod;
      } catch (err) {
        setProphecyGenError(
          err instanceof Error ? err.message : 'AI 讀取新聞並生成命運預言遊戲失敗'
        );
        return null;
      } finally {
        setGeneratingNewsId(null);
      }
    },
    [cachedProphecies, markNewsRead]
  );

  const dispatchNewsNotification = useCallback(
    (item?: WeeklyNewsItem) => {
      const recommended = getWeeklyRecommendedNews(
        state.weeklyNewsItems,
        state.subscribedSdgs,
        state.newsSeedOffset
      );
      const target = item ?? recommended[0];
      if (!target) return;

      const meta = SDG_METADATA[target.sdg];
      const title = `地球的命運每週推播 · SDG ${meta.number} ${meta.titleZh}`;

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          const notif = new Notification(title, {
            body: `${target.headline}\n${target.pushBody}`,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: `earth-fate-weekly-${target.id}`,
          });
          notif.onclick = () => {
            window.focus();
            window.open(target.url, '_blank', 'noopener,noreferrer');
          };
        } catch {
          // Ignore blocked Notification constructor
        }
      }

      setInAppPushToast(target);
      setState((prev) => ({ ...prev, lastPushedWeek: getCurrentWeekKey() }));
    },
    [state.newsSeedOffset, state.subscribedSdgs, state.weeklyNewsItems]
  );

  const enableWeeklyPush = useCallback(
    async (preferredSdgs?: SdgCode[]) => {
      if (preferredSdgs && preferredSdgs.length > 0) {
        setState((prev) => ({ ...prev, subscribedSdgs: Array.from(new Set(preferredSdgs)) }));
      }

      if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
          const perm = await Notification.requestPermission();
          setNotificationPermission(perm);
        } catch {
          setNotificationPermission('unsupported');
        }
      }

      setState((prev) => ({ ...prev, weeklyPushEnabled: true }));
      const pool = getWeeklyRecommendedNews(
        state.weeklyNewsItems,
        preferredSdgs ?? state.subscribedSdgs,
        state.newsSeedOffset
      );
      if (pool[0]) {
        dispatchNewsNotification(pool[0]);
      }
    },
    [dispatchNewsNotification, state.newsSeedOffset, state.subscribedSdgs, state.weeklyNewsItems]
  );

  const disableWeeklyPush = useCallback(() => {
    setState((prev) => ({ ...prev, weeklyPushEnabled: false }));
  }, []);

  // Auto-check week boundary & weekly push schedule
  useEffect(() => {
    const checkWeekly = () => {
      const currentWeek = getCurrentWeekKey();
      if (state.lastNewsRefreshWeek !== currentWeek) {
        setState((prev) => ({ ...prev, lastNewsRefreshWeek: currentWeek }));
      }
      if (!state.weeklyPushEnabled || state.lastPushedWeek === currentWeek) return;

      const now = new Date();
      const [hh, mm] = state.weeklyPushTime.split(':').map(Number);
      const targetMinutes = (hh || 9) * 60 + (mm || 0);
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      if (now.getDay() === state.weeklyPushDay && currentMinutes >= targetMinutes) {
        dispatchNewsNotification();
      }
    };

    checkWeekly();
    const timer = window.setInterval(checkWeekly, 60000);
    return () => window.clearInterval(timer);
  }, [
    state.weeklyPushEnabled,
    state.weeklyPushDay,
    state.weeklyPushTime,
    state.lastNewsRefreshWeek,
    state.lastPushedWeek,
    dispatchNewsNotification,
  ]);

  return {
    state,
    notificationPermission,
    inAppPushToast,
    isRefreshingNews,
    newsError,
    generatingNewsId,
    prophecyGenError,
    cachedProphecyUrls: Object.keys(cachedProphecies),
    clearNewsError: () => setNewsError(null),
    clearProphecyGenError: () => setProphecyGenError(null),
    dismissPushToast: () => setInAppPushToast(null),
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
  };
}
