"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type AnyExtension } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Markdown } from "tiptap-markdown";
import Placeholder from "@tiptap/extension-placeholder";
import { cn } from "../lib/cn";
import type { MarkdownEditorMode, MarkdownEditorProps } from "./markdown-editor.types";
import { MarkdownEditorToolbar } from "./markdown-editor-toolbar";
import { useComponentLocale } from "../config/locale-context";

// 内容区排版：从 prose.tsx proseBase 复制的后代选择器（去掉首尾子元素边距类）
const editorProseClass = cn(
  "leading-7",
  // 标题
  "[&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:text-foreground",
  "[&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground",
  "[&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:tracking-tight [&_h3]:text-foreground",
  "[&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:font-semibold [&_h4]:text-foreground",
  // 段落
  "[&_p]:my-4",
  // 强调
  "[&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic",
  // 链接
  "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-primary-hover",
  // 列表
  "[&_ul]:my-4 [&_ul]:ml-6 [&_ul]:list-disc [&_ol]:my-4 [&_ol]:ml-6 [&_ol]:list-decimal",
  "[&_li]:my-1 [&_li]:marker:text-muted-foreground",
  // 行内代码（排除 pre 内的 code）
  "[&_:not(pre)>code]:rounded-[min(var(--radius),0.375rem)] [&_:not(pre)>code]:bg-surface-hover [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em]",
  // 代码块
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-[var(--radius)] [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface [&_pre]:p-4 [&_pre]:text-sm",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:font-mono",
  // 引用
  // 引用不加 italic：中文无真意大利体字形，合成伪斜体会让笔画变形（与 Prose 同一判据）。
  "[&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground",
  // 图片
  "[&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-[var(--radius)]",
);

export function MarkdownEditor({
  defaultValue,
  value,
  onChange,
  name,
  placeholder,
  invalid,
  disabled,
  minRows = 6,
  mode,
  defaultMode = "wysiwyg",
  onModeChange,
  allowModeSwitch,
  allowFullscreen = false,
  onUploadImage,
  className,
  style,
  "aria-label": ariaLabelProp,
  ...rest
}: MarkdownEditorProps) {
  const componentLocale = useComponentLocale();
  const ariaLabel = ariaLabelProp ?? componentLocale.markdownEditor?.editor ?? "Markdown 编辑器";
  const sourceAriaLabel = componentLocale.markdownEditor?.sourceEditor ?? "Markdown 源码";
  const init = value ?? defaultValue ?? "";
  const lastEmitted = useRef<string>(init);
  const [mdValue, setMdValue] = useState(init);
  const [internalMode, setInternalMode] = useState<MarkdownEditorMode>(defaultMode);
  const activeMode = mode ?? internalMode;
  const showModeSwitch =
    allowModeSwitch ?? (mode !== undefined || defaultMode !== "wysiwyg" || onModeChange !== undefined);
  const [fullscreen, setFullscreen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const sourceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const activeModeRef = useRef(activeMode);
  activeModeRef.current = activeMode;
  const mdValueRef = useRef(mdValue);
  mdValueRef.current = mdValue;
  const uploadRef = useRef(onUploadImage);
  uploadRef.current = onUploadImage;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const handleModeChange = useCallback(
    (next: MarkdownEditorMode) => {
      if (mode === undefined) setInternalMode(next);
      onModeChange?.(next);
    },
    [mode, onModeChange],
  );

  // Fullscreen 按 Escape 退出
  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreen]);

  const editor = useEditor({
    immediatelyRender: false, // Next SSR：防服务端立即渲染导致水合错
    editable: !disabled && activeMode === "wysiwyg",
    extensions: [
      StarterKit.configure({ link: false }), // StarterKit v3 自带 link，关掉用单独 Link
      Link.configure({ openOnClick: false, autolink: true }),
      Image.configure({ allowBase64: false }),
      // tiptap-markdown 0.8.x 的类型绑 @tiptap/core v2（peer ^2.0.3），本库用 v3。本包是源码
      // 分发，消费方 tsc 会直接检查本文件——其依赖树里 tiptap-markdown 若挂自己的 v2 core
      // 副本，v2 Extension 进 v3 AnyExtension[] 即类型不匹配（vite 只转译不受影响）。
      // 运行时 v3 兼容已实证，类型在此收口；tiptap-markdown 出 v3 适配版后可去掉。
      Markdown as unknown as AnyExtension,
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: init,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": ariaLabel,
        class: cn(
          "min-h-[calc(var(--mde-min-rows)*1.75rem)] w-full px-3 py-2 outline-none",
          editorProseClass,
          // placeholder 空态：Tiptap Placeholder 扩展给空首段加 .is-editor-empty + data-placeholder
          "[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-muted-foreground [&_.is-editor-empty]:before:content-[attr(data-placeholder)]",
        ),
      },
      handlePaste: (_view, event) => {
        const upload = uploadRef.current;
        if (!upload) return false;
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) =>
          f.type.startsWith("image/"),
        );
        if (files.length === 0) return false;
        event.preventDefault();
        for (const file of files) {
          void uploadAndInsertRef.current(file);
        }
        return true;
      },
      handleDrop: (_view, event) => {
        const upload = uploadRef.current;
        if (!upload) return false;
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) =>
          f.type.startsWith("image/"),
        );
        if (files.length === 0) return false;
        event.preventDefault();
        for (const file of files) {
          void uploadAndInsertRef.current(file);
        }
        return true;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const md = (
        ed.storage as unknown as { markdown: { getMarkdown(): string } }
      ).markdown.getMarkdown();
      lastEmitted.current = md;
      setMdValue(md);
      onChangeRef.current?.(md);
    },
  });

  const syncFromSource = useCallback(
    (next: string) => {
      lastEmitted.current = next;
      setMdValue(next);
      onChangeRef.current?.(next);
      if (editor) {
        editor.commands.setContent(next, { emitUpdate: false } as Parameters<
          typeof editor.commands.setContent
        >[1]);
      }
    },
    [editor],
  );

  const uploadAndInsert = useCallback(
    async (file: File) => {
      const upload = uploadRef.current;
      if (!upload || !editor) return;
      setUploading(true);
      try {
        const { url } = await upload(file);
        if (!url) return;
        const alt = file.name.replace(/\.[^.]+$/, "");
        if (activeModeRef.current === "wysiwyg") {
          editor.chain().focus().setImage({ src: url, alt }).run();
        } else {
          const snippet = `![${alt}](${url})`;
          const ta = sourceTextareaRef.current;
          const current = mdValueRef.current;
          if (ta) {
            const start = ta.selectionStart ?? current.length;
            const end = ta.selectionEnd ?? current.length;
            const next = `${current.slice(0, start)}${snippet}${current.slice(end)}`;
            syncFromSource(next);
          } else {
            syncFromSource(current ? `${current}\n${snippet}` : snippet);
          }
        }
      } catch {
        // 上传失败由调用方处理提示，不插入破损节点
      } finally {
        setUploading(false);
      }
    },
    [editor, syncFromSource],
  );

  const uploadAndInsertRef = useRef(uploadAndInsert);
  uploadAndInsertRef.current = uploadAndInsert;

  // 受控 value 外部变更同步进编辑器，防回环：相同内容不 setContent
  useEffect(() => {
    if (!editor || value === undefined || value === lastEmitted.current) return;
    lastEmitted.current = value;
    setMdValue(value);
    // TipTap v3 setContent 第二参数为 options 对象；{ emitUpdate: false } 防止触发 onUpdate 回环
    editor.commands.setContent(value, { emitUpdate: false } as Parameters<
      typeof editor.commands.setContent
    >[1]);
  }, [editor, value]);

  // 响应 disabled 或 activeMode 变化：动态切换编辑器可编辑状态
  const shouldBeEditable = !disabled && activeMode === "wysiwyg";
  const prevEditable = useRef<boolean>(shouldBeEditable);
  useEffect(() => {
    if (!editor) return;
    if (prevEditable.current === shouldBeEditable) return;
    prevEditable.current = shouldBeEditable;
    editor.setEditable(shouldBeEditable);
  }, [editor, shouldBeEditable]);

  if (!editor) return null;

  const sourcePane = (
    <textarea
      ref={sourceTextareaRef}
      value={mdValue}
      disabled={disabled}
      placeholder={placeholder}
      aria-label={sourceAriaLabel}
      onChange={(e) => syncFromSource(e.target.value)}
      onPaste={(e) => {
        if (!uploadRef.current) return;
        const files = Array.from(e.clipboardData?.files ?? []).filter((f) =>
          f.type.startsWith("image/"),
        );
        if (files.length === 0) return;
        e.preventDefault();
        for (const file of files) {
          void uploadAndInsert(file);
        }
      }}
      className={cn(
        "min-h-[calc(var(--mde-min-rows)*1.75rem)] w-full resize-none bg-transparent px-3 py-2 font-mono text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground",
        fullscreen && "h-full",
      )}
    />
  );

  return (
    <div
      {...rest}
      {...(invalid && { "data-invalid": "" })}
      {...(fullscreen && { "data-fullscreen": "" })}
      data-mode={activeMode}
      className={cn(
        "w-full rounded-[var(--radius)] border border-border bg-surface text-foreground",
        "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-bg",
        invalid && "border-danger focus-within:ring-danger",
        disabled && "pointer-events-none opacity-50",
        fullscreen && "fixed inset-0 z-[var(--hl-z-overlay,50)] flex flex-col rounded-none border-0",
        className,
      )}
      style={{ ...style, ["--mde-min-rows" as string]: String(minRows) }}
    >
      {!disabled && (
        <MarkdownEditorToolbar
          editor={editor}
          mode={activeMode}
          onModeChange={handleModeChange}
          showModeSwitch={showModeSwitch}
          allowFullscreen={allowFullscreen}
          fullscreen={fullscreen}
          onToggleFullscreen={() => setFullscreen((v) => !v)}
          onSelectImage={onUploadImage ? (file) => void uploadAndInsert(file) : undefined}
          uploading={uploading}
        />
      )}
      <div className={cn(fullscreen && "min-h-0 flex-1 overflow-auto")}>
        {activeMode === "wysiwyg" && <EditorContent editor={editor} />}
        {activeMode === "source" && sourcePane}
        {activeMode === "split" && (
          <div
            className={cn(
              "grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0",
              fullscreen && "h-full",
            )}
          >
            <div className="min-w-0">{sourcePane}</div>
            <div className="min-w-0 bg-bg/30" data-preview-pane="">
              <EditorContent editor={editor} />
            </div>
          </div>
        )}
      </div>
      {name != null && <input type="hidden" name={name} value={mdValue} readOnly />}
    </div>
  );
}
