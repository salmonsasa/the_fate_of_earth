import React, { useEffect, useMemo, useState } from 'react';
import { Archive, Check, Copy, Download, QrCode, Sparkles } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SDG_METADATA, SdgCode } from '../data/tarotData';
import { buildStickerPackUrl } from '../hooks/useMobileStorage';
import {
  BOSS_STICKER_DEFS,
  BossStickerDef,
  createStickersZipBlob,
  renderBossStickerDataUrl,
} from '../utils/stickerGenerator';

interface BossStickerGalleryProps {
  defeatedSdg: SdgCode;
  initialFilter?: 'ALL' | SdgCode;
  isStandaloneMobileView?: boolean;
}

const BOSS_TABS: { key: 'ALL' | SdgCode; label: string }[] = [
  { key: 'ALL', label: '全部 20 款' },
  { key: 'SDG7', label: '過載與黑煙魔君 (5)' },
  { key: 'SDG13', label: '極端天災魔君 (5)' },
  { key: 'SDG14', label: '潮汐與珊瑚女神 (5)' },
  { key: 'SDG15', label: '林野與大地女神 (5)' },
];

export const BossStickerGallery: React.FC<BossStickerGalleryProps> = ({
  defeatedSdg,
  initialFilter,
  isStandaloneMobileView = false,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | SdgCode>(
    initialFilter ?? defeatedSdg
  );
  const [stickerUrls, setStickerUrls] = useState<Record<string, string>>({});
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [zipStatus, setZipStatus] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const map: Record<string, string> = {};
    for (const def of BOSS_STICKER_DEFS) {
      map[def.id] = renderBossStickerDataUrl(def);
    }
    setStickerUrls(map);
  }, []);

  const visibleStickers = useMemo(
    () =>
      selectedFilter === 'ALL'
        ? BOSS_STICKER_DEFS
        : BOSS_STICKER_DEFS.filter((s) => s.sdg === selectedFilter),
    [selectedFilter]
  );

  const qrTargetUrl = useMemo(
    () => buildStickerPackUrl(selectedFilter === 'ALL' ? undefined : selectedFilter),
    [selectedFilter]
  );

  const handleCopyLink = async () => {
    if (!qrTargetUrl) return;
    try {
      await navigator.clipboard.writeText(qrTargetUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDownloadSingle = (def: BossStickerDef) => {
    const url = stickerUrls[def.id];
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = `地球的命運_${def.bossName}_${def.caption.replace(/[^\w\u4e00-\u9fa5]/g, '')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadedId(def.id);
    window.setTimeout(() => setDownloadedId((cur) => (cur === def.id ? null : cur)), 1500);
  };

  const handleDownloadZip = (scope: 'ALL' | SdgCode) => {
    const list =
      scope === 'ALL'
        ? BOSS_STICKER_DEFS
        : BOSS_STICKER_DEFS.filter((s) => s.sdg === scope);

    const entries = list
      .filter((def) => Boolean(stickerUrls[def.id]))
      .map((def, idx) => ({
        filename: `${String(idx + 1).padStart(2, '0')}_${def.sdg}_${def.bossName}_${def.caption.replace(/[^\w\u4e00-\u9fa5]/g, '')}.png`,
        dataUrl: stickerUrls[def.id],
      }));

    if (entries.length === 0) return;

    const blob = createStickersZipBlob(entries);
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download =
      scope === 'ALL'
        ? '地球的命運_四大魔王全套20款去背貼圖.zip'
        : `地球的命運_${list[0].bossName}_5款去背貼圖.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);

    setZipStatus(
      scope === 'ALL'
        ? '已打包下載全 20 款完全去背貼圖！'
        : `已下載 ${list[0].bossName} 5 款去背貼圖！`
    );
    window.setTimeout(() => setZipStatus(null), 2400);
  };

  return (
    <section
      className={`${
        isStandaloneMobileView ? '' : 'mt-6'
      } w-full rounded-2xl border border-[#d4a853]/45 bg-[#122420]/95 p-5 sm:p-6 shadow-2xl`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#d4a853]">
            <Sparkles className="h-4 w-4" />
            <span>勝利限定特典 · 完全透明去背 LINE / 通訊軟體日常貼圖</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#f7f2e7]">
            四大守護魔王日常主題貼圖（全 20 款解鎖下載）
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#cfc7b8]">
            {isStandaloneMobileView
              ? '點擊任一貼圖右側下載按鈕，或直接長按貼圖圖片儲存透明去背 PNG；亦可一鍵打包下載完整 .zip。'
              : '恭喜挑戰命運預言成功！20 款高畫質完全去背 PNG 貼圖已解鎖，可電腦直接保存、打包下載，或用手機掃描右側 QR Code 立即帶走。'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => handleDownloadZip(selectedFilter)}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#d4a853]/60 bg-[#1a342e] px-4 py-2 text-xs font-semibold text-[#f7e2a8] hover:bg-[#23453d]"
            >
              <Archive className="h-4 w-4 text-[#d4a853]" />
              下載此魔王 5 款 (.zip)
            </button>
          )}
          <button
            type="button"
            onClick={() => handleDownloadZip('ALL')}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#111a17] shadow-lg hover:bg-[#e2b969]"
          >
            <Download className="h-4 w-4" />
            一鍵打包下載全 20 款 (.zip)
          </button>
        </div>
      </div>

      {/* QR Code Phone Download Portal Banner */}
      {!isStandaloneMobileView && qrTargetUrl && (
        <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#d4a853]/35 bg-[#0c1917] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="shrink-0 rounded-xl bg-white p-2.5 shadow-md">
              <QRCodeSVG
                value={qrTargetUrl}
                size={96}
                bgColor="#ffffff"
                fgColor="#0c1714"
                level="M"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#f2d07d]">
                <QrCode className="h-4 w-4 text-[#d4a853]" />
                <span>掃描 QR Code 用手機下載透明貼圖</span>
              </div>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#cfc7b8]">
                使用手機相機或 LINE 掃描此 QR Code，即可開啟手機專用「完全去背貼圖下載頁」，直接長按或點擊儲存全套 20 款魔王日常貼圖。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#d4a853]/45 bg-[#152924] px-3.5 py-2 text-xs font-medium text-[#f2e8d4] hover:border-[#d4a853]"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#6ca664]" />
                已複製下載連結
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#d4a853]" />
                複製手機貼圖連結
              </>
            )}
          </button>
        </div>
      )}

      {zipStatus && (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-[#6ca664]/50 bg-[#183320] px-3.5 py-2 text-xs font-medium text-[#daf5d7]">
          <Check className="h-4 w-4 text-[#6ca664]" />
          <span>{zipStatus}</span>
        </div>
      )}

      {/* Boss Filter Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {BOSS_TABS.map((tab) => {
          const isActive = selectedFilter === tab.key;
          const isDefeated = !isStandaloneMobileView && tab.key === defeatedSdg;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedFilter(tab.key)}
              className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#d4a853] bg-[#d4a853]/20 text-[#f7e2a8]'
                  : 'border-[#f3eee3]/15 bg-[#0b1614]/85 text-[#cfc7b8] hover:border-[#d4a853]/45 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {isDefeated && (
                <span className="rounded bg-[#4e9c58] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  本局擊破
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sticker Cards Grid with Transparency Checkerboard */}
      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
        {visibleStickers.map((def) => {
          const src = stickerUrls[def.id];
          const meta = SDG_METADATA[def.sdg];
          const isDone = downloadedId === def.id;
          return (
            <div
              key={def.id}
              className="group flex flex-col justify-between rounded-xl border border-[#f3eee3]/12 bg-[#0c1816] p-3 transition-colors hover:border-[#d4a853]/55"
            >
              <div
                className="relative flex aspect-square w-full items-center justify-center rounded-lg p-2"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(243,238,227,0.08) 1px, transparent 1px)',
                  backgroundSize: '12px 12px',
                  backgroundColor: '#13221f',
                }}
              >
                {src ? (
                  <img
                    src={src}
                    alt={`${def.bossName}貼圖 - ${def.caption}`}
                    className="h-full w-full object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-[#1a302b]" />
                )}
                <span
                  className="absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${meta.accentHex}28`,
                    color: meta.accentHex,
                  }}
                >
                  {def.scenarioTag}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#f7f2e7]">
                    {def.caption}
                  </div>
                  <div className="truncate text-[10px] text-[#9c988b]">{def.bossName}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadSingle(def)}
                  aria-label={`下載 ${def.bossName} ${def.caption} 貼圖`}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isDone
                      ? 'border-[#6ca664] bg-[#1e4226] text-[#aef0a5]'
                      : 'border-[#d4a853]/40 bg-[#162b26] text-[#f2d07d] hover:bg-[#d4a853] hover:text-[#111a17]'
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
