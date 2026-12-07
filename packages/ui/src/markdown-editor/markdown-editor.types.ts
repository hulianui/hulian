import type { HTMLAttributes } from "react";

/** 编辑视图模式：所见即所得 / 源码+实时预览分栏 / 纯源码。 */
export type MarkdownEditorMode = "wysiwyg" | "split" | "source";

/**
 * 继承根节点原生属性（`id` / `data-*` / `aria-*` / `onFocus` / `onBlur` …）。
 * 表单受控件必须能接 react-hook-form 的 `Controller` —— 尤其 `field.onBlur` 传不进去时
 * `touchedFields` 永不更新、`mode: "onBlur"` 的表单静默失效（#157）。
 */
export interface MarkdownEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** 受控 markdown 字符串 */
  value?: string;
  /** 非受控初值 */
  defaultValue?: string;
  /** 内容变化回调，参数为 markdown 字符串 */
  onChange?: (markdown: string) => void;
  /** 桥给原生表单 / Field 的隐藏 input name */
  name?: string;
  placeholder?: string;
  /** 校验失败态：外壳变 danger（也可由外层 Field 经 data-invalid 驱动） */
  invalid?: boolean;
  disabled?: boolean;
  /** 内容区最小高度（行），默认 6 */
  minRows?: number;
  /** 受控编辑模式：`"wysiwyg"` 所见即所得 | `"split"` 分栏实时预览 | `"source"` 纯源码。 */
  mode?: MarkdownEditorMode;
  /** 非受控初始编辑模式，默认 `"wysiwyg"`。 */
  defaultMode?: MarkdownEditorMode;
  /** 编辑模式切换回调。 */
  onModeChange?: (mode: MarkdownEditorMode) => void;
  /** 是否在工具栏显示模式切换按钮（传了 `mode`/`defaultMode`/`onModeChange` 时默认 `true`）。 */
  allowModeSwitch?: boolean;
  /** 是否在工具栏显示全屏编辑开关，默认 `false`。 */
  allowFullscreen?: boolean;
  /**
   * 图片上传回调（与 `RichTextEditor` 签名完全一致）。
   * 传入后在工具栏展示插入图片按钮，并支持粘贴 / 拖入本地图片自动上传并插入。
   */
  onUploadImage?: (file: File) => Promise<{ url: string }>;
  className?: string;
  "aria-label"?: string;
}
