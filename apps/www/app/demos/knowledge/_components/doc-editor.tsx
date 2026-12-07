"use client";
import { copy } from "./doc-editor.content";
import { useEffect, useRef, useState } from "react";
import { Check, CloudUpload, FileText } from "lucide-react";
import { MarkdownEditor, Tag } from "@hulianui/ui";
import { useKnowledge } from "./knowledge-shell";

type SaveState = "idle" | "saving" | "saved";

// 去 markdown 标记后的字数（粗略：剥离常见符号）。
function wordCount(md: string): number {
  return md.replace(/[#>*`_\-[\]()!]/g, "").replace(/\s+/g, "").length;
}

export function DocEditor({ nodeId }: { nodeId: string }) {
  const { v } = useKnowledge();
  const node = v.get(nodeId);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [count, setCount] = useState(() => wordCount(node?.content ?? ""));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const vRef = useRef(v);
  vRef.current = v;

  // 切换文档时重置保存态与字数（不依赖 v，避免自动保存或标签/协作者更新重置状态与取消定时器）。
  useEffect(() => {
    setSaveState("idle");
    setCount(wordCount(vRef.current.get(nodeId)?.content ?? ""));
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    };
  }, [nodeId]);

  if (!node) return null;

  const onChange = (md: string) => {
    setCount(wordCount(md));
    setSaveState("saving");
    if (timer.current) clearTimeout(timer.current);
    // 防抖自动保存：停止输入 700ms 后落库 → 已保存。
    timer.current = setTimeout(() => {
      v.updateContent(nodeId, md);
      setSaveState("saved");
      timer.current = setTimeout(() => setSaveState("idle"), 2000);
    }, 700);
  };

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col px-6 py-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileText className="size-5 shrink-0 text-muted-foreground" />
          <h1 className="truncate text-lg font-semibold tracking-tight">
            {node.name.replace(/\.md$/, "")}
          </h1>
          {node.status && (
            <Tag size="sm" tone={node.status === "added" ? "success" : "warning"}>
              {node.status === "added" ? copy("add") : copy("changed")}
            </Tag>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {count} {copy("words")}
          </span>
          <span aria-live="polite" className="flex items-center gap-1">
            {saveState === "saving" && (
              <>
                <CloudUpload className="size-3.5 animate-pulse" /> {copy("saving")}
              </>
            )}
            {saveState === "saved" && (
              <>
                <Check className="size-3.5 text-success" /> {copy("saved")}
              </>
            )}
            {saveState === "idle" && (
              <span>
                {copy("lastEdited")} {node.author}
              </span>
            )}
          </span>
        </div>
      </div>

      <MarkdownEditor
        key={nodeId}
        value={node.content ?? ""}
        onChange={onChange}
        minRows={16}
        placeholder={copy("startWritingTheContentOfTheDocumentSupportsTitlesLists")}
        className="flex-1"
        aria-label={copy("editDocumentLabel", node.name)}
      />
    </div>
  );
}
