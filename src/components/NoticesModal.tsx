import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Megaphone, Pin, RefreshCw, X } from 'lucide-react';
import type { OperatorNotice, OperatorNoticeCategory } from '../game/billing';

export const READ_NOTICES_STORAGE_KEY = 'aetheria_read_notice_ids_v1';

export const NOTICE_CATEGORY_LABELS: Record<
  OperatorNoticeCategory,
  { label: string; textClass: string }
> = {
  important: { label: '重要', textClass: 'text-rose-300' },
  update: { label: 'アップデート', textClass: 'text-sky-300' },
  event: { label: 'イベント', textClass: 'text-amber-300' },
  maintenance: { label: 'メンテナンス', textClass: 'text-emerald-300' },
};

export function loadReadNoticeIds(): string[] {
  try {
    const raw = localStorage.getItem(READ_NOTICES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 120)
      : [];
  } catch {
    return [];
  }
}

export function saveReadNoticeIds(ids: string[]): void {
  try {
    localStorage.setItem(READ_NOTICES_STORAGE_KEY, JSON.stringify(ids.slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

function formatNoticeDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

interface NoticesModalProps {
  open: boolean;
  notices: OperatorNotice[];
  bannerAnnouncement?: string;
  readIds: string[];
  onMarkRead: (ids: string[]) => void;
  onRefresh: () => void;
  onClose: () => void;
  onBackToMenu?: () => void;
}

export const NoticesModal: React.FC<NoticesModalProps> = ({
  open,
  notices,
  bannerAnnouncement,
  readIds,
  onMarkRead,
  onRefresh,
  onClose,
  onBackToMenu,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | OperatorNoticeCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const readSet = useMemo(() => new Set(readIds), [readIds]);

  const filteredNotices = useMemo(() => {
    if (categoryFilter === 'all') return notices;
    return notices.filter((n) => n.category === categoryFilter);
  }, [notices, categoryFilter]);

  const activeNotice = useMemo(() => {
    if (selectedId) {
      const found = filteredNotices.find((n) => n.id === selectedId);
      if (found) return found;
    }
    return filteredNotices[0] || null;
  }, [filteredNotices, selectedId]);

  useEffect(() => {
    if (!open || !activeNotice) return;
    if (!readSet.has(activeNotice.id)) {
      onMarkRead([activeNotice.id]);
    }
  }, [open, activeNotice, readSet, onMarkRead]);

  if (!open) return null;

  const unreadCount = notices.filter((n) => !readSet.has(n.id)).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="運営からのお知らせ"
        data-testid="operator-notices-modal"
        className="w-full max-w-4xl max-h-[88dvh] flex flex-col rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 sm:px-5 py-3.5 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-50 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="truncate">運営からのお知らせ</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              全 {notices.length} 件 · 未読 {unreadCount} 件
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => onMarkRead(notices.map((n) => n.id))}
                className="min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 whitespace-nowrap cursor-pointer"
              >
                すべて既読
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              aria-label="お知らせを更新"
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>戻る</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Live Ticker Notice */}
        {bannerAnnouncement && bannerAnnouncement.trim() && (
          <div className="border-b border-amber-500/30 bg-amber-950/35 px-4 sm:px-5 py-2.5 text-xs text-amber-200 font-medium shrink-0">
            速報案内：{bannerAnnouncement}
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-slate-800 bg-slate-900/50 overflow-x-auto shrink-0">
          {(
            [
              { id: 'all', label: 'すべて' },
              { id: 'important', label: '重要' },
              { id: 'update', label: 'アップデート' },
              { id: 'event', label: 'イベント' },
              { id: 'maintenance', label: 'メンテナンス' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategoryFilter(f.id)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === f.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Two-Pane Body (Master List + Detail Reader) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-800 overflow-hidden">
          {/* Left: Notice List */}
          <div className="md:col-span-5 overflow-y-auto divide-y divide-slate-800/80 max-h-[34dvh] md:max-h-none">
            {filteredNotices.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                該当するお知らせはまだありません。
              </div>
            ) : (
              filteredNotices.map((n) => {
                const isSelected = activeNotice?.id === n.id;
                const isUnread = !readSet.has(n.id);
                const catMeta = NOTICE_CATEGORY_LABELS[n.category] || NOTICE_CATEGORY_LABELS.update;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(n.id);
                      if (isUnread) onMarkRead([n.id]);
                    }}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800/90'
                        : 'bg-slate-950 hover:bg-slate-900/70'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                      <span className={`font-semibold ${catMeta.textClass}`}>
                        {catMeta.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatNoticeDate(n.publishedAt)}</span>
                      {n.pinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold">
                            <Pin className="w-3 h-3" />
                            固定
                          </span>
                        </>
                      )}
                      {isUnread && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-300 font-bold">NEW</span>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-slate-100 mt-1 line-clamp-2 leading-snug">
                      {n.title}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Detail View */}
          <div className="md:col-span-7 overflow-y-auto p-5 sm:p-6 bg-slate-950">
            {activeNotice ? (
              <article className="space-y-4">
                <div className="space-y-1.5 pb-4 border-b border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                    <span
                      className={`font-semibold ${
                        (NOTICE_CATEGORY_LABELS[activeNotice.category] || NOTICE_CATEGORY_LABELS.update)
                          .textClass
                      }`}
                    >
                      {
                        (NOTICE_CATEGORY_LABELS[activeNotice.category] || NOTICE_CATEGORY_LABELS.update)
                          .label
                      }
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>公開: {formatNoticeDate(activeNotice.publishedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeNotice.author || 'エセリア運営事務局'}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {activeNotice.title}
                  </h3>
                </div>
                <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                  {activeNotice.body}
                </div>
              </article>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                左の一覧からお知らせを選択してください。
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
