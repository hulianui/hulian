"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { NovelChapter } from "@hulianui/ui";
import { DOCS_LOCALE } from "../../../../lib/docs-locale";

function storageKey(bookId: string) {
  return `hulian-demo-novel-manuscript:${DOCS_LOCALE}:${bookId}`;
}

function isChapterList(value: unknown): value is NovelChapter[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof (item as NovelChapter).id === "string" &&
        typeof (item as NovelChapter).title === "string" &&
        typeof (item as NovelChapter).content === "string",
    )
  );
}

/** 同一本书的阅读和写作共用一份文稿。首屏先用种子，避免刷新时正文空白。 */
export function useManuscript(bookId: string, seed: NovelChapter[]) {
  const seedRef = useRef(seed);
  seedRef.current = seed;
  const dirtyRef = useRef(false);
  const [chapters, setChapters] = useState(seed);
  const [storeId, setStoreId] = useState<string | null>(null);

  useLayoutEffect(() => {
    dirtyRef.current = false;
    let next = seedRef.current;
    try {
      const raw = localStorage.getItem(storageKey(bookId));
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isChapterList(parsed) && parsed.length > 0) next = parsed;
      }
    } catch {
      // 本地稿坏了就继续用种子，不打断阅读。
    }
    setChapters(next);
    setStoreId(bookId);
  }, [bookId]);

  const updateChapters: typeof setChapters = useCallback((next) => {
    dirtyRef.current = true;
    setChapters(next);
  }, []);

  useEffect(() => {
    if (storeId !== bookId || !dirtyRef.current) return;
    try {
      localStorage.setItem(storageKey(bookId), JSON.stringify(chapters));
    } catch {
      // 存储空间不足或隐私模式禁用时静默降级。
    }
  }, [storeId, chapters, bookId]);

  return [chapters, updateChapters] as const;
}
