import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

type SdgCode = 'SDG7' | 'SDG13' | 'SDG14' | 'SDG15';

interface RawEInfoPost {
  id: string;
  title: string;
  publishTime: string;
  category: string;
  preview: string;
  url: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const EINFO_HOME_URL = 'https://www.e-info.org.tw/';
const ALLOWED_EINFO_HOSTS = new Set(['www.e-info.org.tw', 'e-info.org.tw']);
const VALID_SDGS: SdgCode[] = ['SDG7', 'SDG13', 'SDG14', 'SDG15'];

const SDG_RAG_QUERIES: Record<SdgCode, string> = {
  SDG7: '再生能源 太陽能 光電 離岸風電 儲能 微電網 電力政策 非核家園 能源轉型 節能減碳',
  SDG13: '氣候變遷 全球暖化 淨零碳排 碳費 極端氣候 熱浪 暴雨 防洪 氣候調適 溫室氣體',
  SDG14: '海洋保育 珊瑚礁 海草床 藍碳 鯨豚 海豹 漁業資源 塑膠微粒 海岸 濕地 海洋保護區',
  SDG15: '森林保育 生物多樣性 野生動物 棲地廊道 石虎 外來種 土壤 造林 陸域生態 國家公園',
};

const CANONICAL_BOSS_NAMES: Record<SdgCode, string> = {
  SDG7: '過載與黑煙魔君',
  SDG13: '極端天災魔君',
  SDG14: '潮汐與珊瑚女神',
  SDG15: '林野與大地女神',
};

let cachedAiClient: GoogleGenAI | null = null;
let cachedAiKey = '';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('尚未設定 GEMINI_API_KEY，請於 Settings > Secrets 面板確認環境變數。');
  }
  if (!cachedAiClient || cachedAiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedAiKey = apiKey;
  }
  return cachedAiClient;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CACHE_TTL_WEEKLY_MS = 10 * 60 * 1000;
const CACHE_TTL_ARTICLE_MS = 30 * 60 * 1000;
const CACHE_TTL_PROPHECY_MS = 30 * 60 * 1000;

interface ParsedArticle {
  title: string;
  subtitle: string;
  publishTime: string;
  byline: string;
  url: string;
  chunks: string[];
}

const staticQueryVectorCache = new Map<string, number[]>();
const staticQueryInFlight = new Map<string, Promise<number[]>>();
const docEmbeddingCache = new Map<string, number[]>();
let weeklyCandidatesCache: CacheEntry<RawEInfoPost[]> | null = null;
let weeklyCandidatesInFlight: Promise<RawEInfoPost[]> | null = null;
const articleCache = new Map<string, CacheEntry<ParsedArticle>>();
const articleInFlight = new Map<string, Promise<ParsedArticle>>();
const prophecyCache = new Map<string, CacheEntry<Record<string, unknown>>>();
const prophecyInFlight = new Map<string, Promise<Record<string, unknown>>>();

function setBoundedMap<K, V>(map: Map<K, V>, key: K, val: V, maxEntries: number) {
  if (map.size >= maxEntries) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, val);
}

function validateEInfoUrl(rawUrl: string): URL {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > 512) {
    throw new Error('無效的新聞網址格式。');
  }
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('僅允許使用 HTTPS 協定讀取環境資訊中心新聞。');
  }
  if (!ALLOWED_EINFO_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error('僅允許讀取環境資訊中心（e-info.org.tw）官方網域的新聞內容。');
  }
  if (parsed.username || parsed.password || (parsed.port && parsed.port !== '443')) {
    throw new Error('新聞網址包含不被允許的連線參數。');
  }
  return parsed;
}

async function safeFetchEInfoHtml(targetUrl: string): Promise<{ html: string; finalUrl: string }> {
  let currentUrl = validateEInfoUrl(targetUrl).toString();
  for (let hop = 0; hop < 4; hop++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'GaiaArcana-WeeklyRAG/1.0 (+https://www.e-info.org.tw/)',
          Accept: 'text/html,application/xhtml+xml',
        },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) throw new Error('新聞來源重新導向失敗。');
        const resolved = new URL(loc, currentUrl).toString();
        currentUrl = validateEInfoUrl(resolved).toString();
        continue;
      }
      if (!res.ok) {
        throw new Error(`環境資訊中心回應異常（HTTP ${res.status}）。`);
      }
      const html = await res.text();
      return { html, finalUrl: currentUrl };
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error('新聞來源重新導向次數過多。');
}

function extractNextData(html: string): Record<string, unknown> | null {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match?.[1]) return null;
  try {
    return JSON.parse(match[1]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function formatTaiwanWeekLabel(now: Date): string {
  const y = now.getFullYear();
  const startOfYear = new Date(y, 0, 1);
  const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const weekNum = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return `${y} 年第 ${weekNum} 週`;
}

function formatShortDate(isoStr: string): string {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '本週精選';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function fetchWeeklyEInfoCandidates(forceScrape = false): Promise<RawEInfoPost[]> {
  if (!forceScrape && weeklyCandidatesCache && weeklyCandidatesCache.expiresAt > Date.now()) {
    return weeklyCandidatesCache.value;
  }
  if (!forceScrape && weeklyCandidatesInFlight) {
    return weeklyCandidatesInFlight;
  }

  const job = (async () => {
    const { html } = await safeFetchEInfoHtml(EINFO_HOME_URL);
  const nextData = extractNextData(html);
  const pageProps = (nextData?.props as Record<string, unknown> | undefined)?.pageProps as
    | Record<string, unknown>
    | undefined;

  const collected: RawEInfoPost[] = [];
  const seenIds = new Set<string>();

  const pushRawPost = (raw: unknown, fallbackCategory = '環境新聞') => {
    if (!raw || typeof raw !== 'object') return;
    const obj = raw as Record<string, unknown>;
    const id = typeof obj.id === 'string' || typeof obj.id === 'number' ? String(obj.id).trim() : '';
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    if (!id || !title || seenIds.has(id)) return;
    seenIds.add(id);

    const publishTime =
      typeof obj.publishTime === 'string' && obj.publishTime ? obj.publishTime : new Date().toISOString();
    const cats = Array.isArray(obj.categories) ? obj.categories : [];
    const catName =
      cats.length > 0 && typeof (cats[0] as Record<string, unknown>)?.name === 'string'
        ? String((cats[0] as Record<string, unknown>).name)
        : fallbackCategory;
    const preview = typeof obj.contentPreview === 'string' ? obj.contentPreview.trim() : '';

    collected.push({
      id,
      title,
      publishTime,
      category: catName,
      preview,
      url: `https://www.e-info.org.tw/node/${encodeURIComponent(id)}`,
    });
  };

  if (pageProps) {
    const sections: Array<[string, string]> = [
      ['newsSection', '時事新聞'],
      ['columnSection', '環境專欄'],
      ['supplementSection', '環境副刊'],
      ['greenSection', '享綠生活'],
    ];
    for (const [key, label] of sections) {
      const sec = pageProps[key] as Record<string, unknown> | undefined;
      if (Array.isArray(sec?.posts)) {
        sec.posts.forEach((p) => pushRawPost(p, label));
      }
    }
    if (Array.isArray(pageProps.readingRanking)) {
      pageProps.readingRanking.forEach((p) => pushRawPost(p, '熱門排行'));
    }
    if (Array.isArray(pageProps.highlightPicks)) {
      pageProps.highlightPicks.forEach((p) => pushRawPost(p, '焦點報導'));
    }
  }

  // Fallback HTML link scan if Next.js structure ever shifts
  if (collected.length < 4) {
    const linkMatches = html.matchAll(/href="(\/node\/(\d+))"[^>]*>([^<]{6,120})</g);
    for (const m of linkMatches) {
      const id = m[2];
      const title = m[3].trim();
      if (!seenIds.has(id)) {
        seenIds.add(id);
        collected.push({
          id,
          title,
          publishTime: new Date().toISOString(),
          category: '環境資訊中心',
          preview: '',
          url: `https://www.e-info.org.tw/node/${encodeURIComponent(id)}`,
        });
      }
    }
  }

  collected.sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime());

  // Filter strictly to current week (~7-10 days) when enough exist, otherwise keep freshest 14
  const tenDaysAgo = Date.now() - 10 * 24 * 60 * 60 * 1000;
  const recentWeek = collected.filter((p) => new Date(p.publishTime).getTime() >= tenDaysAgo);
  const result = (recentWeek.length >= 6 ? recentWeek : collected).slice(0, 14);
  weeklyCandidatesCache = {
    value: result,
    expiresAt: Date.now() + CACHE_TTL_WEEKLY_MS,
  };
  return result;
  })();

  weeklyCandidatesInFlight = job;
  try {
    return await job;
  } finally {
    if (weeklyCandidatesInFlight === job) weeklyCandidatesInFlight = null;
  }
}

async function fetchEInfoArticleChunks(url: string): Promise<ParsedArticle> {
  const normalizedUrl = validateEInfoUrl(url).toString();
  const cached = articleCache.get(normalizedUrl);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  const existing = articleInFlight.get(normalizedUrl);
  if (existing) {
    return existing;
  }

  const job = (async (): Promise<ParsedArticle> => {
    const { html, finalUrl } = await safeFetchEInfoHtml(normalizedUrl);
  const nextData = extractNextData(html);
  const pageProps = (nextData?.props as Record<string, unknown> | undefined)?.pageProps as
    | Record<string, unknown>
    | undefined;
  const postData = pageProps?.postData as Record<string, unknown> | undefined;

  const title =
    (typeof postData?.title === 'string' && postData.title.trim()) ||
    html.match(/<title[^>]*>([^<]+)<\/title>/)?.[1]?.replace(/\s*\|\s*環境資訊中心.*$/, '').trim() ||
    '環境資訊中心專題報導';

  const subtitle = typeof postData?.subtitle === 'string' ? postData.subtitle.trim() : '';
  const publishTime =
    typeof postData?.publishTime === 'string' ? postData.publishTime : new Date().toISOString();
  const byline =
    typeof postData?.otherByline === 'string' && postData.otherByline.trim()
      ? postData.otherByline.trim()
      : '環境資訊中心';

  const rawParagraphs: string[] = [];
  const pushBlocks = (container: unknown) => {
    if (!container || typeof container !== 'object') return;
    const blocks = (container as Record<string, unknown>).blocks;
    if (!Array.isArray(blocks)) return;
    for (const blk of blocks) {
      const text = typeof (blk as Record<string, unknown>)?.text === 'string'
        ? String((blk as Record<string, unknown>).text).replace(/\s+/g, ' ').trim()
        : '';
      if (text.length >= 16) {
        rawParagraphs.push(text);
      }
    }
  };

  pushBlocks(postData?.brief);
  pushBlocks(postData?.content);

  // Fallback paragraph extraction from HTML if postData blocks empty
  if (rawParagraphs.length === 0) {
    const pMatches = html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
    for (const pm of pMatches) {
      const cleaned = pm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 24) rawParagraphs.push(cleaned);
    }
  }

  // Group into balanced semantic RAG chunks (~400-520 chars each, max 14 chunks)
  const chunks: string[] = [];
  let buffer = '';
  for (const para of rawParagraphs) {
    if ((buffer + '\n' + para).length > 500 && buffer.length > 0) {
      chunks.push(buffer.trim());
      buffer = para;
    } else {
      buffer = buffer ? `${buffer}\n${para}` : para;
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());

  if (chunks.length === 0) {
    throw new Error('無法自該新聞頁面解析出足夠的內文段落。');
  }

  const parsed: ParsedArticle = {
    title,
    subtitle,
    publishTime,
    byline,
    url: finalUrl,
    chunks: chunks.slice(0, 14),
  };
  setBoundedMap(
    articleCache,
    normalizedUrl,
    { value: parsed, expiresAt: Date.now() + CACHE_TTL_ARTICLE_MS },
    40
  );
  setBoundedMap(
    articleCache,
    finalUrl,
    { value: parsed, expiresAt: Date.now() + CACHE_TTL_ARTICLE_MS },
    40
  );
  return parsed;
  })();

  articleInFlight.set(normalizedUrl, job);
  try {
    return await job;
  } finally {
    if (articleInFlight.get(normalizedUrl) === job) {
      articleInFlight.delete(normalizedUrl);
    }
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function getOrEmbedStaticQuery(ai: GoogleGenAI, queryText: string): Promise<number[]> {
  const hit = staticQueryVectorCache.get(queryText);
  if (hit) return hit;
  const inflight = staticQueryInFlight.get(queryText);
  if (inflight) return inflight;

  const job = ai.models
    .embedContent({
      model: 'gemini-embedding-2',
      contents: queryText,
    })
    .then((res) => {
      const vec = res.embeddings?.[0]?.values ?? [];
      if (vec.length > 0) staticQueryVectorCache.set(queryText, vec);
      return vec;
    })
    .finally(() => {
      staticQueryInFlight.delete(queryText);
    });

  staticQueryInFlight.set(queryText, job);
  return job;
}

async function embedTextsBatch(ai: GoogleGenAI, texts: string[]): Promise<number[][]> {
  const results: number[][] = new Array(texts.length);
  const missingIndices: number[] = [];

  for (let i = 0; i < texts.length; i++) {
    const cached = docEmbeddingCache.get(texts[i]);
    if (cached) {
      results[i] = cached;
    } else {
      missingIndices.push(i);
    }
  }

  const batchSize = 14;
  for (let i = 0; i < missingIndices.length; i += batchSize) {
    const sliceIndices = missingIndices.slice(i, i + batchSize);
    const resList = await Promise.all(
      sliceIndices.map((idx) =>
        ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: texts[idx],
        })
      )
    );
    sliceIndices.forEach((origIdx, pos) => {
      const vec = resList[pos]?.embeddings?.[0]?.values ?? [];
      results[origIdx] = vec;
      if (vec.length > 0) {
        setBoundedMap(docEmbeddingCache, texts[origIdx], vec, 320);
      }
    });
  }
  return results;
}

const PROPHECY_RAG_QUERY =
  '環境事件背景 核心數據與統計 政策或生態危機 影響對象 永續解方與公民行動';

async function warmArticleAndQuery(ai: GoogleGenAI, rawUrl: string): Promise<void> {
  try {
    const [article] = await Promise.all([
      fetchEInfoArticleChunks(rawUrl),
      getOrEmbedStaticQuery(ai, PROPHECY_RAG_QUERY),
    ]);
    if (article.chunks.length > 8) {
      await embedTextsBatch(ai, article.chunks);
    }
  } catch {
    // Non-blocking pre-warm; ignore background failures
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Weekly News RAG Endpoint (scrapes e-info.org.tw -> embeds with gemini-embedding-2 -> summarizes with gemini-4-hydrogen)
  app.post('/api/news/weekly', async (req, res) => {
    try {
      const ai = getGeminiClient();
      const rawSdgs = Array.isArray(req.body?.subscribedSdgs) ? req.body.subscribedSdgs : VALID_SDGS;
      const subscribedSdgs: SdgCode[] = rawSdgs.filter((s: unknown): s is SdgCode =>
        typeof s === 'string' && VALID_SDGS.includes(s as SdgCode)
      );
      const activeSdgs = subscribedSdgs.length > 0 ? subscribedSdgs : VALID_SDGS;
      const rotationSeed = typeof req.body?.seedOffset === 'number' ? req.body.seedOffset : 0;

      // Step 1: Retrieve current-week articles from https://www.e-info.org.tw/
      const candidates = await fetchWeeklyEInfoCandidates();
      if (candidates.length === 0) {
        res.status(502).json({ error: '目前無法自環境資訊中心取得本週文章清單，請稍後再試。' });
        return;
      }

      // Step 2: Parallel RAG Vector Embedding (query vectors cached in RAM, candidate embeddings cached)
      const queryStrings = activeSdgs.map((s) => SDG_RAG_QUERIES[s]);
      const docStrings = candidates.map(
        (c) => `${c.title}\n分類：${c.category}\n摘要：${c.preview || c.title}`
      );
      const [queryVecs, docVecs] = await Promise.all([
        Promise.all(queryStrings.map((q) => getOrEmbedStaticQuery(ai, q))),
        embedTextsBatch(ai, docStrings),
      ]);

      // Rank candidates against active SDGs
      const scored = candidates.map((post, idx) => {
        const docVec = docVecs[idx];
        let bestSdg: SdgCode = activeSdgs[0];
        let bestSim = -1;
        activeSdgs.forEach((sdgCode, qIdx) => {
          const sim = cosineSimilarity(docVec, queryVecs[qIdx]);
          if (sim > bestSim) {
            bestSim = sim;
            bestSdg = sdgCode;
          }
        });
        return { post, bestSdg, ragScore: Math.max(0, Math.round(bestSim * 100)) };
      });

      // Pick balanced top articles across subscribed SDGs (supports refresh rotation across top candidates)
      const picked: typeof scored = [];
      const pickedIds = new Set<string>();
      for (const sdgCode of activeSdgs) {
        const matching = scored
          .filter((item) => item.bestSdg === sdgCode && !pickedIds.has(item.post.id))
          .sort((a, b) => b.ragScore - a.ragScore);
        if (matching.length > 0) {
          const idxPick = rotationSeed % Math.min(matching.length, 2);
          const chosen = matching[idxPick];
          picked.push(chosen);
          pickedIds.add(chosen.post.id);
        }
      }
      // Fill up to 6 diverse weekly articles by highest overall score
      const remaining = [...scored]
        .filter((item) => !pickedIds.has(item.post.id))
        .sort((a, b) => b.ragScore - a.ragScore);
      for (const item of remaining) {
        if (picked.length >= 6) break;
        picked.push(item);
        pickedIds.add(item.post.id);
      }

      // Step 3: Low-latency Grounded Synthesis using gemini-4-hydrogen (ThinkingLevel.LOW)
      const contextPayload = picked.map((p, idx) => ({
        index: idx,
        id: p.post.id,
        sdg: p.bestSdg,
        title: p.post.title,
        category: p.post.category,
        publishDate: formatShortDate(p.post.publishTime),
        preview: p.post.preview || p.post.title,
      }));

      const geminiResp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `以下是透過 RAG 向量檢索自「環境資訊中心 (e-info.org.tw)」取得的本週真實新聞：\n${JSON.stringify(
          contextPayload
        )}\n\n請僅依據上述每則新聞資訊，以繁體中文快速撰寫精準不誇大的導讀（summary 約 50-80 字）、本週永續小行動（weeklyAction 約 20-35 字）與推播短語（pushBody 約 20-32 字）。`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            '你是永續發展目標（SDGs）新聞策展編輯。只能依據提供的檢索結果撰寫繁體中文導讀與行動建議，禁止編造數據。',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                index: { type: Type.INTEGER },
                summary: { type: Type.STRING },
                weeklyAction: { type: Type.STRING },
                pushBody: { type: Type.STRING },
              },
              required: ['index', 'summary', 'weeklyAction', 'pushBody'],
            },
          },
        },
      });

      const generatedList = JSON.parse((geminiResp.text ?? '[]').trim()) as Array<{
        index: number;
        summary: string;
        weeklyAction: string;
        pushBody: string;
      }>;

      const now = new Date();
      const items = picked.map((entry, idx) => {
        const gen = generatedList.find((g) => g.index === idx);
        return {
          id: `einfo-${entry.post.id}`,
          sdg: entry.bestSdg,
          headline: entry.post.title,
          source: `環境資訊中心 · ${entry.post.category}`,
          dateLabel: formatShortDate(entry.post.publishTime),
          summary: gen?.summary || entry.post.preview || entry.post.title,
          weeklyAction: gen?.weeklyAction || '點開新聞原文了解最新環境議題，並於日常生活中實踐減碳與守護生態。',
          pushBody: gen?.pushBody || '點擊前往環境資訊中心閱讀本週最新永續新聞！',
          url: entry.post.url,
          ragScore: entry.ragScore,
        };
      });

      // Silently pre-warm top 2 recommended articles in background for instant Prophecy generation
      items.slice(0, 2).forEach((item) => {
        void warmArticleAndQuery(ai, item.url);
      });

      res.json({
        weekLabel: formatTaiwanWeekLabel(now),
        fetchedAt: now.toISOString(),
        totalScanned: candidates.length,
        ragEngine: 'gemini-embedding-2 + gemini-4-hydrogen (fast-rag)',
        items,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '每週新聞 RAG 檢索失敗';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Optional background pre-warm endpoint so clicking AI Prophecy is near-instant
  app.post('/api/news/prefetch', async (req, res) => {
    try {
      const ai = getGeminiClient();
      const urls = Array.isArray(req.body?.urls)
        ? (req.body.urls as unknown[]).filter((u): u is string => typeof u === 'string').slice(0, 3)
        : [];
      await Promise.all(urls.map((u) => warmArticleAndQuery(ai, u)));
      res.json({ warmed: urls.length });
    } catch {
      res.json({ warmed: 0 });
    }
  });

  // 2. AI News-to-Prophecy Game Generator (Cached + Deduplicated + Parallel RAG + ThinkingLevel.LOW)
  app.post('/api/news/generate-prophecy', async (req, res) => {
    try {
      const ai = getGeminiClient();
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
      const hintSdg: SdgCode | undefined = VALID_SDGS.includes(req.body?.sdg) ? req.body.sdg : undefined;
      const normalizedUrl = validateEInfoUrl(rawUrl).toString();

      // Instant return if already cached in server memory
      const cachedProphecy = prophecyCache.get(normalizedUrl);
      if (cachedProphecy && cachedProphecy.expiresAt > Date.now()) {
        res.json({ prophecyModule: cachedProphecy.value, cached: true });
        return;
      }

      // Deduplicate concurrent generation requests for the same article
      let job = prophecyInFlight.get(normalizedUrl);
      if (!job) {
        job = (async (): Promise<Record<string, unknown>> => {
          // Fetch & parse article (uses articleCache if pre-warmed!)
          const article = await fetchEInfoArticleChunks(normalizedUrl);

          let selectedChunks: string[];
          if (article.chunks.length <= 8) {
            // Short/standard article: all chunks fit directly in context, skipping unnecessary embedding round-trip
            selectedChunks = article.chunks;
          } else {
            // Long article: run cached query embedding + chunk embeddings in a single parallel batch
            const [queryVec, chunkVecs] = await Promise.all([
              getOrEmbedStaticQuery(ai, PROPHECY_RAG_QUERY),
              embedTextsBatch(ai, article.chunks),
            ]);
            const scoredChunks = article.chunks.map((text, idx) => ({
              idx,
              text,
              score: cosineSimilarity(chunkVecs[idx] ?? [], queryVec),
            }));
            selectedChunks = [...scoredChunks]
              .sort((a, b) => b.score - a.score)
              .slice(0, 8)
              .sort((a, b) => a.idx - b.idx)
              .map((c) => c.text);
          }

          const groundedContext = selectedChunks.map((text, i) => `[段落 ${i + 1}]\n${text}`).join('\n\n');

          const geminiResp = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `依據以下「環境資訊中心」新聞段落，生成《地球的命運》3D 命運預言關卡。

標題：${article.title}
發布：${formatShortDate(article.publishTime)}｜來源：${article.byline}
${hintSdg ? `參考主題：${hintSdg}` : ''}

新聞關鍵段落：
${groundedContext}

要求（繁體中文、嚴格依原文事實不捏造數據）：
- sdg：選最貼合的 "SDG7"、"SDG13"、"SDG14" 或 "SDG15"
- articleTitle：以「神諭典籍：」開頭
- articleSubtitle：簡述此為本週環境新聞試煉典籍
- articleSections：剛好 3 段（heading 與 body 90–140 字），涵蓋起因、關鍵事實與解方
- steles：剛好 5 題（steleTitle 如「第一座立碑 · ○○之銘」、question、4 個 options、correctIndex 0-3、hint 線索、explanation 解說），正確答案須可在 articleSections 中找到
- demonKingTitle 與 demonKingTaunt：結合新聞主題各 1 句`,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              systemInstruction:
                '你是永續塔羅遊戲關卡設計師。請嚴格依據新聞段落快速產出精準繁體中文 JSON 題庫與典籍，不得編造未提及數字。',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  sdg: { type: Type.STRING, enum: ['SDG7', 'SDG13', 'SDG14', 'SDG15'] },
                  demonKingTitle: { type: Type.STRING },
                  demonKingTaunt: { type: Type.STRING },
                  articleTitle: { type: Type.STRING },
                  articleSubtitle: { type: Type.STRING },
                  articleSections: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        heading: { type: Type.STRING },
                        body: { type: Type.STRING },
                      },
                      required: ['heading', 'body'],
                    },
                  },
                  steles: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        steleTitle: { type: Type.STRING },
                        question: { type: Type.STRING },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                        correctIndex: { type: Type.INTEGER },
                        hint: { type: Type.STRING },
                        explanation: { type: Type.STRING },
                      },
                      required: ['steleTitle', 'question', 'options', 'correctIndex', 'hint', 'explanation'],
                    },
                  },
                },
                required: [
                  'sdg',
                  'demonKingTitle',
                  'demonKingTaunt',
                  'articleTitle',
                  'articleSubtitle',
                  'articleSections',
                  'steles',
                ],
              },
            },
          });

          const parsed = JSON.parse((geminiResp.text ?? '{}').trim()) as {
            sdg: SdgCode;
            demonKingTitle: string;
            demonKingTaunt: string;
            articleTitle: string;
            articleSubtitle: string;
            articleSections: Array<{ heading: string; body: string }>;
            steles: Array<{
              steleTitle: string;
              question: string;
              options: string[];
              correctIndex: number;
              hint: string;
              explanation: string;
            }>;
          };

          const resolvedSdg: SdgCode = VALID_SDGS.includes(parsed.sdg) ? parsed.sdg : (hintSdg ?? 'SDG13');
          if (!Array.isArray(parsed.steles) || parsed.steles.length < 5 || !Array.isArray(parsed.articleSections) || parsed.articleSections.length === 0) {
            throw new Error('AI 生成的命運預言題庫格式不完整，請再試一次。');
          }

          const normalizedSteles = parsed.steles.slice(0, 5).map((st, i) => {
            const opts = Array.isArray(st.options) ? st.options.slice(0, 4) : [];
            while (opts.length < 4) opts.push(`選項 ${opts.length + 1}`);
            const safeIdx =
              typeof st.correctIndex === 'number' && st.correctIndex >= 0 && st.correctIndex < 4
                ? st.correctIndex
                : 0;
            return {
              id: `ai-stele-${Date.now()}-${i}`,
              steleTitle: st.steleTitle || `第 ${i + 1} 座立碑`,
              question: st.question,
              options: opts,
              correctIndex: safeIdx,
              hint: st.hint || '提示：請前往戰場兩側書櫃翻閱新聞典籍找尋答案。',
              explanation: st.explanation || '已驗證新聞關鍵線索並成功淨化此立碑！',
            };
          });

          const resultModule: Record<string, unknown> = {
            sdg: resolvedSdg,
            demonKingName: CANONICAL_BOSS_NAMES[resolvedSdg],
            demonKingTitle: parsed.demonKingTitle,
            demonKingTaunt: parsed.demonKingTaunt,
            articleTitle: parsed.articleTitle,
            articleSubtitle: parsed.articleSubtitle,
            articleSections: parsed.articleSections.slice(0, 4),
            steles: normalizedSteles,
            isAiProphecy: true,
            sourceNewsUrl: article.url,
            sourceNewsTitle: article.title,
            retrievedChunksCount: selectedChunks.length,
          };

          setBoundedMap(
            prophecyCache,
            normalizedUrl,
            { value: resultModule, expiresAt: Date.now() + CACHE_TTL_PROPHECY_MS },
            30
          );
          return resultModule;
        })().finally(() => {
          prophecyInFlight.delete(normalizedUrl);
        });

        prophecyInFlight.set(normalizedUrl, job);
      }

      const prophecyModule = await job;
      res.json({ prophecyModule, cached: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI 生成新聞命運預言遊戲失敗';
      const status = msg.includes('GEMINI_API_KEY')
        ? 503
        : msg.includes('網址') || msg.includes('網域')
        ? 400
        : 500;
      res.status(status).json({ error: msg });
    }
  });

  const httpServer = http.createServer(app);

  // Mount Vite dev middleware in development or serve dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
