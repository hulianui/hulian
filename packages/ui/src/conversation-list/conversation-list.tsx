"use client";
import { useMemo, useState } from "react";
import { Avatar } from "../avatar";
import { Input } from "../input";
import { Skeleton } from "../skeleton";
import { Search } from "../_icons";
import { useComponentLocale } from "../config/locale-context";
import { cn } from "../lib/cn";
import type { ConversationListItem, ConversationListProps } from "./conversation-list.types";

function getFallbackText(item: ConversationListItem): string {
  if (item.avatarFallback) return item.avatarFallback;
  if (typeof item.name === "string" && item.name.trim()) return item.name.trim().slice(0, 1);
  return "?";
}

function matchesSearch(item: ConversationListItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const parts: string[] = [];
  if (typeof item.name === "string") parts.push(item.name);
  if (typeof item.preview === "string") parts.push(item.preview);
  if (item.searchText) parts.push(item.searchText);
  return parts.join(" ").toLowerCase().includes(q);
}

/**
 * IM / 客服会话列表：头像 + 在线状态点 + 未读数徽标 + 最后消息预览 + 时间 + 来源标签 + 可选搜索栏 + 头部/底部插槽。
 * 零外部依赖 · 全吃语义 token（明暗自适配）· 复用 Avatar / Input / Skeleton。
 */
export function ConversationList({
  items,
  onSelect,
  header,
  footer,
  searchable = false,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  empty,
  loading = false,
  bare = false,
  className,
}: ConversationListProps) {
  const locale = useComponentLocale().conversationList ?? {
    searchPlaceholder: "搜索会话…",
    empty: "暂无会话",
    online: "在线",
    offline: "离线",
  };
  const [innerQuery, setInnerQuery] = useState("");
  const isControlledSearch = searchValue !== undefined;
  const query = isControlledSearch ? searchValue : innerQuery;

  const handleQueryChange = (next: string) => {
    if (!isControlledSearch) setInnerQuery(next);
    onSearchChange?.(next);
  };

  // 非受控搜索时内置客户端过滤；受控搜索时若父级未自行过滤也可直接匹配
  const visibleItems = useMemo(() => {
    if (!searchable || !query.trim() || (isControlledSearch && onSearchChange)) {
      return items;
    }
    return items.filter((it) => matchesSearch(it, query));
  }, [items, searchable, query, isControlledSearch, onSearchChange]);

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-surface text-foreground",
        !bare && "overflow-hidden rounded-[var(--radius)] border border-border",
        className,
      )}
    >
      {header && (
        <div className="shrink-0 border-b border-border px-3.5 py-3">{header}</div>
      )}

      {searchable && (
        <div className="shrink-0 border-b border-border/60 px-3 py-2">
          <div className="relative flex items-center">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
            />
            <Input
              size="sm"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder={searchPlaceholder ?? locale.searchPlaceholder}
              className="pl-8"
            />
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
        {loading ? (
          <div className="space-y-2 p-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3 w-36" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="flex h-full min-h-32 items-center justify-center px-4 py-8 text-center text-xs text-muted-foreground">
            {empty ?? locale.empty}
          </div>
        ) : (
          <ul role="listbox" className="space-y-0.5">
            {visibleItems.map((item) => {
              const unreadCount = item.unread ?? 0;
              const unreadText = unreadCount > 99 ? "99+" : String(unreadCount);
              return (
                <li key={item.id} role="option" aria-selected={Boolean(item.active)}>
                  <button
                    type="button"
                    data-active={item.active || undefined}
                    onClick={() => onSelect?.(item.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      item.active && "bg-primary/10 hover:bg-primary/15",
                      item.pinned && !item.active && "bg-muted/40",
                    )}
                  >
                    <div className="relative shrink-0">
                      {item.avatar ?? (
                        <Avatar
                          src={item.avatarSrc}
                          fallback={getFallbackText(item)}
                          size="md"
                        />
                      )}
                      {item.online !== undefined && (
                        <span
                          aria-label={item.online ? locale.online : locale.offline}
                          className={cn(
                            "absolute bottom-0 right-0 block size-2.5 rounded-full ring-2 ring-surface",
                            item.online ? "bg-success" : "bg-muted-foreground/40",
                          )}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={cn(
                              "truncate text-sm",
                              item.active || unreadCount > 0
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground",
                            )}
                          >
                            {item.name}
                          </span>
                          {item.tags && (
                            <span className="inline-flex shrink-0 items-center gap-1">
                              {item.tags}
                            </span>
                          )}
                        </div>
                        {item.time != null && (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {item.time}
                          </span>
                        )}
                      </div>

                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                          {item.preview ?? "\u00A0"}
                        </span>
                        {unreadCount > 0 && (
                          <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-danger-foreground">
                            {unreadText}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {footer && (
        <div className="shrink-0 border-t border-border px-3.5 py-2.5">{footer}</div>
      )}
    </div>
  );
}
