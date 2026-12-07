"use client";
import { useEffect, useReducer, useRef } from "react";
import type { Editor } from "@tiptap/react";
import { Button } from "../button";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code2,
  Link,
  Minus,
  Image as ImageIcon,
  Eye,
  Columns3,
  Maximize,
  Minimize,
} from "../_icons";
import { cn } from "../lib/cn";
import { useComponentLocale } from "../config/locale-context";
import type { MarkdownEditorMode } from "./markdown-editor.types";

const FALLBACK_LABELS = {
  toolbar: "格式工具栏",
  bold: "加粗",
  italic: "斜体",
  strikethrough: "删除线",
  inlineCode: "行内代码",
  heading1: "标题 1",
  heading2: "标题 2",
  heading3: "标题 3",
  unorderedList: "无序列表",
  orderedList: "有序列表",
  blockquote: "引用",
  codeBlock: "代码块",
  link: "链接",
  horizontalRule: "分割线",
  linkUrl: "链接地址",
  image: "插入图片",
  wysiwygMode: "所见即所得",
  splitMode: "分栏预览",
  sourceMode: "源码模式",
  enterFullscreen: "全屏编辑",
  exitFullscreen: "退出全屏",
};

// 工具栏按钮：ghost sm，aria-label + aria-pressed（激活态），onMouseDown preventDefault 防失焦
function TBtn({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      aria-label={label}
      aria-pressed={active || undefined}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn("size-8 px-0", active && "bg-primary/12 text-primary")}
    >
      {children}
    </Button>
  );
}

// 竖向分隔：Divider type="vertical" 用 h-[0.9em] 行内高度，工具栏需固定 h-5；改用 span 降级
const Sep = () => <span className="mx-1 h-5 w-px bg-border" aria-hidden />;

export function MarkdownEditorToolbar({
  editor,
  mode = "wysiwyg",
  onModeChange,
  showModeSwitch = false,
  allowFullscreen = false,
  fullscreen = false,
  onToggleFullscreen,
  onSelectImage,
  uploading = false,
}: {
  editor: Editor;
  mode?: MarkdownEditorMode;
  onModeChange?: (mode: MarkdownEditorMode) => void;
  showModeSwitch?: boolean;
  allowFullscreen?: boolean;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onSelectImage?: (file: File) => void;
  uploading?: boolean;
}) {
  const labels = { ...FALLBACK_LABELS, ...useComponentLocale().markdownEditor };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formatDisabled = mode !== "wysiwyg";
  // 订阅 transaction 事件以在格式命令后刷新 isActive 高亮；useEffect 保证只注册一次 + cleanup 防泄漏
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    editor.on("transaction", forceUpdate);
    return () => {
      editor.off("transaction", forceUpdate);
    };
  }, [editor]);

  const icon = "size-4";

  return (
    <div
      role="toolbar"
      aria-label={labels.toolbar}
      className="flex flex-wrap items-center gap-0.5 border-b border-border px-1.5 py-1"
    >
      {/* 行内格式 */}
      <TBtn
        label={labels.bold}
        active={!formatDisabled && editor.isActive("bold")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className={icon} />
      </TBtn>
      <TBtn
        label={labels.italic}
        active={!formatDisabled && editor.isActive("italic")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className={icon} />
      </TBtn>
      <TBtn
        label={labels.strikethrough}
        active={!formatDisabled && editor.isActive("strike")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className={icon} />
      </TBtn>
      <TBtn
        label={labels.inlineCode}
        active={!formatDisabled && editor.isActive("code")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <Code className={icon} />
      </TBtn>
      <Sep />
      {/* 标题 */}
      <TBtn
        label={labels.heading1}
        active={!formatDisabled && editor.isActive("heading", { level: 1 })}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 className={icon} />
      </TBtn>
      <TBtn
        label={labels.heading2}
        active={!formatDisabled && editor.isActive("heading", { level: 2 })}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className={icon} />
      </TBtn>
      <TBtn
        label={labels.heading3}
        active={!formatDisabled && editor.isActive("heading", { level: 3 })}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 className={icon} />
      </TBtn>
      <Sep />
      {/* 块级格式 */}
      <TBtn
        label={labels.unorderedList}
        active={!formatDisabled && editor.isActive("bulletList")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className={icon} />
      </TBtn>
      <TBtn
        label={labels.orderedList}
        active={!formatDisabled && editor.isActive("orderedList")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className={icon} />
      </TBtn>
      <TBtn
        label={labels.blockquote}
        active={!formatDisabled && editor.isActive("blockquote")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote className={icon} />
      </TBtn>
      <TBtn
        label={labels.codeBlock}
        active={!formatDisabled && editor.isActive("codeBlock")}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <Code2 className={icon} />
      </TBtn>
      <Sep />
      {/* 链接 & 分割线 & 图片 */}
      <TBtn
        label={labels.link}
        active={!formatDisabled && editor.isActive("link")}
        disabled={formatDisabled}
        onClick={() => {
          const prev = editor.getAttributes("link").href as string | undefined;
          const url = window.prompt(labels.linkUrl, prev ?? "https://");
          if (url === null) return;
          if (url === "") editor.chain().focus().unsetLink().run();
          else editor.chain().focus().setLink({ href: url }).run();
        }}
      >
        <Link className={icon} />
      </TBtn>
      <TBtn
        label={labels.horizontalRule}
        disabled={formatDisabled}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus className={icon} />
      </TBtn>
      {onSelectImage && (
        <>
          <TBtn
            label={labels.image}
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className={icon} />
          </TBtn>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onSelectImage(file);
            }}
          />
        </>
      )}
      {(showModeSwitch || allowFullscreen) && (
        <div className="ml-auto flex items-center gap-0.5">
          {showModeSwitch && onModeChange && (
            <>
              <TBtn
                label={labels.wysiwygMode}
                active={mode === "wysiwyg"}
                onClick={() => onModeChange("wysiwyg")}
              >
                <Eye className={icon} />
              </TBtn>
              <TBtn
                label={labels.splitMode}
                active={mode === "split"}
                onClick={() => onModeChange("split")}
              >
                <Columns3 className={icon} />
              </TBtn>
              <TBtn
                label={labels.sourceMode}
                active={mode === "source"}
                onClick={() => onModeChange("source")}
              >
                <Code2 className={icon} />
              </TBtn>
            </>
          )}
          {showModeSwitch && allowFullscreen && <Sep />}
          {allowFullscreen && onToggleFullscreen && (
            <TBtn
              label={fullscreen ? labels.exitFullscreen : labels.enterFullscreen}
              active={fullscreen}
              onClick={onToggleFullscreen}
            >
              {fullscreen ? <Minimize className={icon} /> : <Maximize className={icon} />}
            </TBtn>
          )}
        </div>
      )}
    </div>
  );
}
