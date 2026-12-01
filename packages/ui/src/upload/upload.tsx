"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { GripVertical, RotateCw } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Eye, Plus, X } from "../_icons";
import { useComponentLocale } from "../config/locale-context";
import { ImageViewer, type ImageViewerImage } from "../image-viewer/image-viewer";
import { cn } from "../lib/cn";
import type { UploadFile, UploadProps, UploadRejection } from "./upload.types";

// 自研零依赖上传（表现层）：dropzone/button 形态 + accept/maxSize/limit 校验 + 受控文件列表。
// 依然**不做网络传输**——只发 onSelect(File[])，状态/进度由消费者回填到 files；
// 需要自动上传/进度/并发请配 useUpload（传输函数由应用层提供，库内不认识任何后端信封形状）。

export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const tokens = accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((tok) => {
    if (tok.startsWith(".")) return name.endsWith(tok); // 扩展名
    if (tok.endsWith("/*")) return type.startsWith(tok.slice(0, -1)); // "image/*" → "image/"
    return type === tok; // 精确 mime
  });
}

/** 把 activeId 移到 overId 的位置，返回新数组（不改原数组）；id 不存在或原地则原样返回。 */
export function moveUploadFile(
  files: UploadFile[],
  activeId: string,
  overId: string,
): UploadFile[] {
  const from = files.findIndex((f) => f.id === activeId);
  const to = files.findIndex((f) => f.id === overId);
  if (from < 0 || to < 0 || from === to) return files;
  return arrayMove(files, from, to);
}

function formatBytes(n?: number): string {
  if (n == null) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

const STATUS_DOT: Record<NonNullable<UploadFile["status"]>, string> = {
  ready: "bg-border",
  uploading: "bg-primary",
  success: "bg-success",
  error: "bg-danger",
};

const ROW_CLASS =
  "flex items-center gap-3 rounded-[min(var(--radius),0.5rem)] border border-border bg-surface px-3 py-2 text-sm";

/** ConfigProvider 没配 upload 节时的兜底文案（RowBody / SortableRow / Upload 三处共用一份）。 */
const LOCALE_FALLBACK = {
  dropLabel: "点击或拖拽文件到此处",
  buttonLabel: "选择文件",
  progress: (name: string) => `${name} 上传进度`,
  remove: (name: string) => `移除 ${name}`,
  reorder: (name: string) => `拖拽排序 ${name}`,
  retry: (name: string) => `重新上传 ${name}`,
  selected: (count: number, limit: number) => `已选 ${count}/${limit}`,
  required: "必填",
  uploadImage: "上传图片",
  preview: (name: string) => `预览 ${name}`,
};

// 尺寸档（#243）：落区高度此前写死，同一个应用里「页面主入口的大落区」与「弹窗里的小落区」
// 只能在每个调用处贴 className="h-44" 去撤销组件刚给的内边距——那正是文档反对的覆盖。
// md 一档的数值与 0.39.0 逐字相同，不传 size 的调用点渲染不变。
const DROPZONE_SIZE_CLASS = {
  sm: "gap-1.5 px-4 py-4",
  md: "gap-2 px-6 py-8",
  lg: "gap-3 px-8 py-12",
};
// button 形态与 Button 的同名档逐字等高（button-base.ts 的 BUTTON_SIZE_CLASS）。刻意不 import：
// 那份表还带 icon/xs 等本组件用不到的档，而这三行的全部意义就是「和旁边那颗按钮对齐」。
const BUTTON_SIZE_CLASS = {
  sm: "h-[var(--hl-control-h-sm,2rem)] px-3 text-sm",
  md: "h-[var(--hl-control-h-md,2.5rem)] px-4 text-sm",
  lg: "h-[var(--hl-control-h-lg,3rem)] px-6 text-base",
};
const DROPZONE_ICON_CLASS = { sm: "size-6", md: "size-7", lg: "size-9" };
const DROPZONE_LABEL_CLASS = { sm: "text-sm", md: "text-sm", lg: "text-base" };
const PICTURE_CARD_SIZE_CLASS = { sm: "size-20", md: "size-24", lg: "size-28" };
/**
 * 根节点恒 `relative`（#291）：藏起来的 file input 是 `sr-only`（`position:absolute` + clip），
 * 祖先链全 `static` 时它的包含块退到初始包含块，`offsetParent` 落到 `<body>` —— 于是它不受中间
 * `overflow` 容器裁剪，而是按自己在文档流里的纵坐标参与 `documentElement.scrollHeight` 计算。
 * 后台「视口定高 + 内容区自己滚」的布局里，长表单越往下放 Upload，整个文档被撑得越高，
 * 表现为「内容区滚到底后侧栏跟着一起上滑」。这里给它一个定位祖先，把它关回组件自己内部。
 *
 * 刻意不改成 `hidden` / `display:none`：挂了 `name` 的 input 要走原生表单提交与 `required` 校验，
 * 而 `display:none` 的必填控件会让浏览器报「invalid form control is not focusable」并静默拦下提交。
 */
const ROOT_CLASS = "relative";

interface RowProps {
  file: UploadFile;
  renderPreview?: UploadProps["renderPreview"];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
}

/** 行内容（无 hook，静态行与可拖行共用）。 */
function RowBody({ file: f, renderPreview, onRemove, onRetry }: RowProps) {
  const locale = useComponentLocale().upload ?? LOCALE_FALLBACK;
  const dot = STATUS_DOT[f.status ?? "ready"];
  const preview = renderPreview?.(f);
  const pct = f.progress == null ? 0 : Math.min(100, Math.max(0, f.progress));

  return (
    <>
      {preview ? (
        // 有预览：缩略图占位，状态点降级为右下角标（ring 用 surface 与卡片底色对齐，明暗两态都成立）
        <span className="relative size-10 shrink-0 overflow-hidden rounded-[min(var(--radius),0.375rem)] border border-hairline bg-surface-hover [&_img]:size-full [&_img]:object-cover">
          {preview}
          <span
            className={cn(
              "absolute bottom-0.5 right-0.5 size-2 rounded-full ring-2 ring-surface",
              dot,
            )}
            aria-hidden
          />
        </span>
      ) : (
        <span className={cn("size-2 shrink-0 rounded-full", dot)} aria-hidden />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-foreground">{f.name}</span>
        {f.status === "uploading" && f.progress != null ? (
          <span className="mt-1 flex items-center gap-2">
            <span
              role="progressbar"
              aria-label={locale.progress(f.name)}
              aria-valuenow={Math.round(pct)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="block h-1 flex-1 overflow-hidden rounded-full bg-surface-hover"
            >
              <span
                className="block h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {Math.round(pct)}%
            </span>
          </span>
        ) : f.status === "error" && f.error ? (
          <span className="mt-0.5 block text-xs text-danger">{f.error}</span>
        ) : (
          f.size != null && (
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {formatBytes(f.size)}
            </span>
          )
        )}
      </span>
      {onRetry && f.status === "error" && (
        // 只挂在失败行上：#242 —— useUpload 早就有 retry，但组件这侧一个入口都没有，
        // 用户遇到网络抖动只能「移除 → 重新选一遍整个文件」。
        <button
          type="button"
          onClick={() => onRetry(f.id)}
          aria-label={locale.retry(f.name)}
          className="shrink-0 rounded-[min(var(--radius),0.375rem)] p-1 text-muted-foreground outline-none hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCw className="size-4" aria-hidden />
        </button>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(f.id)}
          aria-label={locale.remove(f.name)}
          className="shrink-0 rounded-[min(var(--radius),0.375rem)] p-1 text-muted-foreground outline-none hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            aria-hidden
          >
            <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </>
  );
}

function StaticRow(props: RowProps) {
  return (
    <li className={ROW_CLASS}>
      <RowBody {...props} />
    </li>
  );
}

/** 可拖调序的行：手柄式 activator（行内有移除按钮，整行可拖会吞掉点击）。 */
function SortableRow(props: RowProps) {
  const locale = useComponentLocale().upload ?? LOCALE_FALLBACK;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: props.file.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        ROW_CLASS,
        "select-none",
        isDragging && "relative z-10 shadow-lg ring-1 ring-border",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={locale.reorder(props.file.name)}
        className="-ml-1 shrink-0 cursor-grab touch-none rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <RowBody {...props} />
    </li>
  );
}

function useFileThumbUrl(file: UploadFile): string | undefined {
  const [objectUrl, setObjectUrl] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (file.url || !file.raw || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
      setObjectUrl(undefined);
      return;
    }
    const u = URL.createObjectURL(file.raw);
    setObjectUrl(u);
    return () => {
      if (typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(u);
    };
  }, [file.url, file.raw]);
  return file.url ?? objectUrl;
}

interface PictureCardItemProps {
  file: UploadFile;
  index: number;
  size: "sm" | "md" | "lg";
  renderPreview?: UploadProps["renderPreview"];
  renderBadge?: UploadProps["renderBadge"];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onPreviewClick?: (file: UploadFile, index: number, resolvedUrl?: string) => void;
  sortable?: boolean;
}

function PictureCardTile({
  file: f,
  index,
  size,
  renderPreview,
  renderBadge,
  onRemove,
  onRetry,
  onPreviewClick,
  sortable,
}: PictureCardItemProps) {
  const locale = { ...LOCALE_FALLBACK, ...useComponentLocale().upload };
  const thumbUrl = useFileThumbUrl(f);
  const customPreview = renderPreview?.(f);
  const badge = renderBadge ? renderBadge(f, index) : f.badge;
  const pct = f.progress == null ? 0 : Math.min(100, Math.max(0, f.progress));
  const canPreview = Boolean(thumbUrl || onPreviewClick);

  const sortableHook = useSortable({ id: f.id, disabled: !sortable });
  const dragStyle = sortable
    ? {
        transform: CSS.Translate.toString(sortableHook.transform),
        transition: sortableHook.transition,
      }
    : undefined;

  return (
    <li
      ref={sortable ? sortableHook.setNodeRef : undefined}
      style={dragStyle}
      data-slot="upload-picture-card"
      className={cn(
        "group relative shrink-0 overflow-hidden rounded-[var(--radius)] border bg-surface-hover select-none",
        PICTURE_CARD_SIZE_CLASS[size],
        f.status === "error" ? "border-danger" : "border-hairline",
        sortable && sortableHook.isDragging && "z-10 shadow-lg ring-1 ring-border",
      )}
    >
      {customPreview ? (
        <span className="block size-full [&_img]:size-full [&_img]:object-cover">
          {customPreview}
        </span>
      ) : thumbUrl ? (
        <img src={thumbUrl} alt={f.name} className="block size-full object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center px-1.5 text-center text-xs text-muted-foreground break-all">
          {f.name}
        </span>
      )}

      {badge != null && badge !== false && badge !== "" && (
        <span
          data-slot="upload-picture-badge"
          className="pointer-events-none absolute left-1 top-1 z-[1] rounded bg-primary/90 px-1.5 py-0.5 text-[10px] font-medium leading-none text-primary-foreground shadow-sm"
        >
          {badge}
        </span>
      )}

      {sortable && (
        <button
          type="button"
          ref={sortableHook.setActivatorNodeRef}
          {...sortableHook.attributes}
          {...sortableHook.listeners}
          aria-label={locale.reorder(f.name)}
          className="absolute bottom-1 left-1 z-[2] rounded bg-black/55 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" aria-hidden />
        </button>
      )}

      {f.status === "uploading" ? (
        <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center gap-1.5 bg-black/55 px-2 text-white">
          <span className="text-xs font-medium tabular-nums">{Math.round(pct)}%</span>
          <span
            role="progressbar"
            aria-label={locale.progress(f.name)}
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="block h-1 w-full overflow-hidden rounded-full bg-white/30"
          >
            <span
              className="block h-full rounded-full bg-white transition-[width]"
              style={{ width: `${pct}%` }}
            />
          </span>
        </div>
      ) : f.status === "error" ? (
        <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center gap-1 bg-danger/15 p-1.5 text-center">
          <span className="line-clamp-2 text-[11px] font-medium text-danger">
            {f.error ?? "Error"}
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry(f.id)}
              aria-label={locale.retry(f.name)}
              className="rounded bg-surface/90 p-1 text-foreground shadow-sm outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCw className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      ) : canPreview ? (
        <button
          type="button"
          data-slot="upload-picture-preview"
          aria-label={locale.preview(f.name)}
          onClick={() => onPreviewClick?.(f, index, thumbUrl)}
          className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/0 text-white opacity-0 transition-all group-hover:bg-black/35 group-hover:opacity-100 focus-visible:bg-black/35 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <Eye className="size-4 drop-shadow-sm" aria-hidden />
        </button>
      ) : null}

      {onRemove && (
        <button
          type="button"
          data-slot="upload-picture-remove"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(f.id);
          }}
          aria-label={locale.remove(f.name)}
          className="absolute right-1 top-1 z-[2] flex size-5 items-center justify-center rounded-full bg-black/60 text-white outline-none transition-colors hover:bg-danger focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-3" aria-hidden />
        </button>
      )}
    </li>
  );
}

export function Upload({
  accept,
  multiple = false,
  disabled = false,
  maxSize,
  limit,
  variant = "dropzone",
  size = "md",
  name,
  required,
  "aria-required": ariaRequired,
  inputRef: inputRefProp,
  resetInputAfterSelect,
  files,
  renderPreview,
  renderBadge,
  sortable = false,
  onSort,
  onSelect,
  onReject,
  onRemove,
  onRetry,
  onPreview,
  label,
  hint,
  buttonLabel,
  children,
  className,
}: UploadProps) {
  const locale = { ...LOCALE_FALLBACK, ...useComponentLocale().upload };
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [viewerImages, setViewerImages] = useState<ImageViewerImage[]>([]);
  const resolvedLabel = label ?? locale.dropLabel;
  const resolvedButtonLabel = buttonLabel ?? locale.buttonLabel;
  // 取消 aria-hidden 之后 input 就成了「暴露给辅助技术但没有名字」的表单控件。
  // label/buttonLabel 是 ReactNode，只有它本来就是字符串时才能直接当无障碍名，否则回落到 locale。
  const inputAriaLabel =
    variant === "button"
      ? typeof buttonLabel === "string"
        ? buttonLabel
        : locale.buttonLabel
      : typeof label === "string"
      ? label
      : locale.dropLabel;
  // 必须写成 `HTMLInputElement | null`：React 18 的类型里 `useRef<T>(null)` 返回 current 只读的
  // RefObject，下面那个回调 ref 写 inputRef.current 会被判 TS2540（React 19 类型下不报，
  // 只有定时任务的 React 18 兼容冒烟能发现）。
  const inputRef = useRef<HTMLInputElement | null>(null);
  // 内部仍要自己持有 input（openDialog 要点它），所以 inputRef 走「两边都写」的回调 ref。
  // useCallback 是必要的：回调 ref 的函数标识每次变都会被 React 先以 null 再以节点回调一次，
  // 消费方的 ref 会在每次渲染中途瞬间变空。
  const setInputEl = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof inputRefProp === "function") inputRefProp(node);
      else if (inputRefProp) (inputRefProp as { current: HTMLInputElement | null }).current = node;
    },
    [inputRefProp],
  );
  const [dragging, setDragging] = useState(false);
  const listId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // 必填的无障碍表达（#294）：落区是 `role="button"`、button 形态是真 `<button>`，
  // 而 `aria-required` 在 ARIA 里只对输入型 role（textbox / combobox / listbox …）有效 ——
  // 把它透传到触发器读屏也不会念。所以这里把「必填」翻译成对 button 合法的那条路：
  // 一段 sr-only 说明 + `aria-describedby`。`Field required` 注进来的 `aria-required`
  // 与自己传的 `required` 等价看待（前者是语义标记，后者还额外开原生校验，见 `required` 文档）。
  const isRequired = required === true || ariaRequired === true || ariaRequired === "true";
  const requiredNoteId = `${listId}-required`;
  const requiredNote = isRequired ? (
    <span id={requiredNoteId} className="sr-only">
      {locale.required}
    </span>
  ) : null;

  const describedBy =
    [hint ? `${listId}-hint` : null, isRequired ? requiredNoteId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const count = files?.length ?? 0;
  // 达到 limit 后触发器整体不可交互（比"能点开却全被拒"更诚实）
  const atLimit = limit != null && count >= limit;
  const blocked = disabled || atLimit;

  function process(fileList: FileList | File[]): File[] {
    const accepted: File[] = [];
    const rejected: UploadRejection[] = [];
    for (const f of Array.from(fileList)) {
      if (!matchesAccept(f, accept)) rejected.push({ file: f, reason: "type" });
      else if (maxSize != null && f.size > maxSize) rejected.push({ file: f, reason: "size" });
      else accepted.push(f);
    }
    const capped = multiple ? accepted : accepted.slice(0, 1);
    // 名额按受控 files 当前长度算：剩余名额之外的一律 reason="limit"
    const room = limit == null ? capped.length : Math.max(0, limit - count);
    const picked = capped.slice(0, room);
    for (const f of capped.slice(room)) rejected.push({ file: f, reason: "limit" });
    if (picked.length) onSelect?.(picked);
    if (rejected.length) onReject?.(rejected);
    return picked;
  }

  function openDialog() {
    if (!blocked) inputRef.current?.click();
  }

  /**
   * 把「本次通过校验的文件」写回 `input.files`，让原生 `new FormData(form)` 读得到（#234）。
   *
   * 只在挂了 `name` 时做——没有 name 的 input 压根不进 FormData，回写纯属多余副作用。
   * 两条路都要写：拖入的文件本来就不会进 `input.files`；点选的文件会进，但被 accept/maxSize/limit
   * 拒掉的那些也在里面，不重写就等于「界面说拒了、表单照样提交」。
   * 环境不支持 DataTransfer 构造器（老浏览器 / jsdom）就静默跳过：onSelect 那条路不受影响。
   */
  function syncInputFiles(picked: File[]) {
    const el = inputRef.current;
    if (!el || name == null) return;
    try {
      const dt = new DataTransfer();
      for (const f of picked) dt.items.add(f);
      el.files = dt.files;
    } catch {
      /* 不支持就维持浏览器给的原样 */
    }
  }

  // 清 value 是为了「同一个文件能重复选」，但清了之后 FormData 就永远读不到文件。
  // 挂了 name = 明确走原生表单提交，默认翻转成不清；两种默认都可被 resetInputAfterSelect 显式覆盖。
  const resetInput = resetInputAfterSelect ?? name == null;

  const input = (
    <input
      ref={setInputEl}
      type="file"
      name={name}
      required={required}
      accept={accept}
      multiple={multiple}
      // 达上限时**不**连带禁用带 name 的 input：禁用控件会被 FormData 整个跳过，
      // 已选中的文件会在提交时凭空消失。触发器那侧照旧 blocked，点不开选择框。
      disabled={name == null ? blocked : disabled}
      className="sr-only"
      // 有 name 就不是纯装饰了：它是这个表单里真实存在、会被提交、会被浏览器校验的控件，
      // 对辅助技术藏起来会让 required 拦下提交时无从解释。可聚焦性仍留给落区（tabIndex=-1
      // 是为了不产生「落区 + input」两个指向同一动作的 Tab 停靠点）。
      aria-hidden={name == null || undefined}
      aria-label={name == null ? undefined : inputAriaLabel}
      tabIndex={-1}
      onChange={(e) => {
        const picked = e.target.files ? process(e.target.files) : [];
        if (resetInput) e.target.value = ""; // 允许重复选同一文件
        else syncInputFiles(picked);
      }}
    />
  );

  const rows = files?.map((f) =>
    sortable && onSort ? (
      <SortableRow
        key={f.id}
        file={f}
        renderPreview={renderPreview}
        onRemove={onRemove}
        onRetry={onRetry}
      />
    ) : (
      <StaticRow
        key={f.id}
        file={f}
        renderPreview={renderPreview}
        onRemove={onRemove}
        onRetry={onRetry}
      />
    ),
  );

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || !files || active.id === over.id) return;
    const next = moveUploadFile(files, String(active.id), String(over.id));
    if (next !== files) onSort?.(next);
  }

  const listEl = files && files.length > 0 && (
    <ul id={listId} className="mt-3 flex flex-col gap-2">
      {rows}
    </ul>
  );

  const fileList =
    listEl && sortable && onSort ? (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={files.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          {listEl}
        </SortableContext>
      </DndContext>
    ) : (
      listEl
    );

  const counter = limit != null && (
    <div className="mt-2 text-xs text-muted-foreground">{locale.selected(count, limit)}</div>
  );

  if (variant === "picture-card") {
    const handlePicturePreview = (file: UploadFile, index: number, resolvedUrl?: string) => {
      if (onPreview) {
        onPreview(file, index);
        return;
      }
      const list = files ?? [];
      const imgs: ImageViewerImage[] = [];
      let targetIdx = 0;
      list.forEach((item, i) => {
        const src = item.id === file.id ? resolvedUrl ?? item.url : item.url;
        if (!src) return;
        if (i === index) targetIdx = imgs.length;
        imgs.push({ src, alt: item.name });
      });
      if (imgs.length > 0) {
        setViewerImages(imgs);
        setViewerIndex(targetIdx);
        setViewerOpen(true);
      }
    };

    const triggerLabel = buttonLabel ?? label ?? locale.uploadImage;
    const pictureTrigger = !atLimit && (
      <li className="shrink-0">
        <BaseField.Control
          render={
            <button
              type="button"
              data-slot="upload-picture-trigger"
              disabled={disabled}
              aria-describedby={describedBy}
              onClick={openDialog}
              onDragOver={(e) => {
                if (blocked) return;
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (!blocked && e.dataTransfer.files) syncInputFiles(process(e.dataTransfer.files));
              }}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-[var(--radius)] border border-dashed text-xs text-muted-foreground outline-none transition-colors",
                PICTURE_CARD_SIZE_CLASS[size],
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                dragging
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-primary/35 bg-primary/[0.04] hover:border-primary/60 hover:bg-primary/[0.08] hover:text-foreground",
                disabled && "pointer-events-none opacity-50",
              )}
            >
              {children ?? (
                <>
                  <Plus className="size-5" aria-hidden />
                  <span className="px-1 text-center leading-tight">{triggerLabel}</span>
                </>
              )}
            </button>
          }
        />
      </li>
    );

    const cardItems = (files ?? []).map((f, index) => (
      <PictureCardTile
        key={f.id}
        file={f}
        index={index}
        size={size}
        renderPreview={renderPreview}
        renderBadge={renderBadge}
        onRemove={onRemove}
        onRetry={onRetry}
        onPreviewClick={handlePicturePreview}
        sortable={Boolean(sortable && onSort)}
      />
    ));

    const wall = (
      <ul
        id={listId}
        data-slot="upload-picture-list"
        className="flex flex-wrap items-start gap-3"
      >
        {cardItems}
        {pictureTrigger}
      </ul>
    );

    return (
      <div className={cn(ROOT_CLASS, className)}>
        {input}
        {requiredNote}
        {sortable && onSort && files && files.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={files.map((f) => f.id)} strategy={rectSortingStrategy}>
              {wall}
            </SortableContext>
          </DndContext>
        ) : (
          wall
        )}
        {hint && (
          <div id={`${listId}-hint`} className="mt-2 text-xs text-muted-foreground">
            {hint}
          </div>
        )}
        {counter}
        {viewerOpen && (
          <ImageViewer
            open={viewerOpen}
            onOpenChange={setViewerOpen}
            images={viewerImages}
            index={viewerIndex}
            onIndexChange={setViewerIndex}
          />
        )}
      </div>
    );
  }

  if (variant === "button") {
    return (
      <div className={cn(ROOT_CLASS, className)}>
        {input}
        {requiredNote}
        <BaseField.Control
          render={
            <button
              type="button"
              disabled={blocked}
              aria-describedby={describedBy}
              onClick={openDialog}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-[var(--hl-radius-control,var(--radius))] border border-hairline bg-surface font-medium text-foreground shadow-sm outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-[var(--hl-opacity-disabled,0.5)]",
                BUTTON_SIZE_CLASS[size],
              )}
            >
              <svg
                viewBox="0 0 20 20"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                aria-hidden
              >
                <path
                  d="M10 13V4M6 8l4-4 4 4M4 15h12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {resolvedButtonLabel}
            </button>
          }
        />
        {fileList}
        {counter}
      </div>
    );
  }

  return (
    <div className={cn(ROOT_CLASS, className)}>
      {input}
      {requiredNote}
      {/* 落区过一层 Field.Control（#294）：Field 生成的 id / aria-labelledby / invalid 由此串上，
          读屏这才念得出字段名（此前 label 的 htmlFor 指向一个不存在的 id）。
          注意 aria-describedby 是「外部赢」——落区自己要串 hint 与必填说明，所以 Field 的
          description / error 不经这条路（与改动前一致，说明文案请走组件的 `hint`）。 */}
      <BaseField.Control
        render={
          <div
            role="button"
            tabIndex={blocked ? -1 : 0}
            aria-disabled={blocked || undefined}
            aria-describedby={describedBy}
            onClick={openDialog}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openDialog();
              }
            }}
            onDragOver={(e) => {
              if (blocked) return;
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (!blocked && e.dataTransfer.files) syncInputFiles(process(e.dataTransfer.files));
            }}
            className={cn(
              "flex flex-col items-center justify-center rounded-[var(--radius)] border border-dashed text-center outline-none transition-colors",
              DROPZONE_SIZE_CLASS[size],
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
              // 落区得自己长得像个靶子。它多半压在**同色卡面**上（bg-surface 就是卡面本色），
              // 那时全部边界只剩 1px 虚线 border-border(gray-200)，白底上对比度约 1.1:1，
              // 肉眼近乎不可见 —— 消费方实机反馈就是「边缘很模糊」（#gyj-workflow 压缩工具页）。
              // 所以静止态起就带主色淡边 + 一层淡底，与卡面永远差一档；
              // 三档递进：静止(淡) → 悬停(中) → 拖入(重)，悬停必须与静止不同，否则等于没反馈。
              dragging
                ? "border-primary bg-primary/10"
                : "border-primary/35 bg-primary/[0.04] hover:border-primary/60 hover:bg-primary/[0.08]",
              blocked && "pointer-events-none opacity-50",
            )}
          >
            {children ?? (
              <>
                <svg
                  viewBox="0 0 24 24"
                  className={cn(DROPZONE_ICON_CLASS[size], "text-muted-foreground")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  aria-hidden
                >
                  <path
                    d="M12 16V5M7 10l5-5 5 5M4 19h16"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className={cn(DROPZONE_LABEL_CLASS[size], "font-medium text-foreground")}>
                  {resolvedLabel}
                </div>
                {hint && (
                  <div id={`${listId}-hint`} className="text-xs text-muted-foreground">
                    {hint}
                  </div>
                )}
              </>
            )}
          </div>
        }
      />
      {fileList}
      {counter}
    </div>
  );
}
